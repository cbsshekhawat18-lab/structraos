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


class Upgrade(models.Model):
    CATEGORY_CHOICES = [
        ('roof', 'Roof'),
        ('siding', 'Siding'),
        ('flooring', 'Flooring'),
        ('doors', 'Doors'),
        ('windows', 'Windows'),
        ('kitchen', 'Kitchen'),
        ('bathroom', 'Bathroom'),
        ('hvac', 'HVAC'),
        ('electrical', 'Electrical'),
        ('plumbing', 'Plumbing'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    plan = models.ForeignKey(
        'plans.HousePlan',
        on_delete=models.CASCADE,
        related_name='upgrades',
        db_index=True,
    )
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, db_index=True)
    name = models.CharField(max_length=200, db_index=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True, db_index=True)
    sort_order = models.IntegerField(default=0, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'upgrades_upgrade'
        ordering = ['category', 'sort_order', 'name']
        verbose_name = 'Upgrade'
        verbose_name_plural = 'Upgrades'

    def __str__(self):
        return f"{self.name} ({self.category}) - ${self.price:,.2f}"
