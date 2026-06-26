from rest_framework import viewsets

from core.permissions import IsAdminOrStaff

from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related('user').order_by('-created_at')
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminOrStaff]
    filterset_fields = ['table_name', 'action', 'user']
    search_fields = ['table_name', 'user__email', 'user__first_name']
    ordering_fields = ['created_at', 'table_name', 'action']
