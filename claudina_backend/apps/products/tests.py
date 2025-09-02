from django.test import TestCase
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APITestCase
from rest_framework import status
from .models import Category, Size, Color, Product, ProductVariant


class ProductModelTest(TestCase):
    """Tests para los modelos de productos."""
    
    def setUp(self):
        self.category = Category.objects.create(
            name='Remeras',
            description='Remeras de algodón'
        )
        self.size = Size.objects.create(name='L', order=1)
        self.color = Color.objects.create(name='Azul', hex_code='#0000FF')
        self.product = Product.objects.create(
            name='Remera Básica',
            description='Remera de algodón 100%',
            category=self.category,
            price_unit=1500.00,
            price_pack=12000.00,
            pack_quantity=10
        )
        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            color=self.color,
            stock=50
        )
    
    def test_category_creation(self):
        """Test crear una categoría."""
        self.assertEqual(self.category.name, 'Remeras')
        self.assertEqual(self.category.slug, 'remeras')
        self.assertTrue(self.category.is_active)
    
    def test_product_creation(self):
        """Test crear un producto."""
        self.assertEqual(self.product.name, 'Remera Básica')
        self.assertEqual(self.product.slug, 'remera-basica')
        self.assertEqual(self.product.price_unit, 1500.00)
        self.assertEqual(self.product.price_pack, 12000.00)
    
    def test_product_total_stock(self):
        """Test el cálculo de stock total."""
        # Crear otra variante
        ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            color=Color.objects.create(name='Rojo'),
            stock=30
        )
        self.assertEqual(self.product.total_stock, 80)
    
    def test_product_has_stock(self):
        """Test verificar si tiene stock."""
        self.assertTrue(self.product.has_stock)
        
        # Vaciar stock
        self.variant.stock = 0
        self.variant.save()
        self.assertFalse(self.product.has_stock)
    
    def test_variant_stock_operations(self):
        """Test operaciones de stock en variantes."""
        # Disminuir stock
        self.assertTrue(self.variant.decrease_stock(10))
        self.assertEqual(self.variant.stock, 40)
        
        # Intentar disminuir más stock del disponible
        self.assertFalse(self.variant.decrease_stock(50))
        self.assertEqual(self.variant.stock, 40)
        
        # Aumentar stock
        self.variant.increase_stock(20)
        self.assertEqual(self.variant.stock, 60)
    
    def test_variant_str_representation(self):
        """Test representación string de variante."""
        expected = "Remera Básica - L - Azul"
        self.assertEqual(str(self.variant), expected)


class ProductAPITest(APITestCase):
    """Tests para la API de productos."""
    
    def setUp(self):
        self.category = Category.objects.create(name='Remeras')
        self.size = Size.objects.create(name='M', order=2)
        self.color = Color.objects.create(name='Negro', hex_code='#000000')
        self.product = Product.objects.create(
            name='Remera Negra',
            category=self.category,
            price_unit=1800.00
        )
        self.variant = ProductVariant.objects.create(
            product=self.product,
            size=self.size,
            color=self.color,
            stock=25
        )
    
    def test_list_products(self):
        """Test listar productos."""
        url = '/api/products/'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'Remera Negra')
    
    def test_retrieve_product(self):
        """Test obtener un producto específico."""
        url = f'/api/products/{self.product.id}/'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Remera Negra')
        self.assertEqual(response.data['total_stock'], 25)
    
    def test_list_categories(self):
        """Test listar categorías."""
        url = '/api/categories/'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'Remeras')
    
    def test_list_sizes(self):
        """Test listar talles."""
        url = '/api/sizes/'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'M')
    
    def test_list_colors(self):
        """Test listar colores."""
        url = '/api/colors/'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'Negro') 