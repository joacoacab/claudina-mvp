from django.urls import path, include
from . import views

app_name = 'orders'

urlpatterns = [
    path('pdf/<int:order_id>/download/', views.download_order_pdf, name='download_pdf'),
    path('pdf/<int:order_id>/view/', views.view_order_pdf, name='view_pdf'),
    path('', include('apps.orders.checkout_urls')),
] 