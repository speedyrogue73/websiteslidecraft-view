from django.db import models


class Comment(models.Model):
    PAGE_CHOICES = [
        ('portfolio', 'نمونه کارها'),
        ('template-detail', 'جزئیات قالب'),
        ('post-detail', 'جزئیات پست'),
    ]

    page = models.CharField(max_length=50, choices=PAGE_CHOICES, default='portfolio')
    target_id = models.CharField(max_length=50, blank=True, null=True)
    name = models.CharField(max_length=120)
    email = models.EmailField()
    body = models.TextField(max_length=500)
    rating = models.PositiveSmallIntegerField(default=5, blank=True, null=True)
    reply = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    is_reply = models.BooleanField(default=False)
    is_admin = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ('-created_at',)

    def __str__(self):
        return f'{self.name} - {self.page}'
