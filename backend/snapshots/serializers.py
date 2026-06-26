# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import Snapshot


class SnapshotSerializer(serializers.ModelSerializer):
    locked_by_name = serializers.SerializerMethodField()
    enquiry_info = serializers.SerializerMethodField()

    class Meta:
        model = Snapshot
        fields = [
            'id', 'enquiry', 'enquiry_info', 'config_json', 'final_price',
            'zip_factor_used', 'locked_at', 'locked_by', 'locked_by_name',
            'report_s3_key', 'version', 'notes',
        ]
        read_only_fields = ['id', 'locked_at']

    def get_locked_by_name(self, obj):
        if obj.locked_by:
            return obj.locked_by.full_name
        return None

    def get_enquiry_info(self, obj):
        enquiry = obj.enquiry
        return {
            'id': str(enquiry.id),
            'status': enquiry.status,
            'project_id': str(enquiry.project_id),
        }
