"""
URLs para seguimiento de pedidos.
"""
from django.urls import path
from . import tracking_views

app_name = 'tracking'

urlpatterns = [
    path('tracking/<uuid:tracking_code>/', tracking_views.order_tracking, name='order_tracking'),
    path('api/tracking/<uuid:tracking_code>/', tracking_views.tracking_api, name='tracking_api'),
    path('api/orders/<int:order_id>/status/', tracking_views.update_order_status, name='update_order_status'),
]
