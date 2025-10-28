from django.shortcuts import render, redirect
from django.contrib import messages
from django.core.mail import send_mail
from django.conf import settings
from django.utils.translation import gettext as _
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods
from django.http import JsonResponse
from django.db import transaction
from .models import Order, OrderItem, Customer
from apps.products.models import ProductVariant
import logging

logger = logging.getLogger(__name__)


@require_http_methods(["GET", "POST"])
@csrf_protect
def checkout_view(request):
    """
    Vista para el checkout del carrito.
    GET: Muestra el formulario de checkout
    POST: Procesa el pedido y crea la orden
    """
    if request.method == 'GET':
        # Obtener items del carrito desde la sesión
        cart_items = request.session.get('cart', [])
        
        if not cart_items:
            messages.warning(request, 'Tu carrito está vacío.')
            return redirect('/productos/')
        
        # Calcular total del carrito
        total = 0
        cart_data = []
        
        for item in cart_items:
            try:
                variant = ProductVariant.objects.get(id=item['variant_id'])
                item_total = variant.product.price_unit * item['quantity']
                total += item_total
                
                cart_data.append({
                    'variant': variant,
                    'quantity': item['quantity'],
                    'item_total': item_total
                })
            except ProductVariant.DoesNotExist:
                # Si el producto ya no existe, lo removemos del carrito
                continue
        
        if not cart_data:
            messages.warning(request, 'No hay productos válidos en tu carrito.')
            return redirect('/productos/')
        
        context = {
            'cart_items': cart_data,
            'total': total,
        }
        return render(request, 'orders/checkout.html', context)
    
    elif request.method == 'POST':
        # Procesar el formulario de checkout
        try:
            with transaction.atomic():
                # Obtener datos del formulario
                name = request.POST.get('name', '').strip()
                phone = request.POST.get('phone', '').strip()
                email = request.POST.get('email', '').strip()
                address = request.POST.get('address', '').strip()
                notes = request.POST.get('notes', '').strip()
                
                # Validaciones básicas
                if not name:
                    messages.error(request, 'El nombre es obligatorio.')
                    return render(request, 'orders/checkout.html')
                
                if not phone:
                    messages.error(request, 'El teléfono es obligatorio.')
                    return render(request, 'orders/checkout.html')
                
                # Obtener items del carrito
                cart_items = request.session.get('cart', [])
                if not cart_items:
                    messages.error(request, 'Tu carrito está vacío.')
                    return redirect('/productos/')
                
                # Crear o obtener cliente
                customer, created = Customer.objects.get_or_create(
                    phone=phone,
                    defaults={
                        'name': name,
                        'email': email if email else None,
                        'address': address if address else None,
                    }
                )
                
                # Si el cliente ya existe, actualizar datos si es necesario
                if not created:
                    if customer.name != name:
                        customer.name = name
                    if email and customer.email != email:
                        customer.email = email
                    if address and customer.address != address:
                        customer.address = address
                    customer.save()
                
                # Crear la orden
                order = Order.objects.create(
                    customer=customer,
                    notes=notes,
                    status='pending',
                    payment_method='transfer',  # Sin pago online
                    payment_status='pending'
                )
                
                # Crear items de la orden
                total_amount = 0
                for item in cart_items:
                    try:
                        variant = ProductVariant.objects.get(id=item['variant_id'])
                        quantity = item['quantity']
                        unit_price = variant.product.price_unit
                        item_total = quantity * unit_price
                        total_amount += item_total
                        
                        OrderItem.objects.create(
                            order=order,
                            product_variant=variant,
                            quantity=quantity,
                            unit_price=unit_price,
                            total_price=item_total
                        )
                    except ProductVariant.DoesNotExist:
                        # Si el producto ya no existe, continuar con los demás
                        continue
                
                # Actualizar total de la orden
                order.total_amount = total_amount
                order.save()
                
                # Vaciar carrito
                request.session['cart'] = []
                request.session.save()
                
                # Enviar email de confirmación (si está configurado)
                send_order_confirmation_email(order)
                
                # Redirigir a página de agradecimiento
                return redirect('orders:checkout_thanks', order_id=order.id)
                
        except Exception as e:
            logger.error(f"Error en checkout: {str(e)}")
            messages.error(request, 'Hubo un error al procesar tu pedido. Por favor, inténtalo de nuevo.')
            return render(request, 'orders/checkout.html')


def checkout_thanks_view(request, order_id):
    """
    Vista de agradecimiento después del checkout.
    """
    try:
        order = Order.objects.get(id=order_id)
        context = {
            'order': order,
        }
        return render(request, 'orders/thanks.html', context)
    except Order.DoesNotExist:
        messages.error(request, 'Pedido no encontrado.')
        return redirect('/productos/')


def send_order_confirmation_email(order):
    """
    Envía email de confirmación del pedido.
    Si no hay configuración de email, imprime en logs.
    """
    try:
        # Verificar si hay configuración de email
        if (hasattr(settings, 'EMAIL_HOST') and settings.EMAIL_HOST and 
            hasattr(settings, 'EMAIL_HOST_USER') and settings.EMAIL_HOST_USER):
            
            subject = f'Confirmación de pedido #{order.order_number}'
            message = f"""
Hola {order.customer.name},

Tu pedido ha sido recibido correctamente.

Detalles del pedido:
- Número: {order.order_number}
- Total: ${order.total_amount}
- Estado: {order.get_status_display()}

Items:
"""
            for item in order.items.all():
                message += f"- {item.product_variant} x {item.quantity} = ${item.total_price}\n"
            
            if order.notes:
                message += f"\nNotas: {order.notes}\n"
            
            message += f"\nGracias por tu compra!\n\nClaudina"
            
            send_mail(
                subject,
                message,
                settings.EMAIL_HOST_USER,
                [order.customer.email] if order.customer.email else [],
                fail_silently=False,
            )
            
            logger.info(f"Email enviado para pedido {order.order_number}")
        else:
            # Si no hay configuración de email, imprimir en logs
            logger.info(f"PEDIDO CREADO - {order.order_number}")
            logger.info(f"Cliente: {order.customer.name} ({order.customer.phone})")
            logger.info(f"Email: {order.customer.email}")
            logger.info(f"Dirección: {order.customer.address}")
            logger.info(f"Total: ${order.total_amount}")
            logger.info(f"Items:")
            for item in order.items.all():
                logger.info(f"  - {item.product_variant} x {item.quantity} = ${item.total_price}")
            if order.notes:
                logger.info(f"Notas: {order.notes}")
                
    except Exception as e:
        logger.error(f"Error enviando email para pedido {order.order_number}: {str(e)}")


def cart_view(request):
    """
    Vista para mostrar el carrito de compras.
    """
    cart_items = request.session.get('cart', [])
    
    if not cart_items:
        context = {
            'cart_items': [],
            'total': 0,
            'is_empty': True
        }
        return render(request, 'orders/cart.html', context)
    
    # Calcular total del carrito
    total = 0
    cart_data = []
    
    for item in cart_items:
        try:
            variant = ProductVariant.objects.get(id=item['variant_id'])
            item_total = variant.product.price_unit * item['quantity']
            total += item_total
            
            cart_data.append({
                'variant': variant,
                'quantity': item['quantity'],
                'item_total': item_total
            })
        except ProductVariant.DoesNotExist:
            # Si el producto ya no existe, lo removemos del carrito
            continue
    
    # Actualizar carrito si se removieron items
    if len(cart_data) != len(cart_items):
        request.session['cart'] = [
            {
                'variant_id': item['variant'].id,
                'quantity': item['quantity']
            }
            for item in cart_data
        ]
        request.session.save()
    
    context = {
        'cart_items': cart_data,
        'total': total,
        'is_empty': len(cart_data) == 0
    }
    return render(request, 'orders/cart.html', context)


def remove_from_cart_view(request):
    """
    Vista para remover un item del carrito.
    """
    if request.method == 'POST':
        variant_id = request.POST.get('variant_id')
        if variant_id:
            cart_items = request.session.get('cart', [])
            cart_items = [item for item in cart_items if item['variant_id'] != int(variant_id)]
            request.session['cart'] = cart_items
            request.session.save()
    
    return redirect('orders:cart')


def update_cart_quantity_view(request):
    """
    Vista para actualizar la cantidad de un item en el carrito.
    """
    if request.method == 'POST':
        variant_id = request.POST.get('variant_id')
        quantity = int(request.POST.get('quantity', 1))
        
        if variant_id and quantity > 0:
            cart_items = request.session.get('cart', [])
            for item in cart_items:
                if item['variant_id'] == int(variant_id):
                    item['quantity'] = quantity
                    break
            request.session['cart'] = cart_items
            request.session.save()
        elif variant_id and quantity <= 0:
            # Si la cantidad es 0 o menor, remover el item
            cart_items = request.session.get('cart', [])
            cart_items = [item for item in cart_items if item['variant_id'] != int(variant_id)]
            request.session['cart'] = cart_items
            request.session.save()
    
    return redirect('orders:cart')


def cart_badge_view(request):
    """
    Vista para obtener el badge del carrito (usado por HTMX).
    """
    cart_items = request.session.get('cart', [])
    total_items = sum(item.get('quantity', 0) for item in cart_items)
    return JsonResponse({'count': total_items})
