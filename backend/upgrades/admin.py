# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.contrib import admin
from .models import Upgrade


@admin.register(Upgrade)
class UpgradeAdmin(admin.ModelAdmin):
    list_display = ['name', 'plan', 'category', 'price', 'is_active', 'sort_order']
    list_filter = ['category', 'is_active', 'plan']
    search_fields = ['name', 'description']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['category', 'sort_order', 'name']
