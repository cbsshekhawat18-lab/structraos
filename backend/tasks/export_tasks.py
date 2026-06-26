# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
Export Celery Tasks
===================
Async tasks for generating Excel and PDF exports.
"""
import logging

from celery import shared_task

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def generate_excel_report(self, report_type: str, filters: dict = None):
    """
    Generate an Excel report asynchronously.

    Args:
        report_type: 'enquiries' | 'projects' | 'pricing'
        filters: dict of filter params

    Returns:
        dict with file path or S3 key
    """
    try:
        from services.excel_service import ExcelExportService
        import os
        import tempfile

        service = ExcelExportService()

        if report_type == 'enquiries':
            output = service.export_enquiries(filters)
            filename = 'enquiries_export.xlsx'
        elif report_type == 'projects':
            output = service.export_projects(filters)
            filename = 'projects_export.xlsx'
        elif report_type == 'pricing':
            output = service.export_pricing_grid()
            filename = 'pricing_grid_export.xlsx'
        else:
            logger.error(f"Unknown report type: {report_type}")
            return {'error': f'Unknown report type: {report_type}'}

        # Save to media directory
        from django.conf import settings
        export_dir = os.path.join(settings.MEDIA_ROOT, 'exports')
        os.makedirs(export_dir, exist_ok=True)

        import uuid
        file_id = str(uuid.uuid4())[:8]
        filepath = os.path.join(export_dir, f"{file_id}_{filename}")

        with open(filepath, 'wb') as f:
            f.write(output.getvalue())

        relative_path = os.path.relpath(filepath, settings.MEDIA_ROOT)
        download_url = f"{settings.MEDIA_URL}{relative_path}"

        logger.info(f"Generated Excel report: {filepath}")

        return {
            'status': 'success',
            'report_type': report_type,
            'filename': filename,
            'download_url': download_url,
        }

    except Exception as exc:
        logger.error(f"Failed to generate Excel report: {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=30)
def generate_pdf_summary(self, snapshot_id: str):
    """
    Generate a PDF summary for a snapshot asynchronously.

    Args:
        snapshot_id: UUID of the Snapshot

    Returns:
        dict with file path or S3 key
    """
    try:
        from services.pdf_service import PDFExportService
        import os

        service = PDFExportService()
        output = service.export_snapshot(snapshot_id)

        if output is None:
            logger.error(f"Snapshot {snapshot_id} not found")
            return {'error': f'Snapshot {snapshot_id} not found'}

        from django.conf import settings
        export_dir = os.path.join(settings.MEDIA_ROOT, 'snapshots')
        os.makedirs(export_dir, exist_ok=True)

        filename = f"snapshot_{snapshot_id}.pdf"
        filepath = os.path.join(export_dir, filename)

        with open(filepath, 'wb') as f:
            f.write(output.getvalue())

        # Update snapshot with report path
        try:
            from snapshots.models import Snapshot
            snapshot = Snapshot.objects.get(id=snapshot_id)
            relative_path = os.path.relpath(filepath, settings.MEDIA_ROOT)
            snapshot.report_s3_key = relative_path
            snapshot.save(update_fields=['report_s3_key'])
        except Exception as e:
            logger.warning(f"Failed to update snapshot report_s3_key: {e}")

        relative_path = os.path.relpath(filepath, settings.MEDIA_ROOT)
        download_url = f"{settings.MEDIA_URL}{relative_path}"

        logger.info(f"Generated PDF for snapshot: {filepath}")

        return {
            'status': 'success',
            'snapshot_id': snapshot_id,
            'filename': filename,
            'download_url': download_url,
        }

    except Exception as exc:
        logger.error(f"Failed to generate PDF for snapshot {snapshot_id}: {exc}")
        raise self.retry(exc=exc)
