# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

import uuid
from django.db import models


TYPE_CHOICES = [
    ('price',   'Price Update'),
    ('success', 'Success'),
    ('action',  'Action Required'),
    ('info',    'Info'),
]


class Notification(models.Model):
    id            = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    type          = models.CharField(max_length=20, choices=TYPE_CHOICES, default='info', db_index=True)
    title         = models.CharField(max_length=200)
    body          = models.TextField()
    recipient     = models.ForeignKey(
        'accounts.User',
        on_delete=models.CASCADE,
        related_name='notifications',
        null=True, blank=True,
        help_text='Recipient client. NULL = broadcast to all clients.',
    )
    enquiry       = models.ForeignKey(
        'enquiries.Enquiry',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='notifications',
    )
    is_read       = models.BooleanField(default=False, db_index=True)
    read_at       = models.DateTimeField(null=True, blank=True)
    created_at    = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = 'notifications_notification'
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.type}] {self.title}"
