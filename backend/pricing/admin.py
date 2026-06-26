from django.contrib import admin
from .models import PricingVersion, ZipFactor


@admin.register(PricingVersion)
class PricingVersionAdmin(admin.ModelAdmin):
    list_display = ['version_no', 'label', 'locked', 'locked_by', 'created_at']
    list_filter = ['locked']
    search_fields = ['label', 'notes']
    readonly_fields = ['id', 'version_no', 'created_at', 'locked_at']


@admin.register(ZipFactor)
class ZipFactorAdmin(admin.ModelAdmin):
    list_display = ['zip_code', 'state', 'region_name', 'multiplier', 'effective_from', 'effective_to']
    list_filter = ['state']
    search_fields = ['zip_code', 'state', 'region_name']
    readonly_fields = ['id', 'created_at', 'updated_at']
