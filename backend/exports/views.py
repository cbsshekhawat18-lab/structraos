# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

import io
from django.http import HttpResponse, FileResponse
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsAdminOrStaff

from tasks.export_tasks import generate_excel_report, generate_pdf_summary


class ExportViewSet(viewsets.ViewSet):
    permission_classes = [IsAdminOrStaff]

    @action(detail=False, methods=['post'])
    def enquiry_excel(self, request):
        """Export enquiries to Excel."""
        filters = request.data.get('filters', {})
        task = generate_excel_report.delay('enquiries', filters)
        return Response({
            'task_id': task.id,
            'message': 'Excel export queued. Check task status for download link.',
        }, status=status.HTTP_202_ACCEPTED)

    @action(detail=False, methods=['post'])
    def enquiry_pdf(self, request):
        """Export enquiry as PDF."""
        enquiry_id = request.data.get('enquiry_id')
        if not enquiry_id:
            return Response(
                {'detail': 'enquiry_id is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        task = generate_pdf_summary.delay(str(enquiry_id))
        return Response({
            'task_id': task.id,
            'message': 'PDF generation queued. Check task status for download link.',
        }, status=status.HTTP_202_ACCEPTED)

    @action(detail=False, methods=['post'])
    def projects_excel(self, request):
        """Export projects to Excel."""
        filters = request.data.get('filters', {})
        task = generate_excel_report.delay('projects', filters)
        return Response({
            'task_id': task.id,
            'message': 'Excel export queued.',
        }, status=status.HTTP_202_ACCEPTED)

    @action(detail=False, methods=['get'])
    def enquiry_excel_direct(self, request):
        """Direct Excel export of enquiries (synchronous)."""
        from services.excel_service import ExcelExportService
        service = ExcelExportService()
        output = service.export_enquiries(request.query_params.dict())

        response = HttpResponse(
            output.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = 'attachment; filename="enquiries.xlsx"'
        return response

    @action(detail=False, methods=['get'])
    def snapshot_pdf_direct(self, request):
        """Direct PDF export of snapshot (synchronous)."""
        snapshot_id = request.query_params.get('snapshot_id')
        if not snapshot_id:
            return Response(
                {'detail': 'snapshot_id is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        from services.pdf_service import PDFExportService
        service = PDFExportService()
        output = service.export_snapshot(snapshot_id)

        if output is None:
            return Response({'detail': 'Snapshot not found.'}, status=status.HTTP_404_NOT_FOUND)

        response = HttpResponse(output.getvalue(), content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="snapshot_{snapshot_id}.pdf"'
        return response
