
from django.contrib import admin
from .models import Document


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'title',
        'file_type',
        'status',
        'uploaded_at'
    )

    list_filter = ('file_type', 'status', 'uploaded_at')
    search_fields = ('title', 'extracted_text')
    ordering = ('-uploaded_at',)
    readonly_fields = ('uploaded_at', 'extracted_text')

    fieldsets = (
        ('Document Information', {
            'fields': ('title', 'file', 'file_type', 'status')
        }),
        ('OCR Results', {
            'fields': ('extracted_text',)
        }),
        ('Upload Details', {
            'fields': ('uploaded_at',)
        }),
    )
