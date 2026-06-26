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

from .models import MaterialCollection, MaterialSwatch
from .serializers import MaterialCollectionSerializer, MaterialSwatchSerializer


class MaterialCollectionViewSet(viewsets.ModelViewSet):
    queryset = MaterialCollection.objects.prefetch_related('swatches').all()
    serializer_class = MaterialCollectionSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['category', 'is_active']
    search_fields = ['name']
    ordering_fields = ['name', 'sort_order', 'created_at']


class MaterialSwatchViewSet(viewsets.ModelViewSet):
    queryset = MaterialSwatch.objects.select_related('collection').all()
    serializer_class = MaterialSwatchSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['collection', 'type', 'is_active']
    search_fields = ['name', 'code']
    ordering_fields = ['name', 'sort_order', 'created_at']
