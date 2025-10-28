from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods
from .models import Product, ProductVariant

def home(request):
    return render(request, "home.html")

def product_list(request):
    if hasattr(Product, "is_active"):
        qs = Product.objects.filter(is_active=True).order_by("-id")
    else:
        qs = Product.objects.all().order_by("-id")
    return render(request, "products/list.html", {"products": qs})

def product_detail(request, pk):
    obj = get_object_or_404(Product, pk=pk)
    return render(request, "products/detail.html", {"product": obj})


@require_http_methods(["POST"])
@csrf_protect
def add_to_cart(request):
    """
    Vista para agregar productos al carrito.
    """
    try:
        variant_id = int(request.POST.get('variant_id'))
        quantity = int(request.POST.get('quantity', 1))
        
        # Verificar que la variante existe
        variant = ProductVariant.objects.get(id=variant_id)
        
        # Inicializar carrito si no existe
        if 'cart' not in request.session:
            request.session['cart'] = []
        
        cart = request.session['cart']
        
        # Buscar si ya existe el item en el carrito
        item_found = False
        for item in cart:
            if item['variant_id'] == variant_id:
                item['quantity'] += quantity
                item_found = True
                break
        
        # Si no existe, agregarlo
        if not item_found:
            cart.append({
                'variant_id': variant_id,
                'quantity': quantity
            })
        
        # Guardar carrito en sesión
        request.session['cart'] = cart
        request.session.save()
        
        return JsonResponse({
            'success': True,
            'message': f'Producto agregado al carrito',
            'cart_count': sum(item['quantity'] for item in cart)
        })
        
    except (ValueError, ProductVariant.DoesNotExist) as e:
        return JsonResponse({
            'success': False,
            'message': 'Error al agregar producto al carrito'
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': 'Error interno del servidor'
        }, status=500)
