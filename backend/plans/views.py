# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsAdmin, IsAdminOrStaff, ReadOnlyOrAdmin

from .models import HousePlan
from .serializers import HousePlanSerializer, HousePlanListSerializer, ZipCodeAssignSerializer


class HousePlanViewSet(viewsets.ModelViewSet):
    queryset = HousePlan.objects.all().order_by('-created_at')
    serializer_class = HousePlanSerializer
    filterset_fields = ['is_active', 'region']
    search_fields = ['name', 'description', 'region']
    ordering_fields = ['name', 'base_cost', 'created_at', 'square_footage']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdmin()]
        return [IsAdminOrStaff()]

    def get_serializer_class(self):
        if self.action == 'list':
            return HousePlanListSerializer
        return HousePlanSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        zip_code = self.request.query_params.get('zip_code')
        if zip_code:
            qs = qs.filter(zip_codes__contains=[zip_code])
        return qs

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def assign_zip_codes(self, request, pk=None):
        plan = self.get_object()
        serializer = ZipCodeAssignSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        plan.zip_codes = serializer.validated_data['zip_codes']
        plan.save()
        return Response(HousePlanSerializer(plan).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def toggle_active(self, request, pk=None):
        plan = self.get_object()
        plan.is_active = not plan.is_active
        plan.save()
        return Response({'is_active': plan.is_active})
