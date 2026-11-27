from django.urls import path
from . import views

app_name = 'comments'

urlpatterns = [
    path('add/<str:page>/', views.AddCommentView.as_view(), name='add'),
    path('reply/<int:comment_id>/', views.ReplyCommentView.as_view(), name='reply'),
    path('remove/<int:comment_id>/', views.RemoveCommentView.as_view(), name='remove'),
]
