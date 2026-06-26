from django.contrib import admin
from .models import Enquiry, EnquirySelection


class EnquirySelectionInline(admin.StackedInline):
    model = EnquirySelection
    extra = 0
    readonly_fields = ['id', 'created_at', 'updated_at']


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = ['id', 'project', 'status', 'submitted_at', 'reviewed_by', 'revision_count']
    list_filter = ['status']
    search_fields = ['project__client__email', 'notes']
    readonly_fields = ['id', 'created_at', 'updated_at', 'submitted_at', 'reviewed_at']
    inlines = [EnquirySelectionInline]
