from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("productos/", views.product_list, name="product_list"),
    path("productos/<int:pk>/", views.product_detail, name="product_detail"),
    path("cart/add/", views.add_to_cart, name="add_to_cart"),
]