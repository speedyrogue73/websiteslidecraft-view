from django.shortcuts import redirect, get_object_or_404
from django.views import View
from django.contrib import messages
from .models import Comment
from .forms import CommentForm, CommentReplyForm


class AddCommentView(View):
    def post(self, request, page):
        next_url = request.POST.get('next') or request.META.get('HTTP_REFERER') or '/'
        if not request.user.is_authenticated:
            messages.warning(request, 'برای ثبت دیدگاه ابتدا وارد حساب کاربری خود شوید.')
            return redirect(f'/accounts/login/?next={next_url}')

        form = CommentForm(request.POST)
        target_id = request.POST.get('target_id') or None

        if form.is_valid():
            if form.cleaned_data.get('website_hp'):
                messages.error(request, 'ارسال نامعتبر بود.', 'danger')
                return redirect(next_url)

            rating = form.cleaned_data.get('rating')
            if page != 'template-detail':
                rating = None

            Comment.objects.create(
                page=page,
                target_id=target_id,
                name=request.user.get_full_name() or request.user.username,
                email=request.user.email or 'user@slidecraft.ir',
                body=form.cleaned_data['body'],
                rating=rating,
                is_admin=request.user.is_staff,
            )
            messages.success(request, 'دیدگاه شما با موفقیت ثبت شد.', 'success')
            return redirect(next_url)

        messages.error(request, 'لطفاً متن دیدگاه را به‌درستی وارد کنید.', 'danger')
        return redirect(next_url)


class ReplyCommentView(View):
    def post(self, request, comment_id):
        next_url = request.POST.get('next') or request.META.get('HTTP_REFERER') or '/'
        if not request.user.is_authenticated:
            messages.warning(request, 'برای ثبت پاسخ ابتدا وارد حساب کاربری خود شوید.')
            return redirect(f'/accounts/login/?next={next_url}')

        parent_comment = get_object_or_404(Comment, pk=comment_id)
        form = CommentReplyForm(request.POST)

        if form.is_valid():
            Comment.objects.create(
                page=parent_comment.page,
                target_id=parent_comment.target_id,
                name=request.user.get_full_name() or request.user.username,
                email=request.user.email or 'user@slidecraft.ir',
                body=form.cleaned_data['body'],
                reply=parent_comment,
                is_reply=True,
                is_admin=request.user.is_staff,
                is_approved=True,
            )
            messages.success(request, 'پاسخ شما با موفقیت ثبت شد.', 'success')
            return redirect(next_url)

        messages.error(request, 'ثبت پاسخ با خطا مواجه شد.', 'danger')
        return redirect(next_url)


class RemoveCommentView(View):
    def get(self, request, comment_id):
        next_url = request.META.get('HTTP_REFERER') or '/'
        comment = get_object_or_404(Comment, pk=comment_id)
        if request.user.is_authenticated and request.user.is_staff:
            comment.delete()
            messages.success(request, 'دیدگاه حذف شد.', 'success')
            return redirect(next_url)
        messages.error(request, 'شما اجازه حذف این دیدگاه را ندارید.', 'danger')
        return redirect(next_url)
