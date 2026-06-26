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

from .models import Upgrade


@receiver(post_save, sender=Upgrade)
def upgrade_post_save(sender, instance, created, **kwargs):
    from audit.utils import log_action
    action = 'INSERT' if created else 'UPDATE'
    log_action(
        table_name='upgrades_upgrade',
        record_id=instance.id,
        action=action,
        after_data={
            'name': instance.name,
            'category': instance.category,
            'price': str(instance.price),
            'is_active': instance.is_active,
        }
    )


@receiver(post_delete, sender=Upgrade)
def upgrade_post_delete(sender, instance, **kwargs):
    from audit.utils import log_action
    log_action(
        table_name='upgrades_upgrade',
        record_id=instance.id,
        action='DELETE',
        before_data={
            'name': instance.name,
            'category': instance.category,
        }
    )
