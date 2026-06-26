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

from .models import User, InviteToken


@receiver(post_save, sender=User)
def user_post_save(sender, instance, created, **kwargs):
    """Log user save events to audit log."""
    from audit.utils import log_action
    action = 'INSERT' if created else 'UPDATE'
    log_action(
        table_name='accounts_user',
        record_id=instance.id,
        action=action,
        after_data={
            'email': instance.email,
            'role': instance.role,
            'is_active': instance.is_active,
        }
    )


@receiver(post_delete, sender=User)
def user_post_delete(sender, instance, **kwargs):
    """Log user delete events to audit log."""
    from audit.utils import log_action
    log_action(
        table_name='accounts_user',
        record_id=instance.id,
        action='DELETE',
        before_data={
            'email': instance.email,
            'role': instance.role,
        }
    )
