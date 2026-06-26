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


class Snapshot(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    enquiry = models.ForeignKey(
        'enquiries.Enquiry',
        on_delete=models.CASCADE,
        related_name='snapshots',
        db_index=True,
    )
    config_json = models.JSONField(
        help_text='Complete configuration at time of approval'
    )
    final_price = models.DecimalField(
        max_digits=14, decimal_places=2,
        help_text='Final calculated price at time of approval'
    )
    zip_factor_used = models.DecimalField(
        max_digits=5, decimal_places=4,
        help_text='ZIP multiplier used in calculation'
    )
    locked_at = models.DateTimeField(auto_now_add=True)
    locked_by = models.ForeignKey(
        'accounts.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='locked_snapshots',
    )
    report_s3_key = models.CharField(max_length=500, blank=True)
    version = models.CharField(max_length=50, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = 'snapshots_snapshot'
        ordering = ['-locked_at']
        verbose_name = 'Snapshot'
        verbose_name_plural = 'Snapshots'

    def __str__(self):
        return f"Snapshot for Enquiry {self.enquiry_id} - ${self.final_price:,.2f}"
