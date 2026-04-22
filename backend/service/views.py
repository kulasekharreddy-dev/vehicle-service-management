from decimal import Decimal
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Sum
from django.db.models.functions import TruncDay, TruncMonth, TruncYear
from .models import Component, Vehicle, Issue, IssueComponent, ServiceRecord
from .serializers import (
    ComponentSerializer, VehicleSerializer,
    IssueSerializer, IssueComponentSerializer, ServiceRecordSerializer
)


class ComponentViewSet(viewsets.ModelViewSet):
    queryset = Component.objects.all().order_by('-created_at')
    serializer_class = ComponentSerializer


class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.all().order_by('-created_at')
    serializer_class = VehicleSerializer


class IssueViewSet(viewsets.ModelViewSet):
    queryset = Issue.objects.all().order_by('-created_at')
    serializer_class = IssueSerializer

    @action(detail=True, methods=['post'])
    def add_component(self, request, pk=None):
        issue = self.get_object()
        component_id = request.data.get('component_id')
        quantity = request.data.get('quantity', 1)

        try:
            component = Component.objects.get(id=component_id)
        except Component.DoesNotExist:
            return Response({'error': 'Component not found'}, status=status.HTTP_404_NOT_FOUND)

        issue_component, created = IssueComponent.objects.get_or_create(
            issue=issue,
            component=component,
            defaults={'quantity': quantity}
        )

        if not created:
            issue_component.quantity += int(quantity)
            issue_component.save()

        return Response(IssueComponentSerializer(issue_component).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['delete'])
    def remove_component(self, request, pk=None):
        issue = self.get_object()
        component_id = request.data.get('component_id')

        try:
            issue_component = IssueComponent.objects.get(issue=issue, component_id=component_id)
            issue_component.delete()
            return Response({'message': 'Component removed'}, status=status.HTTP_200_OK)
        except IssueComponent.DoesNotExist:
            return Response({'error': 'Component not found in this issue'}, status=status.HTTP_404_NOT_FOUND)


class ServiceRecordViewSet(viewsets.ModelViewSet):
    queryset = ServiceRecord.objects.all().order_by('-created_at')
    serializer_class = ServiceRecordSerializer

    @action(detail=False, methods=['post'])
    def calculate(self, request):
        vehicle_id = request.data.get('vehicle_id')
        labor_charge = Decimal(str(request.data.get('labor_charge', 0)))

        try:
            vehicle = Vehicle.objects.get(id=vehicle_id)
        except Vehicle.DoesNotExist:
            return Response({'error': 'Vehicle not found'}, status=status.HTTP_404_NOT_FOUND)

        # Sum all components across all open issues for this vehicle
        issue_components = IssueComponent.objects.filter(
            issue__vehicle=vehicle,
            issue__status__in=['open', 'in_progress']
        )

        components_total = sum(ic.subtotal() for ic in issue_components)
        total = components_total + labor_charge

        # Create service record
        record = ServiceRecord.objects.create(
            vehicle=vehicle,
            total_amount=total,
            labor_charge=labor_charge,
            payment_status='pending'
        )

        return Response(ServiceRecordSerializer(record).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def pay(self, request, pk=None):
        record = self.get_object()

        if record.payment_status == 'paid':
            return Response({'error': 'Already paid'}, status=status.HTTP_400_BAD_REQUEST)

        record.payment_status = 'paid'
        record.paid_at = timezone.now()
        record.save()

        # Mark all in_progress/open issues as resolved
        Issue.objects.filter(
            vehicle=record.vehicle,
            status__in=['open', 'in_progress']
        ).update(status='resolved')

        return Response(ServiceRecordSerializer(record).data, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def revenue(self, request):
        period = request.query_params.get('period', 'daily')

        paid_records = ServiceRecord.objects.filter(payment_status='paid')

        if period == 'daily':
            data = (
                paid_records
                .annotate(date=TruncDay('paid_at'))
                .values('date')
                .annotate(revenue=Sum('total_amount'))
                .order_by('date')
            )
        elif period == 'monthly':
            data = (
                paid_records
                .annotate(date=TruncMonth('paid_at'))
                .values('date')
                .annotate(revenue=Sum('total_amount'))
                .order_by('date')
            )
        elif period == 'yearly':
            data = (
                paid_records
                .annotate(date=TruncYear('paid_at'))
                .values('date')
                .annotate(revenue=Sum('total_amount'))
                .order_by('date')
            )
        else:
            return Response({'error': 'Invalid period'}, status=status.HTTP_400_BAD_REQUEST)

        result = [
            {
                'date': item['date'].strftime('%Y-%m-%d') if item['date'] else None,
                'revenue': float(item['revenue'])
            }
            for item in data
        ]

        return Response(result)