from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.views.decorators.csrf import csrf_exempt
from rest_framework.authentication import SessionAuthentication
from apps.users.models import User
from apps.users.serializers import UserSerializer, UserCreateSerializer, UserUpdateSerializer
from apps.products.models import Category, Size, Color, Product, ProductVariant
from apps.products.serializers import (
    CategorySerializer, SizeSerializer, ColorSerializer,
    ProductSerializer, ProductDetailSerializer, ProductVariantSerializer
)
from apps.orders.models import Customer, Order
from apps.orders.serializers import (
    CustomerSerializer, OrderSerializer, OrderDetailSerializer,
    OrderCreateSerializer, OrderUpdateSerializer
)


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet para usuarios."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['role', 'is_active']
    search_fields = ['username', 'first_name', 'last_name', 'email']
    ordering_fields = ['username', 'created_at']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return UserUpdateSerializer
        return UserSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    """ViewSet para categorías."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_active']
    search_fields = ['name', 'description']
    ordering = ['name']


class SizeViewSet(viewsets.ModelViewSet):
    """ViewSet para talles."""
    queryset = Size.objects.all()
    serializer_class = SizeSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_active']
    search_fields = ['name']
    ordering = ['order', 'name']


class ColorViewSet(viewsets.ModelViewSet):
    """ViewSet para colores."""
    queryset = Color.objects.all()
    serializer_class = ColorSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['is_active']
    search_fields = ['name']
    ordering = ['name']


class ProductViewSet(viewsets.ModelViewSet):
    """ViewSet para productos."""
    queryset = Product.objects.select_related('category').prefetch_related('variants')
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'price_unit', 'created_at']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductDetailSerializer
        return ProductSerializer


class ProductVariantViewSet(viewsets.ModelViewSet):
    """ViewSet para variantes de producto."""
    queryset = ProductVariant.objects.select_related('product', 'size', 'color')
    serializer_class = ProductVariantSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['product', 'size', 'color']
    search_fields = ['product__name', 'size__name', 'color__name']
    ordering = ['product', 'size', 'color']


class CustomerViewSet(viewsets.ModelViewSet):
    """ViewSet para clientes."""
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active']
    search_fields = ['name', 'phone', 'email']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']


class OrderViewSet(viewsets.ModelViewSet):
    """ViewSet para pedidos."""
    queryset = Order.objects.select_related('customer', 'created_by').prefetch_related('items')
    serializer_class = OrderSerializer
    authentication_classes = [SessionAuthentication]
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'customer', 'created_by']
    search_fields = ['order_number', 'customer__name', 'customer__phone']
    ordering_fields = ['order_number', 'created_at', 'total_amount']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'create':
            return OrderCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return OrderUpdateSerializer
        elif self.action == 'retrieve':
            return OrderDetailSerializer
        return OrderSerializer

    def perform_create(self, serializer):
        """Asignar el usuario que crea el pedido."""
        serializer.save(created_by=self.request.user)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def current_user(request):
    """Obtener información del usuario actual."""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


from django.views.decorators.csrf import ensure_csrf_cookie
from django.utils.decorators import method_decorator
from django.views import View
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
import json

@csrf_exempt
@require_http_methods(["POST"])
def login_view(request):
    """Endpoint personalizado para login con sesión."""
    from django.contrib.auth import authenticate, login
    
    try:
        data = json.loads(request.body)
        username = data.get('username')
        password = data.get('password')
    except json.JSONDecodeError:
        return JsonResponse(
            {'error': 'Datos JSON inválidos'}, 
            status=400
        )
    
    if not username or not password:
        return JsonResponse(
            {'error': 'Usuario y contraseña son requeridos'}, 
            status=400
        )
    
    user = authenticate(username=username, password=password)
    
    if user is not None:
        # Hacer login del usuario (esto establece la sesión)
        login(request, user)
        serializer = UserSerializer(user)
        return JsonResponse({
            'user': serializer.data,
            'access': 'session',  # Indicador de que usamos sesión
        })
    else:
        return JsonResponse(
            {'error': 'Credenciales inválidas'}, 
            status=401
        )


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def csrf_token(request):
    """Obtener token CSRF."""
    from django.middleware.csrf import get_token
    return Response({'csrfToken': get_token(request)})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def test_auth(request):
    """Endpoint de prueba para verificar autenticación."""
    return Response({
        'message': 'Autenticación exitosa',
        'user': request.user.username,
        'is_authenticated': request.user.is_authenticated,
    })

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def test_create_order(request):
    """Endpoint de prueba para crear órdenes."""
    try:
        from orders.models import Order, Customer
        from orders.serializers import OrderCreateSerializer
        
        # Verificar que el usuario esté autenticado
        if not request.user.is_authenticated:
            return Response({'error': 'Usuario no autenticado'}, status=401)
        
        # Verificar que hay al menos un cliente
        customer = Customer.objects.first()
        if not customer:
            return Response({'error': 'No hay clientes en la base de datos'}, status=400)
        
        # Crear un pedido simple
        order_data = {
            'customer_id': customer.id,
            'status': 'pending',
            'notes': 'Pedido de prueba',
            'items': []
        }
        
        serializer = OrderCreateSerializer(data=order_data)
        if serializer.is_valid():
            order = serializer.save(created_by=request.user)
            return Response({
                'message': 'Pedido creado exitosamente',
                'order_id': order.id,
                'order_number': order.order_number
            })
        else:
            return Response({
                'error': 'Datos inválidos',
                'errors': serializer.errors
            }, status=400)
            
    except Exception as e:
        return Response({
            'error': 'Error interno',
            'detail': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def test_simple_post(request):
    """Endpoint de prueba simple para POST."""
    from django.http import JsonResponse
    return JsonResponse({
        'message': 'POST funcionando',
        'user': request.user.username if request.user.is_authenticated else 'No autenticado',
        'method': request.method
    })

@csrf_exempt
@require_http_methods(["POST"])
def create_order_simple(request):
    """Endpoint simple para crear órdenes sin DRF."""
    from django.http import JsonResponse
    import json
    
    try:
        if not request.user.is_authenticated:
            return JsonResponse({'error': 'Usuario no autenticado'}, status=401)
        
        data = json.loads(request.body)
        from orders.models import Order, Customer, OrderItem
        
        # Verificar que hay al menos un cliente
        customer = Customer.objects.first()
        if not customer:
            return JsonResponse({'error': 'No hay clientes en la base de datos'}, status=400)
        
        # Crear un pedido simple
        order = Order.objects.create(
            customer=customer,
            status='pending',
            notes=data.get('notes', 'Pedido creado desde endpoint simple'),
            created_by=request.user
        )
        
        return JsonResponse({
            'message': 'Pedido creado exitosamente',
            'order_id': order.id,
            'order_number': order.order_number
        })
        
    except Exception as e:
        return JsonResponse({
            'error': 'Error interno',
            'detail': str(e)
        }, status=500)

@csrf_exempt
@require_http_methods(["GET", "POST"])
def debug_endpoint(request):
    """Endpoint de debug para ver qué está pasando."""
    from django.http import JsonResponse
    import json
    
    debug_info = {
        'method': request.method,
        'user_authenticated': request.user.is_authenticated,
        'user_username': request.user.username if request.user.is_authenticated else 'No autenticado',
        'content_type': request.content_type,
        'headers': dict(request.headers),
        'cookies': dict(request.COOKIES),
        'session_id': request.session.session_key,
        'session_data': dict(request.session) if request.session else {},
    }
    
    if request.method == 'POST':
        try:
            debug_info['body'] = json.loads(request.body)
        except:
            debug_info['body'] = str(request.body)
    
    return JsonResponse(debug_info) 