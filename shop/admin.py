from django.contrib import admin
from .models import Category, ShopTemplate, ShopTemplateImage


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'order']
    list_editable = ('order',)
    search_fields = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}


class ShopTemplateImageInline(admin.TabularInline):
    model = ShopTemplateImage
    extra = 3
    fields = ('image', 'caption', 'order')


@admin.register(ShopTemplate)
class ShopTemplateAdmin(admin.ModelAdmin):
    list_display = ['title', 'category_ref', 'category', 'slides', 'price', 'discount_price', 'sales', 'is_featured', 'is_published']
    list_filter = ['category_ref', 'category', 'is_featured', 'is_published']
    search_fields = ['title', 'description', 'features']
    ordering = ('-created_at',)
    prepopulated_fields = {'slug': ('title',)}
    list_editable = ('price', 'discount_price', 'is_featured', 'is_published')
    inlines = [ShopTemplateImageInline]
    fieldsets = (
        ('اطلاعات اصلی', {
            'fields': ('user', 'title', 'slug', 'category_ref', 'category', 'badge_text', 'description', 'features')
        }),
        ('قیمت و مشخصات فنی', {
            'fields': ('price', 'discount_price', 'slides', 'aspect_ratio', 'software_version', 'file_size')
        }),
        ('تصویر کاور و فایل پاورپوینت', {
            'fields': ('poster', 'static_cover', 'pptx_file')
        }),
        ('انتشار و آمار', {
            'fields': ('rating', 'sales', 'is_featured', 'is_published')
        }),
    )
