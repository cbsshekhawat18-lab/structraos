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


CATEGORY_CHOICES = [
    ('exterior', 'Exterior'),
    ('door',     'Door'),
    ('roof',     'Roof'),
    ('window',   'Window'),
]

SWATCH_TYPE_CHOICES = [
    ('paint',   'Paint'),
    ('siding',  'Siding'),
    ('trim',    'Trim'),
    ('shingle', 'Shingle'),
    ('brick',   'Brick'),
    ('stone',   'Stone'),
    ('other',   'Other'),
]


class MaterialCollection(models.Model):
    """A named collection of swatches grouped by category — e.g. 'Cape Cod' under 'exterior'."""
    id          = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category    = models.CharField(max_length=20, choices=CATEGORY_CHOICES, db_index=True)
    name        = models.CharField(max_length=200)
    sort_order  = models.IntegerField(default=0, db_index=True)
    is_active   = models.BooleanField(default=True, db_index=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'materials_collection'
        ordering = ['category', 'sort_order', 'name']
        verbose_name = 'Material Collection'

    def __str__(self):
        return f"{self.get_category_display()} · {self.name}"


class MaterialSwatch(models.Model):
    """A single colour or texture swatch belonging to a collection."""
    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    collection   = models.ForeignKey(MaterialCollection, on_delete=models.CASCADE, related_name='swatches')
    name         = models.CharField(max_length=200)
    hex          = models.CharField(max_length=9, blank=True, help_text='Hex colour (e.g. #ffffff). Empty if image-based.')
    image_url    = models.URLField(blank=True, max_length=500, help_text='Image URL or data URL. Empty if colour-based.')
    code         = models.CharField(max_length=50, blank=True, help_text='Spec code, e.g. SW 7585')
    type         = models.CharField(max_length=20, choices=SWATCH_TYPE_CHOICES, default='paint')
    sort_order   = models.IntegerField(default=0, db_index=True)
    is_active    = models.BooleanField(default=True, db_index=True)
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'materials_swatch'
        ordering = ['sort_order', 'name']

    def __str__(self):
        return f"{self.name} ({self.collection.name})"
