from django.db import models
from django.contrib.auth import get_user_model
from django.utils.text import slugify

User = get_user_model()


class Category(models.Model):
    name = models.CharField(max_length=120, verbose_name='نام دسته‌بندی')
    slug = models.SlugField(max_length=80, unique=True, allow_unicode=True, verbose_name='شناسه (slug)')
    description = models.TextField(blank=True, verbose_name='توضیحات')
    order = models.PositiveIntegerField(default=0, verbose_name='ترتیب نمایش')

    class Meta:
        ordering = ('order', 'id')
        verbose_name = 'دسته‌بندی قالب'
        verbose_name_plural = 'دسته‌بندی‌های قالب'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name, allow_unicode=True) or 'category'
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class ShopTemplate(models.Model):
    CATEGORY_CHOICES = [
        ('Academic', 'دانشگاهی و دفاع'),
        ('business', 'بیزنسی و شرکتی'),
        ('educational', 'آموزشی و کارگاه'),
        ('infographic', 'اینفوگرافیک و نمودار'),
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='shop_templates')
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True, allow_unicode=True)
    category_ref = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='templates',
        verbose_name='دسته‌بندی اختصاصی',
    )
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES, default='Academic')
    slides = models.PositiveIntegerField(default=20)
    price = models.PositiveIntegerField(default=150000)
    discount_price = models.PositiveIntegerField(blank=True, null=True)
    badge_text = models.CharField(max_length=50, blank=True, help_text='مثلاً: پرفروش یا تخفیف ویژه')
    aspect_ratio = models.CharField(max_length=30, default='16:9', blank=True)
    software_version = models.CharField(max_length=80, default='PowerPoint 2016 و بالاتر', blank=True)
    file_size = models.CharField(max_length=40, default='18 MB', blank=True)
    description = models.TextField(blank=True)
    features = models.TextField(blank=True, help_text='هر ویژگی را در یک خط بنویسید')
    poster = models.ImageField(upload_to='templates/', blank=True, null=True)
    gallery_2 = models.ImageField(upload_to='templates/gallery/', blank=True, null=True)
    gallery_3 = models.ImageField(upload_to='templates/gallery/', blank=True, null=True)
    gallery_4 = models.ImageField(upload_to='templates/gallery/', blank=True, null=True)
    static_cover = models.CharField(max_length=255, blank=True)
    pptx_file = models.FileField(upload_to='templates/files/', blank=True, null=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.9)
    sales = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ('id',)

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title, allow_unicode=True) or 'template'
            slug = base_slug
            counter = 1
            while ShopTemplate.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f'{base_slug}-{counter}'
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def get_cover_url(self):
        if self.poster:
            return self.poster.url
        return self.static_cover or '/static/images/slogan.webp'

    def get_features_list(self):
        if not self.features:
            return []
        return [line.strip() for line in self.features.splitlines() if line.strip()]

    def get_gallery_urls(self):
        urls = [self.get_cover_url()]
        for img in (self.gallery_2, self.gallery_3, self.gallery_4):
            if img:
                urls.append(img.url)
        for extra in self.images.all():
            if extra.image:
                urls.append(extra.image.url)
        return urls

    def get_category_code(self):
        if self.category_ref:
            return self.category_ref.slug
        return self.category

    def get_category_label(self):
        if self.category_ref:
            return self.category_ref.name
        return self.get_category_display()

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'slug': self.slug,
            'category': self.get_category_code(),
            'categoryLabel': self.get_category_label(),
            'type': 'presentation',
            'slides': self.slides,
            'price': self.price,
            'discountPrice': self.discount_price or self.price,
            'badgeText': self.badge_text,
            'aspectRatio': self.aspect_ratio,
            'softwareVersion': self.software_version,
            'fileSize': self.file_size,
            'coverImage': self.get_cover_url(),
            'gallery': self.get_gallery_urls(),
            'description': self.description,
            'features': self.get_features_list(),
            'rating': float(self.rating),
            'sales': self.sales,
            'isFeatured': self.is_featured,
        }

    def __str__(self):
        return self.title


class ShopTemplateImage(models.Model):
    template = models.ForeignKey(ShopTemplate, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='templates/gallery/', verbose_name='تصویر')
    caption = models.CharField(max_length=150, blank=True, verbose_name='توضیح تصویر')
    order = models.PositiveIntegerField(default=0, verbose_name='ترتیب')

    class Meta:
        ordering = ('order', 'id')
        verbose_name = 'تصویر گالری'
        verbose_name_plural = 'تصاویر گالری'

    def __str__(self):
        return f'{self.template.title} (#{self.id})'
