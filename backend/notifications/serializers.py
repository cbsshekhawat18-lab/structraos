# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    recipient_name = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            'id', 'type', 'title', 'body',
            'recipient', 'recipient_name',
            'enquiry', 'is_read', 'read_at', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_recipient_name(self, obj):
        if obj.recipient:
            return obj.recipient.full_name or obj.recipient.email
        return 'All clients'
