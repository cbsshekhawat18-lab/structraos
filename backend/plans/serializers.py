# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import HousePlan


class HousePlanSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    upgrade_count   = serializers.SerializerMethodField()
    project_name    = serializers.SerializerMethodField()
    line_item_count = serializers.SerializerMethodField()

    class Meta:
        model = HousePlan
        fields = [
            'id', 'name', 'description', 'base_cost', 'zip_codes', 'region',
            'is_active', 'created_by', 'created_by_name', 'created_at', 'updated_at',
            'square_footage', 'bedrooms', 'bathrooms', 'stories', 'garage_spaces',
            'image_url', 'upgrade_count', 'line_item_count',
            'project', 'project_name',
            'exterior_images', 'interior_images', 'pdf_layout_url', 'model_3d_url',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'created_by']

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.full_name
        return None

    def get_upgrade_count(self, obj):
        return obj.upgrades.filter(is_active=True).count()

    def get_project_name(self, obj):
        return obj.project.name if obj.project else None

    def get_line_item_count(self, obj):
        return obj.line_items.filter(is_active=True).count()

    def create(self, validated_data):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            validated_data['created_by'] = request.user
        return super().create(validated_data)


class HousePlanListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""

    class Meta:
        model = HousePlan
        fields = [
            'id', 'name', 'base_cost', 'region', 'is_active',
            'square_footage', 'bedrooms', 'bathrooms', 'created_at',
        ]


class ZipCodeAssignSerializer(serializers.Serializer):
    zip_codes = serializers.ListField(
        child=serializers.CharField(max_length=10),
        allow_empty=False,
    )
