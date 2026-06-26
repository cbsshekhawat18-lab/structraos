# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.contrib import admin
from .models import Snapshot


@admin.register(Snapshot)
class SnapshotAdmin(admin.ModelAdmin):
    list_display = ['id', 'enquiry', 'final_price', 'zip_factor_used', 'locked_by', 'locked_at']
    list_filter = ['locked_by']
    search_fields = ['enquiry__project__client__email']
    readonly_fields = ['id', 'locked_at']
