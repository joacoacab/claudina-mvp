from django.shortcuts import render, get_object_or_404
from .models import Product  # Ajustá si tu modelo tiene otro nombre

def home(request):
    return render(request, "home.html")

def product_list(request):
    if hasattr(Product, "is_active"):
        qs = Product.objects.filter(is_active=True).order_by("-id")
    else:
        qs = Product.objects.all().order_by("-id")
    return render(request, "products/list.html", {"products": qs})

def product_detail(request, pk):
    obj = get_object_or_404(Product, pk=pk)
    return render(request, "products/detail.html", {"product": obj})
