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

from .models import Project


@receiver(post_save, sender=Project)
def project_post_save(sender, instance, created, **kwargs):
    from audit.utils import log_action
    action = 'INSERT' if created else 'UPDATE'
    log_action(
        table_name='projects_project',
        record_id=instance.id,
        action=action,
        after_data={
            'client_id': str(instance.client_id),
            'plan_id': str(instance.plan_id) if instance.plan_id else None,
            'status': instance.status,
            'zip_code': instance.zip_code,
        }
    )


@receiver(post_delete, sender=Project)
def project_post_delete(sender, instance, **kwargs):
    from audit.utils import log_action
    log_action(
        table_name='projects_project',
        record_id=instance.id,
        action='DELETE',
        before_data={
            'status': instance.status,
        }
    )
