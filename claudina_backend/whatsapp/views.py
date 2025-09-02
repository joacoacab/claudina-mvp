from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.utils.decorators import method_decorator
from django.views import View
import json
import logging
from .services import whatsapp_service

logger = logging.getLogger(__name__)

@csrf_exempt
@require_http_methods(["POST"])
def start_whatsapp_session(request):
    """Iniciar sesión de WhatsApp"""
    try:
        result = whatsapp_service.start_session()
        return JsonResponse({
            'success': True,
            'message': 'Sesión de WhatsApp iniciada',
            'data': result
        })
    except Exception as e:
        logger.error(f"Error iniciando sesión de WhatsApp: {e}")
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_whatsapp_qr(request):
    """Obtener QR code para escanear"""
    try:
        qr_data = whatsapp_service.get_screenshot()
        return JsonResponse({
            'success': True,
            'qr_data': qr_data
        })
    except Exception as e:
        logger.error(f"Error obteniendo QR de WhatsApp: {e}")
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def get_whatsapp_status(request):
    """Obtener estado de la sesión de WhatsApp"""
    try:
        status = whatsapp_service.get_session_status()
        return JsonResponse({
            'success': True,
            'status': status
        })
    except Exception as e:
        logger.error(f"Error obteniendo estado de WhatsApp: {e}")
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def send_test_message(request):
    """Enviar mensaje de prueba"""
    try:
        data = json.loads(request.body)
        phone = data.get('phone')
        message = data.get('message', 'Mensaje de prueba desde Claudina')
        
        if not phone:
            return JsonResponse({
                'success': False,
                'error': 'Número de teléfono requerido'
            }, status=400)
        
        result = whatsapp_service.send_text_message(phone, message)
        return JsonResponse({
            'success': True,
            'message': 'Mensaje enviado correctamente',
            'data': result
        })
    except Exception as e:
        logger.error(f"Error enviando mensaje de prueba: {e}")
        return JsonResponse({
            'success': False,
            'error': str(e)
        }, status=500)
