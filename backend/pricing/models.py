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


class PricingVersion(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    version_no = models.IntegerField(unique=True, db_index=True)
    label = models.CharField(max_length=200)
    data_json = models.JSONField(default=dict, help_text='Pricing data as JSON')
    locked = models.BooleanField(default=False, db_index=True)
    locked_by = models.ForeignKey(
        'accounts.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='locked_pricing_versions',
    )
    locked_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        'accounts.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_pricing_versions',
    )
    notes = models.TextField(blank=True)

    class Meta:
        db_table = 'pricing_version'
        ordering = ['-version_no']
        verbose_name = 'Pricing Version'
        verbose_name_plural = 'Pricing Versions'

    def __str__(self):
        return f"v{self.version_no}: {self.label}"

    def save(self, *args, **kwargs):
        if not self.version_no:
            last = PricingVersion.objects.order_by('-version_no').first()
            self.version_no = (last.version_no + 1) if last else 1
        super().save(*args, **kwargs)


class ZipFactor(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    zip_code = models.CharField(max_length=10, db_index=True)
    state = models.CharField(max_length=2, db_index=True)
    region_name = models.CharField(max_length=100)
    multiplier = models.DecimalField(
        max_digits=5, decimal_places=4,
        help_text='Cost multiplier for this ZIP code (e.g., 1.1500 = 15% increase)'
    )
    effective_from = models.DateField(db_index=True)
    effective_to = models.DateField(null=True, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = 'pricing_zip_factor'
        ordering = ['zip_code', '-effective_from']
        verbose_name = 'ZIP Factor'
        verbose_name_plural = 'ZIP Factors'
        indexes = [
            models.Index(fields=['zip_code', 'effective_from']),
        ]

    def __str__(self):
        return f"ZIP {self.zip_code} ({self.state}) x{self.multiplier}"


LINE_ITEM_CATEGORY_CHOICES = [
    ('Admin',      'Admin'),
    ('Interior',   'Interior'),
    ('Exterior',   'Exterior'),
    ('Structure',  'Structure'),
    ('Electrical', 'Electrical'),
    ('Site',       'Site'),
    ('General',    'General'),
]


class LineItem(models.Model):
    """A single line in a plan's price breakdown (Appliances, Cabinets, Drywall, etc.)."""
    id          = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    plan        = models.ForeignKey('plans.HousePlan', on_delete=models.CASCADE, related_name='line_items', db_index=True)
    name        = models.CharField(max_length=200)
    amount      = models.DecimalField(max_digits=12, decimal_places=2)
    category    = models.CharField(max_length=20, choices=LINE_ITEM_CATEGORY_CHOICES, default='General', db_index=True)
    sort_order  = models.IntegerField(default=0, db_index=True)
    is_active   = models.BooleanField(default=True, db_index=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'pricing_line_item'
        ordering = ['plan', 'sort_order', 'name']
        verbose_name = 'Plan Line Item'

    def __str__(self):
        return f"{self.name} (${self.amount})"
