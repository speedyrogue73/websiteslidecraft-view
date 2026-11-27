from django import forms
from .models import Post


class CreatePostForm(forms.Form):
    title = forms.CharField(
        max_length=200,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'عنوان پست یا نمونه کار...',
            'required': True,
        })
    )
    category = forms.ChoiceField(
        choices=Post.CATEGORY_CHOICES,
        initial='article',
        widget=forms.Select(attrs={'class': 'form-select'})
    )
    description = forms.CharField(
        required=False,
        widget=forms.Textarea(attrs={
            'class': 'form-control',
            'placeholder': 'خلاصه کوتاه...',
            'rows': 2,
        })
    )
    body = forms.CharField(
        widget=forms.Textarea(attrs={
            'class': 'form-control',
            'placeholder': 'متن کامل...',
            'rows': 6,
            'required': True,
        })
    )
    poster = forms.ImageField(
        required=False,
        widget=forms.FileInput(attrs={
            'class': 'form-control',
            'accept': 'image/*',
        })
    )
