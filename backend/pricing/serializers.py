# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import PricingVersion, ZipFactor, LineItem


class LineItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = LineItem
        fields = ['id', 'plan', 'name', 'amount', 'category', 'sort_order', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class PricingVersionSerializer(serializers.ModelSerializer):
    locked_by_name = serializers.SerializerMethodField()
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = PricingVersion
        fields = [
            'id', 'version_no', 'label', 'data_json', 'locked',
            'locked_by', 'locked_by_name', 'locked_at',
            'created_at', 'created_by', 'created_by_name', 'notes',
        ]
        read_only_fields = ['id', 'version_no', 'created_at', 'locked_by', 'locked_at']

    def get_locked_by_name(self, obj):
        if obj.locked_by:
            return obj.locked_by.full_name
        return None

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.full_name
        return None

    def create(self, validated_data):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            validated_data['created_by'] = request.user
        return super().create(validated_data)


class ZipFactorSerializer(serializers.ModelSerializer):
    class Meta:
        model = ZipFactor
        fields = [
            'id', 'zip_code', 'state', 'region_name', 'multiplier',
            'effective_from', 'effective_to', 'notes', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_multiplier(self, value):
        if value <= 0:
            raise serializers.ValidationError('Multiplier must be positive.')
        if value > 10:
            raise serializers.ValidationError('Multiplier cannot exceed 10.')
        return value


class PriceCalculateSerializer(serializers.Serializer):
    plan_id = serializers.UUIDField()
    zip_code = serializers.CharField(max_length=10)
    upgrade_ids = serializers.ListField(
        child=serializers.UUIDField(),
        required=False,
        default=list,
    )
    addon_ids = serializers.ListField(
        child=serializers.UUIDField(),
        required=False,
        default=list,
    )
