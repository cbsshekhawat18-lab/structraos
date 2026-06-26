# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import MaterialCollection, MaterialSwatch


class MaterialSwatchSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaterialSwatch
        fields = [
            'id', 'collection', 'name', 'hex', 'image_url', 'code', 'type',
            'sort_order', 'is_active', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class MaterialCollectionSerializer(serializers.ModelSerializer):
    swatches = MaterialSwatchSerializer(many=True, read_only=True)
    swatch_count = serializers.SerializerMethodField()

    class Meta:
        model = MaterialCollection
        fields = [
            'id', 'category', 'name', 'sort_order', 'is_active',
            'created_at', 'updated_at', 'swatches', 'swatch_count',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_swatch_count(self, obj):
        return obj.swatches.filter(is_active=True).count()
