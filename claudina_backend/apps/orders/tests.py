from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status
from decimal import Decimal
from .models import Customer, Order, OrderItem
from apps.products.models import Category, Size, Color, Product, ProductVariant

User = get_user_model()


class OrderModelTest(TestCase):
    """Tests para los modelos de pedidos."""
    
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123'
        )
        self.customer = Customer.objects.create(
            name='Juan Pérez',
            phone='1234567890',
            email='juan@example.com'
        )
        self.category = Category.objects.create(name='Remeras')
        self.size = Size.objects.create(name='L')
        self.color = Color.objects.create(name='Azul')
        self.product = Product.objects.create(
            name='Remera Básica',
            category=self.category,
            price_unit=1500.00
        )
        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            color=self.color,
            stock=50
        )
        self.order = Order.objects.create(
            customer=self.customer,
            created_by=self.user
        )
        self.order_item = OrderItem.objects.create(
            order=self.order,
            variant=self.variant,
            quantity=5,
            unit_price=1500.00
        )
    
    def test_customer_creation(self):
        """Test crear un cliente."""
        self.assertEqual(self.customer.name, 'Juan Pérez')
        self.assertEqual(self.customer.phone, '1234567890')
        self.assertTrue(self.customer.is_active)
    
    def test_order_creation(self):
        """Test crear un pedido."""
        self.assertIsNotNone(self.order.order_number)
        self.assertEqual(self.order.status, Order.Status.PENDING)
        self.assertEqual(self.order.customer, self.customer)
        self.assertEqual(self.order.created_by, self.user)
    
    def test_order_total_amount(self):
        """Test cálculo del total del pedido."""
        # Agregar otro item
        OrderItem.objects.create(
            order=self.order,
            variant=self.variant,
            quantity=3,
            unit_price=1500.00
        )
        
        expected_total = Decimal('12000.00')  # 8 items * 1500
        self.assertEqual(self.order.total_amount, expected_total)
    
    def test_order_total_items(self):
        """Test cálculo del total de items."""
        self.assertEqual(self.order.total_items, 5)
    
    def test_order_confirmation(self):
        """Test confirmación de pedido."""
        initial_stock = self.variant.stock
        self.assertTrue(self.order.confirm_order())
        
        # Verificar que el stock se descuento
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, initial_stock - 5)
        
        # Verificar que el estado cambió
        self.assertEqual(self.order.status, Order.Status.CONFIRMED)
    
    def test_order_confirmation_insufficient_stock(self):
        """Test confirmación con stock insuficiente."""
        # Intentar pedir más stock del disponible
        self.order_item.quantity = 100
        self.order_item.save()
        
        with self.assertRaises(ValueError):
            self.order.confirm_order()
    
    def test_order_cancellation(self):
        """Test cancelación de pedido."""
        self.assertTrue(self.order.can_cancel())
        self.order.status = Order.Status.CONFIRMED
        self.order.save()
        self.assertTrue(self.order.can_cancel())
        
        self.order.status = Order.Status.DELIVERED
        self.order.save()
        self.assertFalse(self.order.can_cancel())
    
    def test_order_item_total_price(self):
        """Test cálculo del precio total del item."""
        expected_total = Decimal('7500.00')  # 5 * 1500
        self.assertEqual(self.order_item.total_price, expected_total)


class OrderAPITest(APITestCase):
    """Tests para la API de pedidos."""
    
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            password='testpass123'
        )
        self.customer = Customer.objects.create(
            name='María García',
            phone='9876543210',
            email='maria@example.com'
        )
        self.category = Category.objects.create(name='Pantalones')
        self.size = Size.objects.create(name='M')
        self.color = Color.objects.create(name='Negro')
        self.product = Product.objects.create(
            name='Pantalón Básico',
            category=self.category,
            price_unit=2500.00
        )
        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            color=self.color,
            stock=30
        )
        self.client.force_authenticate(user=self.user)
    
    def test_list_customers(self):
        """Test listar clientes."""
        url = '/api/customers/'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'María García')
    
    def test_create_customer(self):
        """Test crear un cliente."""
        url = '/api/customers/'
        data = {
            'name': 'Carlos López',
            'phone': '5555555555',
            'email': 'carlos@example.com',
            'address': 'Calle 123, Ciudad'
        }
        
        response = self.client.post(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Customer.objects.count(), 2)
        
        customer = Customer.objects.get(name='Carlos López')
        self.assertEqual(customer.phone, '5555555555')
    
    def test_list_orders(self):
        """Test listar pedidos."""
        Order.objects.create(
            customer=self.customer,
            created_by=self.user
        )
        
        url = '/api/orders/'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
    
    def test_create_order(self):
        """Test crear un pedido."""
        url = '/api/orders/'
        data = {
            'customer_id': self.customer.id,
            'status': Order.Status.PENDING,
            'notes': 'Pedido de prueba',
            'items': [
                {
                    'variant_id': self.variant.id,
                    'quantity': 3,
                    'notes': 'Item de prueba'
                }
            ]
        }
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Order.objects.count(), 1)
        
        order = Order.objects.first()
        self.assertEqual(order.customer, self.customer)
        self.assertEqual(order.items.count(), 1) 