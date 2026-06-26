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

from .models import PricingVersion, ZipFactor


@receiver(post_save, sender=PricingVersion)
def pricing_version_post_save(sender, instance, created, **kwargs):
    from audit.utils import log_action
    action = 'INSERT' if created else 'UPDATE'
    log_action(
        table_name='pricing_version',
        record_id=instance.id,
        action=action,
        after_data={
            'version_no': instance.version_no,
            'label': instance.label,
            'locked': instance.locked,
        }
    )


@receiver(post_save, sender=ZipFactor)
def zip_factor_post_save(sender, instance, created, **kwargs):
    from audit.utils import log_action
    action = 'INSERT' if created else 'UPDATE'
    log_action(
        table_name='pricing_zip_factor',
        record_id=instance.id,
        action=action,
        after_data={
            'zip_code': instance.zip_code,
            'multiplier': str(instance.multiplier),
        }
    )
