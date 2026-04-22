from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status
from .models import Component, Vehicle, Issue, IssueComponent, ServiceRecord


class ComponentModelTest(TestCase):
    def setUp(self):
        self.component = Component.objects.create(
            name='Brake Pad',
            component_type='new',
            price=500.00,
            description='Front brake pad'
        )

    def test_component_creation(self):
        self.assertEqual(self.component.name, 'Brake Pad')
        self.assertEqual(self.component.component_type, 'new')
        self.assertEqual(float(self.component.price), 500.00)

    def test_component_str(self):
        self.assertEqual(str(self.component), 'Brake Pad (new)')


class VehicleModelTest(TestCase):
    def setUp(self):
        self.vehicle = Vehicle.objects.create(
            vehicle_number='TS09AB1234',
            owner_name='Ravi Kumar',
            phone='9876543210'
        )

    def test_vehicle_creation(self):
        self.assertEqual(self.vehicle.vehicle_number, 'TS09AB1234')
        self.assertEqual(self.vehicle.owner_name, 'Ravi Kumar')

    def test_vehicle_str(self):
        self.assertEqual(str(self.vehicle), 'TS09AB1234 - Ravi Kumar')


class IssueModelTest(TestCase):
    def setUp(self):
        self.vehicle = Vehicle.objects.create(
            vehicle_number='TS09AB1234',
            owner_name='Ravi Kumar',
            phone='9876543210'
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            description='Engine overheating',
            status='open'
        )

    def test_issue_creation(self):
        self.assertEqual(self.issue.description, 'Engine overheating')
        self.assertEqual(self.issue.status, 'open')

    def test_issue_str(self):
        self.assertIn('TS09AB1234', str(self.issue))


class IssueComponentTest(TestCase):
    def setUp(self):
        self.vehicle = Vehicle.objects.create(
            vehicle_number='TS09AB1234',
            owner_name='Ravi Kumar',
            phone='9876543210'
        )
        self.component = Component.objects.create(
            name='Oil Filter',
            component_type='new',
            price=200.00
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            description='Oil leak',
            status='open'
        )
        self.issue_component = IssueComponent.objects.create(
            issue=self.issue,
            component=self.component,
            quantity=2
        )

    def test_subtotal(self):
        self.assertEqual(self.issue_component.subtotal(), 400.00)


class ComponentAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.component = Component.objects.create(
            name='Brake Pad',
            component_type='new',
            price=500.00
        )

    def test_get_components(self):
        response = self.client.get('/api/components/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_component(self):
        data = {'name': 'Tyre', 'component_type': 'new', 'price': 1500.00}
        response = self.client.post('/api/components/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_create_component_missing_fields(self):
        data = {'name': 'Tyre'}
        response = self.client.post('/api/components/', data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class VehicleAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_create_vehicle(self):
        data = {
            'vehicle_number': 'TS09AB5678',
            'owner_name': 'Suresh',
            'phone': '9000000000'
        }
        response = self.client.post('/api/vehicles/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_duplicate_vehicle_number(self):
        Vehicle.objects.create(
            vehicle_number='TS09AB5678',
            owner_name='Suresh',
            phone='9000000000'
        )
        data = {
            'vehicle_number': 'TS09AB5678',
            'owner_name': 'Another',
            'phone': '9111111111'
        }
        response = self.client.post('/api/vehicles/', data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class ServiceRecordAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.vehicle = Vehicle.objects.create(
            vehicle_number='TS09AB9999',
            owner_name='Kiran',
            phone='9999999999'
        )
        self.component = Component.objects.create(
            name='Brake Pad',
            component_type='new',
            price=500.00
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            description='Brake issue',
            status='open'
        )
        IssueComponent.objects.create(
            issue=self.issue,
            component=self.component,
            quantity=1
        )

    def test_calculate_service(self):
        data = {'vehicle_id': self.vehicle.id, 'labor_charge': 200}
        response = self.client.post('/api/service-records/calculate/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(float(response.data['total_amount']), 700.00)

    def test_pay_service_record(self):
        record = ServiceRecord.objects.create(
            vehicle=self.vehicle,
            total_amount=700,
            labor_charge=200,
            payment_status='pending'
        )
        response = self.client.post(f'/api/service-records/{record.id}/pay/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['payment_status'], 'paid')