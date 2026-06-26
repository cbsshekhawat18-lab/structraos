# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.contrib import admin
from .models import Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['id', 'client', 'plan', 'zip_code', 'status', 'assigned_staff', 'created_at']
    list_filter = ['status']
    search_fields = ['client__email', 'client__first_name', 'name', 'zip_code']
    readonly_fields = ['id', 'created_at', 'updated_at']
    raw_id_fields = ['client', 'plan', 'assigned_staff']
