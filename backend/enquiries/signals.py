from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver

from .models import Enquiry


@receiver(post_save, sender=Enquiry)
def enquiry_post_save(sender, instance, created, **kwargs):
    from audit.utils import log_action
    action = 'INSERT' if created else 'UPDATE'
    log_action(
        table_name='enquiries_enquiry',
        record_id=instance.id,
        action=action,
        after_data={
            'project_id': str(instance.project_id),
            'status': instance.status,
            'revision_count': instance.revision_count,
        }
    )
