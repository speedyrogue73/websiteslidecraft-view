from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views import View
from .models import ShopTemplate


class TemplateListApiView(View):
    def get(self, request):
        templates = ShopTemplate.objects.filter(is_published=True)
        q = (request.GET.get('search') or '').strip()
        if q:
            templates = templates.filter(
                Q(title__icontains=q) |
                Q(description__icontains=q) |
                Q(features__icontains=q) |
                Q(category__icontains=q)
            )
        return JsonResponse([t.to_dict() for t in templates], safe=False)


class TemplateDetailApiView(View):
    def get(self, request, pk):
        template = get_object_or_404(ShopTemplate, pk=pk, is_published=True)
        return JsonResponse(template.to_dict())
