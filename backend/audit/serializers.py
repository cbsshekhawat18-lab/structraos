# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):
    user_email = serializers.SerializerMethodField()
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'user_email', 'user_name', 'table_name', 'record_id',
            'action', 'before_json', 'after_json', 'ip_address', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_user_email(self, obj):
        if obj.user:
            return obj.user.email
        return None

    def get_user_name(self, obj):
        if obj.user:
            return obj.user.full_name
        return None
