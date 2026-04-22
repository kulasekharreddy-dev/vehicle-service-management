from rest_framework import serializers
from .models import Component, Vehicle, Issue, IssueComponent, ServiceRecord


class ComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Component
        fields = '__all__'


class IssueComponentSerializer(serializers.ModelSerializer):
    component_name = serializers.CharField(source='component.name', read_only=True)
    component_price = serializers.DecimalField(source='component.price', max_digits=10, decimal_places=2, read_only=True)
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = IssueComponent
        fields = ['id', 'component', 'component_name', 'component_price', 'quantity', 'subtotal']

    def get_subtotal(self, obj):
        return obj.subtotal()


class IssueSerializer(serializers.ModelSerializer):
    issue_components = IssueComponentSerializer(source='issuecomponent_set', many=True, read_only=True)

    class Meta:
        model = Issue
        fields = ['id', 'vehicle', 'description', 'status', 'issue_components', 'created_at']


class VehicleSerializer(serializers.ModelSerializer):
    issues = IssueSerializer(many=True, read_only=True)

    class Meta:
        model = Vehicle
        fields = ['id', 'vehicle_number', 'owner_name', 'phone', 'created_at', 'issues']


class ServiceRecordSerializer(serializers.ModelSerializer):
    vehicle_number = serializers.CharField(source='vehicle.vehicle_number', read_only=True)

    class Meta:
        model = ServiceRecord
        fields = ['id', 'vehicle', 'vehicle_number', 'total_amount', 'labor_charge', 'payment_status', 'created_at', 'paid_at']