from django import forms


class CommentForm(forms.Form):
    website_hp = forms.CharField(
        required=False,
        widget=forms.TextInput(attrs={
            'id': 'comment-hp',
            'class': 'hp-field',
            'tabindex': '-1',
            'autocomplete': 'off',
            'aria-hidden': 'true',
        })
    )
    body = forms.CharField(
        max_length=500,
        widget=forms.Textarea(attrs={
            'id': 'comment-text',
            'placeholder': 'دیدگاه یا سوال خود را بنویسید...',
            'rows': 4,
            'maxlength': '500',
            'required': True,
        })
    )
    rating = forms.IntegerField(
        required=False,
        min_value=1,
        max_value=5,
        initial=5,
        widget=forms.HiddenInput(attrs={
            'id': 'comment-rating',
        })
    )


class CommentReplyForm(forms.Form):
    body = forms.CharField(
        max_length=500,
        widget=forms.Textarea(attrs={
            'placeholder': 'پاسخ خود را بنویسید...',
            'rows': 3,
            'maxlength': '500',
            'required': True,
        })
    )
