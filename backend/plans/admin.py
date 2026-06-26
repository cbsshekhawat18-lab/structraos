# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.contrib import admin
from .models import HousePlan


@admin.register(HousePlan)
class HousePlanAdmin(admin.ModelAdmin):
    list_display = ['name', 'base_cost', 'region', 'is_active', 'created_by', 'created_at']
    list_filter = ['is_active', 'region', 'stories']
    search_fields = ['name', 'description', 'region']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['-created_at']
