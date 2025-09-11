"""
Tareas asíncronas para notificaciones de pedidos.
"""
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from .models import Order


@shared_task
def send_order_notification(order_id, status, notes=''):
    """
    Envía notificaciones por email y WhatsApp cuando cambia el estado de un pedido.
    """
    try:
        order = Order.objects.get(id=order_id)
        
        # Enviar email
        send_order_email.delay(order_id, status, notes)
        
        # Enviar WhatsApp
        send_order_whatsapp.delay(order_id, status, notes)
        
    except Order.DoesNotExist:
        print(f"Pedido {order_id} no encontrado")


@shared_task
def send_order_email(order_id, status, notes=''):
    """
    Envía notificación por email.
    """
    try:
        order = Order.objects.get(id=order_id)
        
        # Mapeo de estados a mensajes
        status_messages = {
            'pending': 'Tu pedido ha sido recibido y está siendo procesado.',
            'confirmed': 'Tu pedido ha sido confirmado y está en preparación.',
            'preparing': 'Tu pedido está siendo preparado.',
            'ready': '¡Tu pedido está listo para retirar!',
            'shipped': 'Tu pedido ha sido enviado.',
            'delivered': 'Tu pedido ha sido entregado.',
            'cancelled': 'Tu pedido ha sido cancelado.',
        }
        
        message = status_messages.get(status, 'El estado de tu pedido ha cambiado.')
        
        # Datos para el template
        context = {
            'order': order,
            'status': status,
            'status_display': order.get_status_display(),
            'message': message,
            'notes': notes,
            'tracking_url': f"{settings.FRONTEND_URL}/tracking/{order.tracking_code}",
        }
        
        # Renderizar template de email
        subject = f"Actualización de pedido {order.order_number}"
        html_message = render_to_string('emails/order_update.html', context)
        plain_message = render_to_string('emails/order_update.txt', context)
        
        # Enviar email
        send_mail(
            subject=subject,
            message=plain_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[order.customer.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        print(f"Email enviado para pedido {order.order_number}")
        
    except Order.DoesNotExist:
        print(f"Pedido {order_id} no encontrado")
    except Exception as e:
        print(f"Error enviando email: {e}")


@shared_task
def send_order_whatsapp(order_id, status, notes=''):
    """
    Envía notificación por WhatsApp.
    """
    try:
        order = Order.objects.get(id=order_id)
        
        # Mapeo de estados a mensajes
        status_messages = {
            'pending': 'Tu pedido ha sido recibido y está siendo procesado.',
            'confirmed': 'Tu pedido ha sido confirmado y está en preparación.',
            'preparing': 'Tu pedido está siendo preparado.',
            'ready': '¡Tu pedido está listo para retirar!',
            'shipped': 'Tu pedido ha sido enviado.',
            'delivered': 'Tu pedido ha sido entregado.',
            'cancelled': 'Tu pedido ha sido cancelado.',
        }
        
        message = status_messages.get(status, 'El estado de tu pedido ha cambiado.')
        
        # Crear mensaje de WhatsApp
        whatsapp_message = f"""
 *Claudina - Actualización de Pedido*

Hola {order.customer.name}! 👋

{message}

📦 *Pedido:* {order.order_number}
 *Estado:* {order.get_status_display()}
💰 *Total:* ${order.total_amount}

🔗 *Seguir pedido:* {settings.FRONTEND_URL}/tracking/{order.tracking_code}

{notes if notes else ''}

¡Gracias por elegirnos! 💕
        """.strip()
        
        # Aquí integrarías con la API de WhatsApp Business
        # Por ahora solo imprimimos el mensaje
        print(f"WhatsApp para {order.customer.phone}:")
        print(whatsapp_message)
        
        # TODO: Integrar con WhatsApp Business API
        # send_whatsapp_message(order.customer.phone, whatsapp_message)
        
    except Order.DoesNotExist:
        print(f"Pedido {order_id} no encontrado")
    except Exception as e:
        print(f"Error enviando WhatsApp: {e}")


def send_whatsapp_message(phone, message):
    """
    Función para enviar mensaje por WhatsApp Business API.
    TODO: Implementar integración real con WhatsApp Business.
    """
    # Aquí implementarías la integración con WhatsApp Business API
    # Por ejemplo, usando la API de Meta o un servicio como Twilio
    pass
