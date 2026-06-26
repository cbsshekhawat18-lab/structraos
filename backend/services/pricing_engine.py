# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
Pricing Engine
==============
Core pricing logic: base_cost × zip_multiplier + upgrades + addons = final
"""
from decimal import Decimal, ROUND_HALF_UP
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)

CENTS = Decimal('0.01')


class PricingEngine:
    """
    Calculates the final price of a house plan configuration.

    Formula:
        final_price = (base_cost × zip_multiplier) + total_upgrades_cost + total_addons_cost
    """

    def calculate(
        self,
        plan_id,
        zip_code: str,
        upgrade_ids: list = None,
        addon_ids: list = None,
    ) -> dict:
        """
        Calculate final price for a given plan and configuration.

        Args:
            plan_id: UUID of the HousePlan
            zip_code: ZIP code for multiplier lookup
            upgrade_ids: List of Upgrade UUIDs to include
            addon_ids: List of addon UUIDs (reserved for future use)

        Returns:
            dict with breakdown and final_price
        """
        upgrade_ids = upgrade_ids or []
        addon_ids = addon_ids or []

        # Fetch the plan
        try:
            from plans.models import HousePlan
            plan = HousePlan.objects.get(id=plan_id, is_active=True)
        except HousePlan.DoesNotExist:
            return {'error': f'House plan {plan_id} not found or inactive.'}

        base_cost = Decimal(str(plan.base_cost))

        # Get ZIP multiplier
        zip_multiplier, zip_factor_obj = self._get_zip_multiplier(zip_code)

        # Apply multiplier
        adjusted_base = (base_cost * zip_multiplier).quantize(CENTS, rounding=ROUND_HALF_UP)

        # Calculate upgrades cost
        upgrades_cost = Decimal('0.00')
        selected_upgrades = []
        if upgrade_ids:
            from upgrades.models import Upgrade
            upgrades = Upgrade.objects.filter(
                id__in=upgrade_ids,
                plan=plan,
                is_active=True
            ).select_related('plan')

            for upgrade in upgrades:
                upgrades_cost += Decimal(str(upgrade.price))
                selected_upgrades.append({
                    'id': str(upgrade.id),
                    'name': upgrade.name,
                    'category': upgrade.category,
                    'price': float(upgrade.price),
                })

            upgrades_cost = upgrades_cost.quantize(CENTS, rounding=ROUND_HALF_UP)

        # Calculate addons cost (placeholder - same pattern as upgrades)
        addons_cost = Decimal('0.00')
        selected_addons = []
        # Addons would be fetched from an addon model if implemented

        # Final price calculation
        final_price = (adjusted_base + upgrades_cost + addons_cost).quantize(
            CENTS, rounding=ROUND_HALF_UP
        )

        return {
            'plan_id': str(plan_id),
            'plan_name': plan.name,
            'zip_code': zip_code,
            'base_cost': float(base_cost),
            'zip_multiplier': float(zip_multiplier),
            'zip_factor_id': str(zip_factor_obj.id) if zip_factor_obj else None,
            'adjusted_base': float(adjusted_base),
            'upgrades_cost': float(upgrades_cost),
            'addons_cost': float(addons_cost),
            'final_price': float(final_price),
            'selected_upgrades': selected_upgrades,
            'selected_addons': selected_addons,
            'calculated_at': timezone.now().isoformat(),
        }

    def _get_zip_multiplier(self, zip_code: str) -> tuple:
        """
        Get the ZIP factor multiplier for a given ZIP code.
        Returns (multiplier, zip_factor_obj). Falls back to 1.0000 if not found.
        """
        try:
            from pricing.models import ZipFactor
            today = timezone.now().date()

            # Look for active factor (effective_from <= today AND (effective_to IS NULL OR effective_to >= today))
            factor = ZipFactor.objects.filter(
                zip_code=zip_code,
                effective_from__lte=today,
            ).filter(
                models_Q_effective_to_null_or_future(today)
            ).order_by('-effective_from').first()

            if factor:
                return Decimal(str(factor.multiplier)), factor

        except Exception as e:
            logger.warning(f"Error fetching ZIP factor for {zip_code}: {e}")

        return Decimal('1.0000'), None

    def recalculate_from_snapshot(self, snapshot) -> dict:
        """
        Recalculate price from a snapshot's config_json.
        Used for verification and reporting.
        """
        config = snapshot.config_json
        return self.calculate(
            plan_id=config.get('plan_id'),
            zip_code=config.get('zip_code'),
            upgrade_ids=config.get('upgrade_ids', []),
            addon_ids=config.get('addon_ids', []),
        )


def models_Q_effective_to_null_or_future(today):
    """Return a Q object for ZipFactor: effective_to is null or >= today."""
    from django.db.models import Q
    return Q(effective_to__isnull=True) | Q(effective_to__gte=today)


class PricingEngineFixed:
    """
    Simplified version without the helper function call issue.
    """

    def calculate(
        self,
        plan_id,
        zip_code: str,
        upgrade_ids: list = None,
        addon_ids: list = None,
    ) -> dict:
        upgrade_ids = upgrade_ids or []
        addon_ids = addon_ids or []

        try:
            from plans.models import HousePlan
            plan = HousePlan.objects.get(id=plan_id, is_active=True)
        except HousePlan.DoesNotExist:
            return {'error': f'House plan {plan_id} not found or inactive.'}

        base_cost = Decimal(str(plan.base_cost))
        zip_multiplier, zip_factor_obj = self._get_zip_multiplier(zip_code)
        adjusted_base = (base_cost * zip_multiplier).quantize(CENTS, rounding=ROUND_HALF_UP)

        upgrades_cost = Decimal('0.00')
        selected_upgrades = []

        if upgrade_ids:
            from upgrades.models import Upgrade
            upgrades = Upgrade.objects.filter(
                id__in=upgrade_ids,
                plan=plan,
                is_active=True
            )
            for upgrade in upgrades:
                upgrades_cost += Decimal(str(upgrade.price))
                selected_upgrades.append({
                    'id': str(upgrade.id),
                    'name': upgrade.name,
                    'category': upgrade.category,
                    'price': float(upgrade.price),
                })
            upgrades_cost = upgrades_cost.quantize(CENTS, rounding=ROUND_HALF_UP)

        addons_cost = Decimal('0.00')
        selected_addons = []

        final_price = (adjusted_base + upgrades_cost + addons_cost).quantize(
            CENTS, rounding=ROUND_HALF_UP
        )

        return {
            'plan_id': str(plan_id),
            'plan_name': plan.name,
            'zip_code': zip_code,
            'base_cost': float(base_cost),
            'zip_multiplier': float(zip_multiplier),
            'zip_factor_id': str(zip_factor_obj.id) if zip_factor_obj else None,
            'adjusted_base': float(adjusted_base),
            'upgrades_cost': float(upgrades_cost),
            'addons_cost': float(addons_cost),
            'final_price': float(final_price),
            'selected_upgrades': selected_upgrades,
            'selected_addons': selected_addons,
            'calculated_at': timezone.now().isoformat(),
        }

    def _get_zip_multiplier(self, zip_code: str) -> tuple:
        try:
            from django.db.models import Q
            from pricing.models import ZipFactor
            today = timezone.now().date()

            factor = ZipFactor.objects.filter(
                zip_code=zip_code,
                effective_from__lte=today,
            ).filter(
                Q(effective_to__isnull=True) | Q(effective_to__gte=today)
            ).order_by('-effective_from').first()

            if factor:
                return Decimal(str(factor.multiplier)), factor

        except Exception as e:
            logger.warning(f"Error fetching ZIP factor for {zip_code}: {e}")

        return Decimal('1.0000'), None


# Use the fixed implementation
PricingEngine = PricingEngineFixed
