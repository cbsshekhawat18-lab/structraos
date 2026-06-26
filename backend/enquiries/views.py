# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsAdmin, IsAdminOrStaff

from .models import Enquiry, EnquirySelection
from .serializers import (
    EnquirySerializer,
    EnquiryCreateSerializer,
    EnquiryReviewSerializer,
    StatusUpdateSerializer,
    EnquirySelectionSerializer,
)


class EnquiryViewSet(viewsets.ModelViewSet):
    queryset = Enquiry.objects.select_related(
        'project', 'project__client', 'project__plan', 'reviewed_by'
    ).prefetch_related('selection').order_by('-created_at')
    filterset_fields = ['status', 'project']
    search_fields = ['project__client__email', 'project__client__first_name', 'notes']
    ordering_fields = ['created_at', 'submitted_at', 'status', 'revision_count']

    def get_permissions(self):
        if self.action in ('review', 'approve', 'reject'):
            return [IsAdminOrStaff()]
        return [IsAdminOrStaff()]

    def get_serializer_class(self):
        if self.action == 'create':
            return EnquiryCreateSerializer
        return EnquirySerializer

    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        enquiry = self.get_object()
        if enquiry.status not in ('draft', 'updated'):
            return Response(
                {'detail': f'Cannot submit enquiry with status: {enquiry.status}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        enquiry.status = 'submitted'
        enquiry.submitted_at = timezone.now()
        enquiry.save()

        from tasks.email_tasks import send_enquiry_email
        send_enquiry_email.delay(str(enquiry.id))

        return Response(EnquirySerializer(enquiry).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrStaff])
    def review(self, request, pk=None):
        enquiry = self.get_object()
        serializer = EnquiryReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        action_type = serializer.validated_data['action']
        notes = serializer.validated_data.get('notes', '')
        staff_notes = serializer.validated_data.get('staff_notes', '')

        if action_type == 'approve':
            enquiry.status = 'approved'
            from tasks.email_tasks import send_approval_email
            send_approval_email.delay(str(enquiry.id))
            # Create snapshot on approval
            from services.snapshot import SnapshotService
            SnapshotService.create_snapshot(enquiry, request.user)
        elif action_type == 'reject':
            enquiry.status = 'rejected'
        elif action_type == 'request_revision':
            enquiry.status = 'under_review'
            enquiry.revision_count += 1
            from tasks.email_tasks import send_revision_email
            send_revision_email.delay(str(enquiry.id))

        if notes:
            enquiry.notes = notes
        if staff_notes:
            enquiry.staff_notes = staff_notes

        enquiry.reviewed_at = timezone.now()
        enquiry.reviewed_by = request.user
        enquiry.save()

        return Response(EnquirySerializer(enquiry).data)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        enquiry = self.get_object()
        from audit.models import AuditLog
        logs = AuditLog.objects.filter(
            table_name='enquiries_enquiry',
            record_id=enquiry.id
        ).order_by('-created_at')
        from audit.serializers import AuditLogSerializer
        return Response(AuditLogSerializer(logs, many=True).data)

    @action(detail=True, methods=['patch'])
    def update_selection(self, request, pk=None):
        enquiry = self.get_object()
        if enquiry.status not in ('draft', 'updated', 'under_review'):
            return Response(
                {'detail': 'Cannot update selection in current status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        selection, _ = EnquirySelection.objects.get_or_create(enquiry=enquiry)
        serializer = EnquirySelectionSerializer(selection, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
