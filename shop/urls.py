from django.urls import path
from . import views

app_name = 'shop'

urlpatterns = [
    path('api/templates/', views.TemplateListApiView.as_view(), name='api-templates'),
    path('api/templates/<int:pk>/', views.TemplateDetailApiView.as_view(), name='api-template-detail'),
]
