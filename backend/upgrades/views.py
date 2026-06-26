from rest_framework import viewsets

from core.permissions import IsAdmin, IsAdminOrStaff

from .models import Upgrade
from .serializers import UpgradeSerializer, UpgradeListSerializer


class UpgradeViewSet(viewsets.ModelViewSet):
    queryset = Upgrade.objects.select_related('plan').order_by('category', 'sort_order', 'name')
    serializer_class = UpgradeSerializer
    filterset_fields = ['plan', 'category', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'price', 'category', 'sort_order', 'created_at']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdmin()]
        return [IsAdminOrStaff()]

    def get_serializer_class(self):
        if self.action == 'list':
            return UpgradeListSerializer
        return UpgradeSerializer
