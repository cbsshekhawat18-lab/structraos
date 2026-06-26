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


class HousePlan(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200, db_index=True)
    description = models.TextField(blank=True)
    base_cost = models.DecimalField(max_digits=12, decimal_places=2)
    zip_codes = ArrayField(
        models.CharField(max_length=10),
        blank=True,
        default=list,
        help_text='List of ZIP codes where this plan is available'
    )
    region = models.CharField(max_length=100, blank=True, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_by = models.ForeignKey(
        'accounts.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_plans',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    square_footage = models.PositiveIntegerField(null=True, blank=True)
    bedrooms = models.PositiveSmallIntegerField(null=True, blank=True)
    bathrooms = models.DecimalField(max_digits=3, decimal_places=1, null=True, blank=True)
    stories = models.PositiveSmallIntegerField(default=1)
    garage_spaces = models.PositiveSmallIntegerField(default=0)
    image_url = models.URLField(blank=True)
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='plans',
        help_text='The project this plan belongs to (multiple plans can share one project).',
    )
    # Image arrays accept full URLs OR data URLs (base64 from upload widget)
    exterior_images = ArrayField(models.TextField(), blank=True, default=list)
    interior_images = ArrayField(models.TextField(), blank=True, default=list)
    pdf_layout_url  = models.TextField(blank=True)
    model_3d_url    = models.TextField(blank=True, help_text='3D model URL or data URL (GLB/GLTF/OBJ).')

    class Meta:
        db_table = 'plans_house_plan'
        ordering = ['-created_at']
        verbose_name = 'House Plan'
        verbose_name_plural = 'House Plans'

    def __str__(self):
        return f"{self.name} (${self.base_cost:,.2f})"
