from django.urls import path
from . import views

app_name = 'whatsapp'

urlpatterns = [
    path('session/start/', views.start_whatsapp_session, name='start_session'),
    path('session/qr/', views.get_whatsapp_qr, name='get_qr'),
    path('session/status/', views.get_whatsapp_status, name='get_status'),
    path('send/test/', views.send_test_message, name='send_test'),
]
