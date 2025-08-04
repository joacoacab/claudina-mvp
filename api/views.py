from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from users.models import User
from users.serializers import UserSerializer, UserCreateSerializer, UserUpdateSerializer
from products.models import Category, Size, Color, Product, ProductVariant
from products.serializers import (
    CategorySerializer, SizeSerializer, ColorSerializer,
    ProductSerializer, ProductDetailSerializer, ProductVariantSerializer
)
from orders.models import Customer, Order
from orders.serializers import (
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