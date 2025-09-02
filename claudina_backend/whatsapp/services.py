import requests
import json
import logging
from typing import Optional, Dict, Any
from django.conf import settings

logger = logging.getLogger(__name__)

class WhatsAppService:
    def __init__(self):
        self.base_url = getattr(settings, 'WAHA_API_URL', 'http://localhost:3001')
        self.session_name = getattr(settings, 'WAHA_SESSION_NAME', 'default')
        
    def _make_request(self, method: str, endpoint: str, data: Optional[Dict] = None) -> Dict[str, Any]:
        """Realizar una petición HTTP a la API de WAHA"""
        url = f"{self.base_url}/api{endpoint}"
        
        try:
            if method.upper() == 'GET':
                response = requests.get(url)
            elif method.upper() == 'POST':
                response = requests.post(url, json=data)
            else:
                raise ValueError(f"Método HTTP no soportado: {method}")
            
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Error en petición a WAHA API: {e}")
            raise Exception(f"Error de comunicación con WhatsApp: {str(e)}")
        except json.JSONDecodeError as e:
            logger.error(f"Error decodificando respuesta de WAHA: {e}")
            raise Exception("Respuesta inválida de WhatsApp API")
    
    def start_session(self) -> Dict[str, Any]:
        """Iniciar una nueva sesión de WhatsApp"""
        data = {"name": self.session_name}
        return self._make_request('POST', '/sessions', data)
    
    def get_screenshot(self) -> str:
        """Obtener el QR code para escanear"""
        response = self._make_request('GET', '/screenshot')
        return response.get('data', '')
    
    def get_session_status(self) -> Dict[str, Any]:
        """Obtener el estado de la sesión"""
        return self._make_request('GET', f'/sessions/{self.session_name}')
    
    def send_text_message(self, phone: str, message: str) -> Dict[str, Any]:
        """Enviar un mensaje de texto"""
        # Formatear el número de teléfono (remover + y agregar @c.us)
        chat_id = phone.replace('+', '') + '@c.us'
        
        data = {
            "chatId": chat_id,
            "text": message,
            "session": self.session_name
        }
        
        return self._make_request('POST', '/sendText', data)
    
    def send_order_notification(self, order, customer) -> Dict[str, Any]:
        """Enviar notificación de pedido creado"""
        message = self._format_order_message(order, customer)
        return self.send_text_message(customer.phone, message)
    
    def _format_order_message(self, order, customer) -> str:
        """Formatear mensaje de pedido"""
        message = f"""🛍️ *Nuevo Pedido Recibido*

*Cliente:* {customer.name}
*Número de Pedido:* {order.order_number}
*Total:* ${order.total_amount:,.2f}

*Productos:*
"""
        
        for item in order.items.all():
            variant = item.variant
            product = variant.product
            message += f"• {product.name} - {variant.size.name} - {variant.color.name} x{item.quantity}\n"
        
        message += f"""
*Fecha:* {order.created_at.strftime('%d/%m/%Y %H:%M')}

¡Gracias por tu pedido! Te mantendremos informado sobre el estado de tu orden.

*Claudina - Ropa para Talles Especiales*"""
        
        return message
    
    def send_order_status_update(self, order, customer, status: str) -> Dict[str, Any]:
        """Enviar actualización de estado del pedido"""
        status_messages = {
            'confirmed': '✅ Tu pedido ha sido *confirmado* y está siendo preparado.',
            'in_preparation': '👕 Tu pedido está *en preparación*.',
            'ready': '📦 Tu pedido está *listo* para ser enviado.',
            'delivered': '🎉 Tu pedido ha sido *entregado*. ¡Disfruta tu compra!',
            'cancelled': '❌ Tu pedido ha sido *cancelado*.'
        }
        
        status_message = status_messages.get(status, f'Estado actualizado: {status}')
        
        message = f"""📋 *Actualización de Pedido*

*Pedido:* {order.order_number}
*Cliente:* {customer.name}

{status_message}

*Claudina - Ropa para Talles Especiales*"""
        
        return self.send_text_message(customer.phone, message)

# Instancia global del servicio
whatsapp_service = WhatsAppService()
