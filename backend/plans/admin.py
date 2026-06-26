from django.contrib import admin
from .models import HousePlan


@admin.register(HousePlan)
class HousePlanAdmin(admin.ModelAdmin):
    list_display = ['name', 'base_cost', 'region', 'is_active', 'created_by', 'created_at']
    list_filter = ['is_active', 'region', 'stories']
    search_fields = ['name', 'description', 'region']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['-created_at']
