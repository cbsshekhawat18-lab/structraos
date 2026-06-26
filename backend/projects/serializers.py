# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import Project


class ProjectSerializer(serializers.ModelSerializer):
    client_name = serializers.SerializerMethodField()
    client_email = serializers.SerializerMethodField()
    plan_name = serializers.SerializerMethodField()
    assigned_staff_name = serializers.SerializerMethodField()
    enquiry_count = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'client', 'client_name', 'client_email',
            'plan', 'plan_name', 'zip_code', 'status',
            'assigned_staff', 'assigned_staff_name',
            'name', 'address', 'city', 'state', 'budget', 'notes',
            'enquiry_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_client_name(self, obj):
        return obj.client.full_name if obj.client else None

    def get_client_email(self, obj):
        return obj.client.email if obj.client else None

    def get_plan_name(self, obj):
        return obj.plan.name if obj.plan else None

    def get_assigned_staff_name(self, obj):
        return obj.assigned_staff.full_name if obj.assigned_staff else None

    def get_enquiry_count(self, obj):
        return obj.enquiries.count()


class ProjectListSerializer(serializers.ModelSerializer):
    client_name = serializers.SerializerMethodField()
    plan_name = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ['id', 'client_name', 'plan_name', 'zip_code', 'status', 'created_at']

    def get_client_name(self, obj):
        return obj.client.full_name if obj.client else None

    def get_plan_name(self, obj):
        return obj.plan.name if obj.plan else None
