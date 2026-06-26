# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsAdmin, IsAdminOrStaff

from .models import PricingVersion, ZipFactor, LineItem
from .serializers import PricingVersionSerializer, ZipFactorSerializer, PriceCalculateSerializer, LineItemSerializer
from services.pricing_engine import PricingEngine


class LineItemViewSet(viewsets.ModelViewSet):
    queryset = LineItem.objects.select_related('plan').all()
    serializer_class = LineItemSerializer
    filterset_fields = ['plan', 'category', 'is_active']
    search_fields = ['name', 'category']
    ordering_fields = ['name', 'amount', 'sort_order', 'created_at']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdmin()]
        return [IsAdminOrStaff()]


class PricingVersionViewSet(viewsets.ModelViewSet):
    queryset = PricingVersion.objects.all().order_by('-version_no')
    serializer_class = PricingVersionSerializer
    filterset_fields = ['locked']
    search_fields = ['label', 'notes']
    ordering_fields = ['version_no', 'created_at']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy', 'lock', 'unlock'):
            return [IsAdmin()]
        return [IsAdminOrStaff()]

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.locked:
            return Response(
                {'detail': 'Cannot modify a locked pricing version.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.locked:
            return Response(
                {'detail': 'Cannot delete a locked pricing version.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def lock(self, request, pk=None):
        version = self.get_object()
        if version.locked:
            return Response({'detail': 'Already locked.'}, status=status.HTTP_400_BAD_REQUEST)
        version.locked = True
        version.locked_by = request.user
        version.locked_at = timezone.now()
        version.save()
        return Response(PricingVersionSerializer(version).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def unlock(self, request, pk=None):
        version = self.get_object()
        if not version.locked:
            return Response({'detail': 'Not locked.'}, status=status.HTTP_400_BAD_REQUEST)
        version.locked = False
        version.locked_by = None
        version.locked_at = None
        version.save()
        return Response(PricingVersionSerializer(version).data)


class ZipFactorViewSet(viewsets.ModelViewSet):
    queryset = ZipFactor.objects.all().order_by('zip_code', '-effective_from')
    serializer_class = ZipFactorSerializer
    filterset_fields = ['state', 'zip_code']
    search_fields = ['zip_code', 'state', 'region_name']
    ordering_fields = ['zip_code', 'state', 'multiplier', 'effective_from']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdmin()]
        return [IsAdminOrStaff()]


class PriceCalculateView(viewsets.ViewSet):
    permission_classes = [IsAdminOrStaff]

    def create(self, request):
        serializer = PriceCalculateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        engine = PricingEngine()
        result = engine.calculate(
            plan_id=data['plan_id'],
            zip_code=data['zip_code'],
            upgrade_ids=data.get('upgrade_ids', []),
            addon_ids=data.get('addon_ids', []),
        )

        if 'error' in result:
            return Response(result, status=status.HTTP_400_BAD_REQUEST)

        return Response(result)
