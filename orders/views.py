from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from django.contrib.auth.decorators import login_required
from .models import Order
from .utils import generate_order_pdf_response


@login_required
def download_order_pdf(request, order_id):
    """
    Vista para descargar PDF de un pedido.
    """
    order = get_object_or_404(Order, id=order_id)
    response = generate_order_pdf_response(order_id)
    
    if response is None:
        return HttpResponse("Error: No se pudo generar el PDF", status=404)
    
    return response


@login_required
def view_order_pdf(request, order_id):
    """
    Vista para ver PDF de un pedido en el navegador.
    """
    order = get_object_or_404(Order, id=order_id)
    response = generate_order_pdf_response(order_id)
    
    if response is None:
        return HttpResponse("Error: No se pudo generar el PDF", status=404)
    
    # Cambiar para mostrar en el navegador en lugar de descargar
    response['Content-Disposition'] = f'inline; filename="pedido_{order_id}.pdf"'
    return response 