"""
Vistas públicas para seguimiento de pedidos.
"""
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .models import Order, OrderTracking
import json


def order_tracking(request, tracking_code):
    """
    Vista pública para seguimiento de pedidos.
    """
    order = get_object_or_404(Order, tracking_code=tracking_code)
    
    # Obtener historial de seguimiento
    tracking_events = OrderTracking.objects.filter(order=order).order_by('-created_at')
    
    context = {
        'order': order,
        'tracking_events': tracking_events,
        'status_choices': Order.STATUS_CHOICES,
    }
    
    return render(request, 'orders/tracking.html', context)


@csrf_exempt
@require_http_methods(["POST"])
def update_order_status(request, order_id):
    """
    API para actualizar el estado de un pedido.
    Solo para uso interno del sistema.
    """
    try:
        data = json.loads(request.body)
        new_status = data.get('status')
        notes = data.get('notes', '')
        
        if not new_status:
            return JsonResponse({'error': 'Status is required'}, status=400)
        
        order = get_object_or_404(Order, id=order_id)
        
        # Crear evento de seguimiento
        tracking_event = OrderTracking.objects.create(
            order=order,
            status=new_status,
            notes=notes,
            created_by=request.user if request.user.is_authenticated else None
        )
        
        # Actualizar estado del pedido
        order.status = new_status
        order.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Estado actualizado correctamente',
            'tracking_event': {
                'id': tracking_event.id,
                'status': tracking_event.status,
                'status_display': tracking_event.get_status_display(),
                'notes': tracking_event.notes,
                'created_at': tracking_event.created_at.isoformat(),
            }
        })
        
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def tracking_api(request, tracking_code):
    """
    API para obtener información de seguimiento de un pedido.
    """
    order = get_object_or_404(Order, tracking_code=tracking_code)
    
    tracking_events = OrderTracking.objects.filter(order=order).order_by('-created_at')
    
    events_data = []
    for event in tracking_events:
        events_data.append({
            'status': event.status,
            'status_display': event.get_status_display(),
            'notes': event.notes,
            'created_at': event.created_at.isoformat(),
            'created_by': event.created_by.username if event.created_by else None,
        })
    
    return JsonResponse({
        'order': {
            'order_number': order.order_number,
            'customer_name': order.customer.name,
            'status': order.status,
            'status_display': order.get_status_display(),
            'total_amount': float(order.total_amount),
            'created_at': order.created_at.isoformat(),
            'updated_at': order.updated_at.isoformat(),
        },
        'tracking_events': events_data,
    })
