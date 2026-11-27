from django.contrib import admin
from .models import Post, Inquiry, FAQ, PortfolioItem


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['title', 'slug', 'category', 'user', 'created_at', 'is_published']
    list_filter = ['category', 'user', 'is_published']
    search_fields = ['title', 'description', 'body']
    ordering = ('-created_at',)
    prepopulated_fields = {'slug': ('title',)}
    raw_id_fields = ('user',)
    list_editable = ('is_published',)


@admin.register(Inquiry)
class InquiryAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'project_type', 'slides_count', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['name', 'phone', 'project_type', 'description']
    ordering = ('-created_at',)
    list_editable = ('status',)


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ['question', 'page', 'order', 'is_active']
    list_filter = ['page', 'is_active']
    search_fields = ['question', 'answer']
    ordering = ('order', 'id')
    list_editable = ('order', 'is_active')


@admin.register(PortfolioItem)
class PortfolioItemAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'order', 'is_published', 'created_at']
    list_filter = ['category', 'is_published']
    search_fields = ['title', 'category']
    ordering = ('order', '-created_at')
    list_editable = ('order', 'is_published')
