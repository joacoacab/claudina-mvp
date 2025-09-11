from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.products.models import Category, Size, Color, Product, ProductVariant
from apps.orders.models import Customer, Order, OrderItem
from decimal import Decimal

User = get_user_model()


class Command(BaseCommand):
    help = 'Carga datos de ejemplo para el sistema de ropa mayorista'

    def handle(self, *args, **options):
        self.stdout.write('Cargando datos de ejemplo...')
        
        # Crear usuarios
        self.create_users()
        
        # Crear categorías
        self.create_categories()
        
        # Crear talles
        self.create_sizes()
        
        # Crear colores
        self.create_colors()
        
        # Crear productos
        self.create_products()
        
        # Crear clientes
        self.create_customers()
        
        # Crear pedidos de ejemplo
        self.create_sample_orders()
        
        self.stdout.write(
            self.style.SUCCESS('¡Datos de ejemplo cargados exitosamente!')
        )

    def create_users(self):
        """Crear usuarios de ejemplo."""
        if not User.objects.filter(username='admin').exists():
            admin_user = User.objects.create_superuser(
                username='admin',
                email='admin@claudina.com',
                password='admin123',
                first_name='Administrador',
                last_name='Sistema',
                role=User.Role.ADMIN
            )
            self.stdout.write(f'Usuario admin creado: {admin_user}')
        
        if not User.objects.filter(username='operador').exists():
            operator_user = User.objects.create_user(
                username='operador',
                email='operador@claudina.com',
                password='operador123',
                first_name='Operador',
                last_name='Sistema',
                role=User.Role.OPERATOR
            )
            self.stdout.write(f'Usuario operador creado: {operator_user}')

    def create_categories(self):
        """Crear categorías de productos."""
        categories_data = [
            {'name': 'Remeras', 'description': 'Remeras de algodón y poliéster'},
            {'name': 'Pantalones', 'description': 'Pantalones de diferentes estilos'},
            {'name': 'Buzos', 'description': 'Buzos con capucha y sin capucha'},
            {'name': 'Camperas', 'description': 'Camperas de diferentes materiales'},
            {'name': 'Shorts', 'description': 'Shorts deportivos y casuales'},
        ]
        
        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults=cat_data
            )
            if created:
                self.stdout.write(f'Categoría creada: {category}')

    def create_sizes(self):
        """Crear talles de ropa."""
        sizes_data = [
            {'name': 'XS', 'order': 1},
            {'name': 'S', 'order': 2},
            {'name': 'M', 'order': 3},
            {'name': 'L', 'order': 4},
            {'name': 'XL', 'order': 5},
            {'name': 'XXL', 'order': 6},
            {'name': '3XL', 'order': 7},
            {'name': '4XL', 'order': 8},
        ]
        
        for size_data in sizes_data:
            size, created = Size.objects.get_or_create(
                name=size_data['name'],
                defaults=size_data
            )
            if created:
                self.stdout.write(f'Talle creado: {size}')

    def create_colors(self):
        """Crear colores de productos."""
        colors_data = [
            {'name': 'Negro', 'hex_code': '#000000'},
            {'name': 'Blanco', 'hex_code': '#FFFFFF'},
            {'name': 'Azul', 'hex_code': '#0000FF'},
            {'name': 'Rojo', 'hex_code': '#FF0000'},
            {'name': 'Verde', 'hex_code': '#008000'},
            {'name': 'Amarillo', 'hex_code': '#FFFF00'},
            {'name': 'Gris', 'hex_code': '#808080'},
            {'name': 'Marron', 'hex_code': '#A52A2A'},
        ]
        
        for color_data in colors_data:
            color, created = Color.objects.get_or_create(
                name=color_data['name'],
                defaults=color_data
            )
            if created:
                self.stdout.write(f'Color creado: {color}')

    def create_products(self):
        """Crear productos de ejemplo."""
        products_data = [
            {
                'name': 'Remera Básica de Algodón',
                'category_name': 'Remeras',
                'price_unit': 1500.00,
                'price_pack': 12000.00,
                'pack_quantity': 10,
                'description': 'Remera 100% algodón, cómoda y transpirable'
            },
            {
                'name': 'Pantalón Jean Clásico',
                'category_name': 'Pantalones',
                'price_unit': 3500.00,
                'price_pack': 28000.00,
                'pack_quantity': 8,
                'description': 'Pantalón jean de alta calidad, perfecto para uso diario'
            },
            {
                'name': 'Buzo con Capucha',
                'category_name': 'Buzos',
                'price_unit': 2500.00,
                'price_pack': 20000.00,
                'pack_quantity': 8,
                'description': 'Buzo con capucha, ideal para días fríos'
            },
            {
                'name': 'Campera Deportiva',
                'category_name': 'Camperas',
                'price_unit': 4500.00,
                'price_pack': 36000.00,
                'pack_quantity': 8,
                'description': 'Campera deportiva, resistente y cómoda'
            },
        ]
        
        for prod_data in products_data:
            category = Category.objects.get(name=prod_data['category_name'])
            product, created = Product.objects.get_or_create(
                name=prod_data['name'],
                defaults={
                    'category': category,
                    'price_unit': prod_data['price_unit'],
                    'price_pack': prod_data['price_pack'],
                    'pack_quantity': prod_data['pack_quantity'],
                    'description': prod_data['description']
                }
            )
            
            if created:
                self.stdout.write(f'Producto creado: {product}')
                
                # Crear variantes para cada producto
                sizes = Size.objects.all()[:4]  # Primeros 4 talles
                colors = Color.objects.all()[:4]  # Primeros 4 colores
                
                for size in sizes:
                    for color in colors:
                        variant, created = ProductVariant.objects.get_or_create(
                            product=product,
                            size=size,
                            color=color,
                            defaults={'stock': 50}
                        )
                        if created:
                            self.stdout.write(f'  Variante creada: {variant}')

    def create_customers(self):
        """Crear clientes de ejemplo."""
        customers_data = [
            {
                'name': 'María González',
                'phone': '11-1234-5678',
                'email': 'maria@example.com',
                'address': 'Av. Corrientes 1234, CABA'
            },
            {
                'name': 'Carlos Rodríguez',
                'phone': '11-9876-5432',
                'email': 'carlos@example.com',
                'address': 'Calle Florida 567, CABA'
            },
            {
                'name': 'Ana Martínez',
                'phone': '11-5555-1234',
                'email': 'ana@example.com',
                'address': 'Belgrano 890, CABA'
            },
            {
                'name': 'Luis Pérez',
                'phone': '11-4444-5678',
                'email': 'luis@example.com',
                'address': 'Palermo 456, CABA'
            },
        ]
        
        for cust_data in customers_data:
            customer, created = Customer.objects.get_or_create(
                phone=cust_data['phone'],
                defaults=cust_data
            )
            if created:
                self.stdout.write(f'Cliente creado: {customer}')

    def create_sample_orders(self):
        """Crear pedidos de ejemplo."""
        admin_user = User.objects.get(username='admin')
        customers = Customer.objects.all()
        products = Product.objects.all()
        
        if not customers.exists() or not products.exists():
            return
        
        # Crear algunos pedidos de ejemplo
        sample_orders = [
            {
                'customer': customers[0],
                'status': Order.Status.CONFIRMED,
                'notes': 'Pedido urgente para entrega mañana',
                'items': [
                    {'product': products[0], 'quantity': 5, 'size': 'L', 'color': 'Negro'},
                    {'product': products[1], 'quantity': 3, 'size': 'M', 'color': 'Azul'},
                ]
            },
            {
                'customer': customers[1],
                'status': Order.Status.PENDING,
                'notes': 'Pedido para evento corporativo',
                'items': [
                    {'product': products[2], 'quantity': 10, 'size': 'XL', 'color': 'Gris'},
                ]
            },
            {
                'customer': customers[2],
                'status': Order.Status.IN_PREPARATION,
                'notes': 'Pedido para tienda minorista',
                'items': [
                    {'product': products[3], 'quantity': 8, 'size': 'L', 'color': 'Negro'},
                    {'product': products[0], 'quantity': 12, 'size': 'M', 'color': 'Blanco'},
                ]
            },
        ]
        
        for order_data in sample_orders:
            order = Order.objects.create(
                customer=order_data['customer'],
                created_by=admin_user,
                status=order_data['status'],
                notes=order_data['notes']
            )
            
            self.stdout.write(f'Pedido creado: {order}')
            
            # Crear items del pedido
            for item_data in order_data['items']:
                product = item_data['product']
                size = Size.objects.get(name=item_data['size'])
                color = Color.objects.get(name=item_data['color'])
                
                try:
                    variant = ProductVariant.objects.get(
                        product=product,
                        size=size,
                        color=color
                    )
                    
                    OrderItem.objects.create(
                        order=order,
                        variant=variant,
                        quantity=item_data['quantity'],
                        unit_price=product.price_unit
                    )
                    
                    self.stdout.write(f'  Item creado: {variant} x{item_data["quantity"]}')
                    
                except ProductVariant.DoesNotExist:
                    self.stdout.write(
                        self.style.WARNING(f'  Variante no encontrada: {product} - {size} - {color}')
                    ) 