from django.contrib import admin
from .models import Comment


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['name', 'body_preview', 'page', 'rating', 'is_reply', 'is_admin', 'is_approved', 'created_at']
    list_filter = ['page', 'is_reply', 'is_admin', 'is_approved', 'rating']
    search_fields = ['name', 'email', 'body']
    ordering = ('-created_at',)
    list_editable = ('is_approved',)
    actions = ['approve_comments', 'unapprove_comments']

    @admin.display(description='متن دیدگاه')
    def body_preview(self, obj):
        return obj.body[:60] + ('...' if len(obj.body) > 60 else '')

    @admin.action(description='تایید دیدگاه‌های انتخاب‌شده')
    def approve_comments(self, request, queryset):
        queryset.update(is_approved=True)

    @admin.action(description='عدم تایید دیدگاه‌های انتخاب‌شده')
    def unapprove_comments(self, request, queryset):
        queryset.update(is_approved=False)
