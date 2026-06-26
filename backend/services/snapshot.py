# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
Snapshot Service
================
Creates immutable snapshots when an enquiry is approved.
The snapshot captures the complete configuration at the time of approval.
"""
import logging
from decimal import Decimal

from django.utils import timezone

logger = logging.getLogger(__name__)


class SnapshotService:
    """Service for creating and managing immutable snapshots."""

    @classmethod
    def create_snapshot(cls, enquiry, locked_by_user) -> 'Snapshot':
        """
        Create an immutable snapshot of an enquiry at the time of approval.

        Args:
            enquiry: The Enquiry instance to snapshot
            locked_by_user: The User who approved the enquiry

        Returns:
            Snapshot instance
        """
        from snapshots.models import Snapshot
        from services.pricing_engine import PricingEngine

        project = enquiry.project
        selection = getattr(enquiry, 'selection', None)

        upgrade_ids = []
        addon_ids = []
        custom_notes = ''

        if selection:
            upgrade_ids = [str(uid) for uid in (selection.upgrade_ids or [])]
            addon_ids = [str(aid) for aid in (selection.addon_ids or [])]
            custom_notes = selection.custom_notes or ''

        # Run pricing engine to get final price
        engine = PricingEngine()
        pricing_result = engine.calculate(
            plan_id=project.plan_id,
            zip_code=project.zip_code,
            upgrade_ids=upgrade_ids,
            addon_ids=addon_ids,
        )

        if 'error' in pricing_result:
            logger.error(f"Pricing engine error during snapshot: {pricing_result['error']}")
            # Fall back to manual calculation
            final_price = Decimal('0.00')
            zip_factor_used = Decimal('1.0000')
            if selection and selection.total_upgrades_cost:
                final_price = selection.total_upgrades_cost
        else:
            final_price = Decimal(str(pricing_result['final_price']))
            zip_factor_used = Decimal(str(pricing_result['zip_multiplier']))

        # Build the complete configuration snapshot
        config_json = {
            'enquiry_id': str(enquiry.id),
            'project_id': str(project.id),
            'client_id': str(project.client_id),
            'client_email': project.client.email if project.client else None,
            'client_name': project.client.full_name if project.client else None,
            'plan_id': str(project.plan_id) if project.plan_id else None,
            'plan_name': project.plan.name if project.plan else None,
            'zip_code': project.zip_code,
            'upgrade_ids': upgrade_ids,
            'addon_ids': addon_ids,
            'custom_notes': custom_notes,
            'pricing_breakdown': pricing_result if 'error' not in pricing_result else {},
            'snapshot_version': '1.0',
            'created_at': timezone.now().isoformat(),
        }

        snapshot = Snapshot.objects.create(
            enquiry=enquiry,
            config_json=config_json,
            final_price=final_price,
            zip_factor_used=zip_factor_used,
            locked_by=locked_by_user,
            version='1.0',
        )

        logger.info(f"Created snapshot {snapshot.id} for enquiry {enquiry.id}")

        # Queue PDF generation
        try:
            from tasks.export_tasks import generate_pdf_summary
            generate_pdf_summary.delay(str(snapshot.id))
        except Exception as e:
            logger.warning(f"Failed to queue PDF generation for snapshot {snapshot.id}: {e}")

        return snapshot

    @classmethod
    def get_latest_snapshot(cls, enquiry_id) -> 'Snapshot':
        """Get the most recent snapshot for an enquiry."""
        from snapshots.models import Snapshot
        return Snapshot.objects.filter(enquiry_id=enquiry_id).order_by('-locked_at').first()
