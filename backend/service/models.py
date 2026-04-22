from django.db import models


class Component(models.Model):
    COMPONENT_TYPE_CHOICES = [
        ('new', 'New Part'),
        ('repair', 'Repair Service'),
    ]

    name = models.CharField(max_length=255)
    component_type = models.CharField(max_length=10, choices=COMPONENT_TYPE_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.component_type})"


class Vehicle(models.Model):
    vehicle_number = models.CharField(max_length=50, unique=True)
    owner_name = models.CharField(max_length=255)
    phone = models.CharField(max_length=15)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.vehicle_number} - {self.owner_name}"


class Issue(models.Model):
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]

    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='issues')
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    components = models.ManyToManyField(Component, through='IssueComponent', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Issue for {self.vehicle.vehicle_number} - {self.status}"


class IssueComponent(models.Model):
    issue = models.ForeignKey(Issue, on_delete=models.CASCADE)
    component = models.ForeignKey(Component, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    def subtotal(self):
        return self.component.price * self.quantity

    def __str__(self):
        return f"{self.component.name} x{self.quantity} for Issue #{self.issue.id}"


class ServiceRecord(models.Model):
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
    ]

    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='service_records')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    labor_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    payment_status = models.CharField(max_length=10, choices=PAYMENT_STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    paid_at = models.DateTimeField(blank=True, null=True)

    def __str__(self):
        return f"Service Record for {self.vehicle.vehicle_number} - {self.payment_status}"