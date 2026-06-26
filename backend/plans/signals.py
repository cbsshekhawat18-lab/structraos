# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver

from .models import HousePlan


@receiver(post_save, sender=HousePlan)
def house_plan_post_save(sender, instance, created, **kwargs):
    from audit.utils import log_action
    action = 'INSERT' if created else 'UPDATE'
    log_action(
        table_name='plans_house_plan',
        record_id=instance.id,
        action=action,
        after_data={
            'name': instance.name,
            'base_cost': str(instance.base_cost),
            'is_active': instance.is_active,
            'region': instance.region,
        }
    )


@receiver(post_delete, sender=HousePlan)
def house_plan_post_delete(sender, instance, **kwargs):
    from audit.utils import log_action
    log_action(
        table_name='plans_house_plan',
        record_id=instance.id,
        action='DELETE',
        before_data={
            'name': instance.name,
            'base_cost': str(instance.base_cost),
        }
    )
