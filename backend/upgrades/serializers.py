# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import Upgrade


class UpgradeSerializer(serializers.ModelSerializer):
    plan_name = serializers.SerializerMethodField()

    class Meta:
        model = Upgrade
        fields = [
            'id', 'plan', 'plan_name', 'category', 'name', 'description',
            'price', 'is_active', 'sort_order', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_plan_name(self, obj):
        return obj.plan.name if obj.plan else None


class UpgradeListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Upgrade
        fields = ['id', 'plan', 'category', 'name', 'price', 'is_active', 'sort_order']
