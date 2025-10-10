from django.shortcuts import render, get_object_or_404
from .models import Product

def home(request):
    return render(request, "home.html")

def product_list(request):
    qs = Product.objects.filter(is_active=True).order_by("-id") if hasattr(Product, "is_active") else Product.objects.all().order_by("-id")
    return render(request, "products/product_list.html", {"products": qs})

def product_detail(request, pk):
    product = get_object_or_404(Product, pk=pk)
    return render(request, "products/product_detail.html", {"product": obj})