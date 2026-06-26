# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
Tests for the Pricing Engine service.
"""
import pytest
from decimal import Decimal
from unittest.mock import patch, MagicMock


@pytest.mark.django_db
class TestPricingEngine:
    """Tests for the PricingEngine class."""

    def test_calculate_returns_error_for_missing_plan(self):
        from services.pricing_engine import PricingEngine
        engine = PricingEngine()
        result = engine.calculate(
            plan_id='00000000-0000-0000-0000-000000000000',
            zip_code='12345',
        )
        assert 'error' in result

    def test_get_zip_multiplier_returns_default_when_not_found(self):
        from services.pricing_engine import PricingEngine
        engine = PricingEngine()
        multiplier, factor_obj = engine._get_zip_multiplier('99999')
        assert multiplier == Decimal('1.0000')
        assert factor_obj is None

    def test_calculate_basic_pricing(self):
        from services.pricing_engine import PricingEngine
        from accounts.models import User
        from plans.models import HousePlan

        user = User.objects.create_user(email='test@test.com', password='testpass123', role='admin')
        plan = HousePlan.objects.create(
            name='Test Plan',
            base_cost=Decimal('250000.00'),
            created_by=user,
        )

        engine = PricingEngine()
        result = engine.calculate(
            plan_id=plan.id,
            zip_code='12345',
        )

        assert 'error' not in result
        assert result['base_cost'] == 250000.0
        assert result['zip_multiplier'] == 1.0
        assert result['final_price'] == 250000.0

    def test_calculate_with_zip_multiplier(self):
        from services.pricing_engine import PricingEngine
        from accounts.models import User
        from plans.models import HousePlan
        from pricing.models import ZipFactor
        from django.utils import timezone

        user = User.objects.create_user(email='test2@test.com', password='testpass123', role='admin')
        plan = HousePlan.objects.create(
            name='Test Plan 2',
            base_cost=Decimal('200000.00'),
            created_by=user,
        )
        ZipFactor.objects.create(
            zip_code='90210',
            state='CA',
            region_name='Beverly Hills',
            multiplier=Decimal('1.2500'),
            effective_from=timezone.now().date(),
        )

        engine = PricingEngine()
        result = engine.calculate(
            plan_id=plan.id,
            zip_code='90210',
        )

        assert 'error' not in result
        assert result['zip_multiplier'] == 1.25
        assert result['final_price'] == 250000.0  # 200000 * 1.25
