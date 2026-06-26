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
from django.contrib.postgres.fields import ArrayField


class Enquiry(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
        ('under_review', 'Under Review'),
        ('updated', 'Updated'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='enquiries',
        db_index=True,
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft', db_index=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewed_by = models.ForeignKey(
        'accounts.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_enquiries',
    )
    notes = models.TextField(blank=True, help_text='Client-visible notes')
    staff_notes = models.TextField(blank=True, help_text='Internal staff notes')
    revision_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'enquiries_enquiry'
        ordering = ['-created_at']
        verbose_name = 'Enquiry'
        verbose_name_plural = 'Enquiries'

    def __str__(self):
        return f"Enquiry {self.id} - {self.status}"


class EnquirySelection(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    enquiry = models.OneToOneField(
        Enquiry,
        on_delete=models.CASCADE,
        related_name='selection',
    )
    upgrade_ids = ArrayField(
        models.UUIDField(),
        blank=True,
        default=list,
        help_text='Selected upgrade UUIDs',
    )
    addon_ids = ArrayField(
        models.UUIDField(),
        blank=True,
        default=list,
        help_text='Selected addon UUIDs',
    )
    custom_notes = models.TextField(blank=True)
    total_upgrades_cost = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'enquiries_selection'
        verbose_name = 'Enquiry Selection'
        verbose_name_plural = 'Enquiry Selections'

    def __str__(self):
        return f"Selection for Enquiry {self.enquiry_id}"
