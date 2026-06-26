# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import serializers
from .models import Enquiry, EnquirySelection


class EnquirySelectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = EnquirySelection
        fields = [
            'id', 'enquiry', 'upgrade_ids', 'addon_ids',
            'custom_notes', 'total_upgrades_cost', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'enquiry', 'created_at', 'updated_at']


class EnquirySerializer(serializers.ModelSerializer):
    selection = EnquirySelectionSerializer(read_only=True)
    project_info = serializers.SerializerMethodField()
    reviewed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Enquiry
        fields = [
            'id', 'project', 'project_info', 'status',
            'submitted_at', 'reviewed_at', 'reviewed_by', 'reviewed_by_name',
            'notes', 'staff_notes', 'revision_count',
            'selection', 'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'submitted_at', 'reviewed_at', 'reviewed_by',
            'revision_count', 'created_at', 'updated_at',
        ]

    def get_project_info(self, obj):
        if obj.project:
            return {
                'id': str(obj.project.id),
                'client_name': obj.project.client.full_name if obj.project.client else None,
                'plan_name': obj.project.plan.name if obj.project.plan else None,
                'zip_code': obj.project.zip_code,
            }
        return None

    def get_reviewed_by_name(self, obj):
        if obj.reviewed_by:
            return obj.reviewed_by.full_name
        return None


class EnquiryCreateSerializer(serializers.ModelSerializer):
    upgrade_ids = serializers.ListField(
        child=serializers.UUIDField(), required=False, default=list
    )
    addon_ids = serializers.ListField(
        child=serializers.UUIDField(), required=False, default=list
    )
    custom_notes = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = Enquiry
        fields = ['project', 'notes', 'upgrade_ids', 'addon_ids', 'custom_notes']

    def create(self, validated_data):
        upgrade_ids = validated_data.pop('upgrade_ids', [])
        addon_ids = validated_data.pop('addon_ids', [])
        custom_notes = validated_data.pop('custom_notes', '')

        enquiry = Enquiry.objects.create(**validated_data)

        # Calculate total upgrades cost
        from upgrades.models import Upgrade
        from decimal import Decimal
        total = Decimal('0.00')
        if upgrade_ids:
            upgrades = Upgrade.objects.filter(id__in=upgrade_ids)
            total = sum(u.price for u in upgrades)

        EnquirySelection.objects.create(
            enquiry=enquiry,
            upgrade_ids=[str(uid) for uid in upgrade_ids],
            addon_ids=[str(aid) for aid in addon_ids],
            custom_notes=custom_notes,
            total_upgrades_cost=total,
        )

        return enquiry


class EnquiryReviewSerializer(serializers.Serializer):
    notes = serializers.CharField(required=False, allow_blank=True)
    staff_notes = serializers.CharField(required=False, allow_blank=True)
    action = serializers.ChoiceField(choices=['approve', 'reject', 'request_revision'])


class StatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Enquiry.STATUS_CHOICES)
    notes = serializers.CharField(required=False, allow_blank=True)
