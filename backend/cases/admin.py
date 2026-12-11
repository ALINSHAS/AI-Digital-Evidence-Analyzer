from django.contrib import admin
from .models import Case, Person


class PersonInline(admin.TabularInline):
    model = Person
    extra = 1


@admin.register(Case)
class CaseAdmin(admin.ModelAdmin):
    list_display = ('case_number', 'title', 'status', 'created_at')
    search_fields = ('case_number', 'title')
    list_filter = ('status',)
    inlines = [PersonInline]


@admin.register(Person)
class PersonAdmin(admin.ModelAdmin):
    list_display = ('name', 'role', 'case', 'created_at')
    search_fields = ('name', 'role', 'case__case_number')
    list_filter = ('role',)