# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from core.permissions import IsAdminOrStaff

from .models import Snapshot
from .serializers import SnapshotSerializer


class SnapshotViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Snapshot.objects.select_related(
        'enquiry', 'locked_by'
    ).order_by('-locked_at')
    serializer_class = SnapshotSerializer
    permission_classes = [IsAdminOrStaff]
    filterset_fields = ['enquiry', 'locked_by']
    search_fields = ['enquiry__project__client__email']
    ordering_fields = ['locked_at', 'final_price']
