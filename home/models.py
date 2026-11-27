from django.db import models
from django.contrib.auth import get_user_model
from django.utils.text import slugify

User = get_user_model()


class Post(models.Model):
    CATEGORY_CHOICES = [
        ('article', 'مقاله'),
        ('portfolio', 'نمونه کار'),
        ('template', 'قالب پاورپوینت'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posts')
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True, allow_unicode=True)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='article')
    description = models.TextField(blank=True)
    body = models.TextField()
    poster = models.ImageField(upload_to='images/', blank=True, null=True)
    static_poster = models.CharField(max_length=255, blank=True)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    view_count = models.IntegerField(default=0)

    class Meta:
        ordering = ('-created_at',)

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title, allow_unicode=True) or 'post'
            slug = base_slug
            counter = 1
            while Post.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f'{base_slug}-{counter}'
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def get_poster_url(self):
        if self.poster:
            return self.poster.url
        return self.static_poster or '/static/images/slogan.webp'

    def __str__(self):
        return self.title


class Inquiry(models.Model):
    STATUS_CHOICES = [
        ('new', 'جدید / در حال بررسی'),
        ('in_progress', 'در حال طراحی'),
        ('done', 'تکمیل و تحویل'),
    ]

    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=60)
    project_type = models.CharField(max_length=200, blank=True)
    slides_count = models.PositiveIntegerField(default=10)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='new')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('-created_at',)

    def __str__(self):
        return f'{self.name} ({self.phone})'


class FAQ(models.Model):
    PAGE_CHOICES = [
        ('all', 'همه صفحات'),
        ('home', 'صفحه اصلی'),
        ('portfolio', 'نمونه کارها'),
        ('contact', 'تماس و سفارش'),
    ]

    question = models.CharField(max_length=300)
    answer = models.TextField()
    page = models.CharField(max_length=30, choices=PAGE_CHOICES, default='all')
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ('order', 'id')

    def __str__(self):
        return self.question


class PortfolioItem(models.Model):
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=100, blank=True)
    poster = models.ImageField(upload_to='portfolio/', blank=True, null=True)
    static_image = models.CharField(max_length=255, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('order', '-created_at')

    def get_image_url(self):
        if self.poster:
            return self.poster.url
        return self.static_image or '/static/images/slogan.webp'

    def __str__(self):
        return self.title
