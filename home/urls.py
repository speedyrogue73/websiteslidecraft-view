from django.urls import path
from . import views

app_name = 'home'

urlpatterns = [
    path('', views.HomeView.as_view(), name='home'),
    path('portfolio/', views.PortfolioView.as_view(), name='portfolio'),
    path('shop/', views.ShopView.as_view(), name='shop'),
    path('about/', views.AboutView.as_view(), name='about'),
    path('contact/', views.ContactView.as_view(), name='contact'),
    path('template-detail/', views.TemplateDetailView.as_view(), name='template-detail'),
    path('article-detail/', views.ArticleDetailView.as_view(), name='article-detail'),
    path('create-post/', views.CreatePostView.as_view(), name='create-post'),
    path('post/<str:post_slug>/', views.PostDetailView.as_view(), name='post-detail'),
    path('api/inquiries/', views.InquiryCreateApiView.as_view(), name='api-inquiries'),
    path('api/faqs/', views.FaqListApiView.as_view(), name='api-faqs'),
    path('api/portfolio/', views.PortfolioListApiView.as_view(), name='api-portfolio'),
    path('api/articles/', views.ArticleListApiView.as_view(), name='api-articles'),
]
