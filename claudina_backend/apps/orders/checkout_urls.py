from django.urls import path
from . import checkout_views

app_name = 'orders'

urlpatterns = [
    path('checkout/', checkout_views.checkout_view, name='checkout'),
    path('checkout/thanks/<int:order_id>/', checkout_views.checkout_thanks_view, name='checkout_thanks'),
    path('cart/', checkout_views.cart_view, name='cart'),
    path('cart/remove/', checkout_views.remove_from_cart_view, name='remove_from_cart'),
    path('cart/update/', checkout_views.update_cart_quantity_view, name='update_cart_quantity'),
    path('cart/badge/', checkout_views.cart_badge_view, name='cart_badge'),
]
