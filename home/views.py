import json
from django.http import JsonResponse
from django.shortcuts import render, redirect, get_object_or_404
from django.utils.decorators import method_decorator
from django.views import View
from django.views.decorators.csrf import ensure_csrf_cookie
from django.contrib import messages
from .models import Post, Inquiry, FAQ, PortfolioItem
from .forms import CreatePostForm
from comments.models import Comment
from comments.forms import CommentForm, CommentReplyForm


class HomeView(View):
    def get(self, request):
        posts = Post.objects.filter(is_published=True)[:6]
        return render(request, 'index.html', {'posts': posts})


class PortfolioView(View):
    def get(self, request):
        comments = Comment.objects.filter(page='portfolio', is_reply=False, is_approved=True)
        form = CommentForm()
        reply_form = CommentReplyForm()
        return render(request, 'portfolio.html', {
            'comments': comments,
            'form': form,
            'reply_form': reply_form,
        })


class ShopView(View):
    def get(self, request):
        search_query = (request.GET.get('search') or '').strip()
        return render(request, 'shop.html', {'search_query': search_query})


class AboutView(View):
    def get(self, request):
        return render(request, 'aboutus.html')


@method_decorator(ensure_csrf_cookie, name='dispatch')
class ContactView(View):
    def get(self, request):
        return render(request, 'contactus.html')


class TemplateDetailView(View):
    def get(self, request):
        target_id = request.GET.get('id') or '1'
        comments = Comment.objects.filter(page='template-detail', target_id=target_id, is_reply=False, is_approved=True)
        form = CommentForm()
        reply_form = CommentReplyForm()
        return render(request, 'template-detail.html', {
            'comments': comments,
            'form': form,
            'reply_form': reply_form,
            'target_id': target_id,
        })


class ArticleDetailView(View):
    def get(self, request):
        return render(request, 'article-detail.html')


class CreatePostView(View):
    def get(self, request):
        if not (request.user.is_authenticated and request.user.is_staff):
            messages.error(request, 'برای ایجاد پست ابتدا با حساب مدیر وارد شوید.', 'danger')
            return redirect('/admin/login/?next=/create-post/')
        form = CreatePostForm()
        return render(request, 'home/create.html', {'form': form})

    def post(self, request):
        if not (request.user.is_authenticated and request.user.is_staff):
            messages.error(request, 'شما اجازه ایجاد پست ندارید.', 'danger')
            return redirect('home:home')

        form = CreatePostForm(request.POST, request.FILES)
        if form.is_valid():
            cd = form.cleaned_data
            post = Post.objects.create(
                user=request.user,
                title=cd['title'],
                category=cd['category'],
                description=cd['description'],
                body=cd['body'],
                poster=request.FILES.get('poster'),
                is_published=True,
            )
            messages.success(request, 'پست جدید با موفقیت ایجاد شد.', 'success')
            return redirect('home:post-detail', post.slug)
        messages.error(request, 'لطفاً فیلدهای پست را به‌درستی پر کنید.', 'danger')
        return render(request, 'home/create.html', {'form': form})


class PostDetailView(View):
    def get(self, request, post_slug):
        post = get_object_or_404(Post, slug=post_slug, is_published=True)
        post.view_count += 1
        post.save(update_fields=['view_count'])
        comments = Comment.objects.filter(
            page='post-detail',
            target_id=str(post.id),
            is_reply=False,
            is_approved=True,
        )
        form = CommentForm()
        reply_form = CommentReplyForm()
        return render(request, 'home/detail.html', {
            'post': post,
            'comments': comments,
            'form': form,
            'reply_form': reply_form,
            'target_id': str(post.id),
        })


class InquiryCreateApiView(View):
    def post(self, request):
        try:
            data = json.loads(request.body.decode('utf-8'))
        except Exception:
            data = request.POST

        name = (data.get('name') or '').strip()
        phone = (data.get('phone') or '').strip()
        if not name or not phone:
            return JsonResponse({'error': 'نام و شماره تماس الزامی است.'}, status=400)

        inquiry = Inquiry.objects.create(
            name=name,
            phone=phone,
            project_type=(data.get('projectType') or '').strip(),
            slides_count=int(data.get('slidesCount') or 10),
            description=(data.get('description') or '').strip(),
        )
        return JsonResponse({'id': inquiry.id, 'status': 'created'}, status=201)


class FaqListApiView(View):
    def get(self, request):
        faqs = FAQ.objects.filter(is_active=True)
        return JsonResponse([
            {'id': f.id, 'question': f.question, 'answer': f.answer, 'page': f.page}
            for f in faqs
        ], safe=False)


class PortfolioListApiView(View):
    def get(self, request):
        items = PortfolioItem.objects.filter(is_published=True)
        return JsonResponse([
            {'id': p.id, 'title': p.title, 'category': p.category, 'image': p.get_image_url()}
            for p in items
        ], safe=False)


class ArticleListApiView(View):
    def get(self, request):
        posts = Post.objects.filter(is_published=True)
        return JsonResponse([
            {
                'id': p.id,
                'slug': p.slug,
                'title': p.title,
                'categoryLabel': p.get_category_display(),
                'image': p.get_poster_url(),
                'excerpt': p.description or p.body[:140],
                'date': p.created_at.strftime('%Y/%m/%d'),
                'url': f'/post/{p.slug}/',
            }
            for p in posts
        ], safe=False)
