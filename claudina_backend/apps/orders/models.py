from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator
from django.contrib.auth import get_user_model
from django.db.models import Sum, F
from products.models import Product, ProductVariant
import uuid
from datetime import datetime

User = get_user_model()


class Customer(models.Model):
    """Cliente del sistema."""
    name = models.CharField(
        max_length=200,
        verbose_name=_('Nombre')
    )
    phone = models.CharField(
        max_length=20,
        verbose_name=_('Teléfono')
    )
    email = models.EmailField(
        blank=True,
        verbose_name=_('Email')
    )
    address = models.TextField(
        blank=True,
        verbose_name=_('Dirección')
    )
    notes = models.TextField(
        blank=True,
        verbose_name=_('Notas')
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_('Activo')
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_('Fecha de creación')
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_('Fecha de actualización')
    )

    class Meta:
        verbose_name = _('Cliente')
        verbose_name_plural = _('Clientes')
        ordering = ['name']

    def __str__(self):
        return f"{self.name} - {self.phone}"


class Order(models.Model):
    """Pedido de productos."""
    class Status(models.TextChoices):
        PENDING = 'pending', _('Pendiente')
        CONFIRMED = 'confirmed', _('Confirmado')
        IN_PREPARATION = 'in_preparation', _('En preparación')
        READY = 'ready', _('Listo')
        DELIVERED = 'delivered', _('Entregado')
        CANCELLED = 'cancelled', _('Cancelado')

    order_number = models.CharField(
        max_length=50,
        unique=True,
        verbose_name=_('Número de pedido')
    )
    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE,
        related_name='orders',
        verbose_name=_('Cliente')
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        verbose_name=_('Estado')
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='orders_created',
        verbose_name=_('Creado por')
    )
    notes = models.TextField(
        blank=True,
        verbose_name=_('Notas')
    )
    delivery_date = models.DateField(
        blank=True,
        null=True,
        verbose_name=_('Fecha de entrega')
    )
    delivery_address = models.TextField(
        blank=True,
        verbose_name=_('Dirección de entrega')
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_('Fecha de creación')
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_('Fecha de actualización')
    )

    class Meta:
        verbose_name = _('Pedido')
        verbose_name_plural = _('Pedidos')
        ordering = ['-created_at']

    def __str__(self):
        return f"Pedido {self.order_number} - {self.customer.name}"

    def save(self, *args, **kwargs):
        if not self.order_number:
            # Generar número de pedido único
            date_str = datetime.now().strftime('%Y%m%d')
            random_suffix = str(uuid.uuid4())[:8]
            self.order_number = f"PED-{date_str}-{random_suffix}"
        super().save(*args, **kwargs)

    @property
    def total_amount(self):
        """Calcula el total del pedido."""
        return self.items.aggregate(
            total=Sum(F('quantity') * F('unit_price'))
        )['total'] or 0

    @property
    def total_items(self):
        """Calcula el total de items en el pedido."""
        return self.items.aggregate(
            total=Sum('quantity')
        )['total'] or 0

    def can_cancel(self):
        """Verifica si el pedido puede ser cancelado."""
        return self.status in [self.Status.PENDING, self.Status.CONFIRMED]

    def confirm_order(self):
        """Confirma el pedido y descuenta stock."""
        if self.status == self.Status.PENDING:
            # Verificar stock disponible
            for item in self.items.all():
                if item.variant.stock < item.quantity:
                    raise ValueError(f"Stock insuficiente para {item.variant}")
            
            # Descontar stock
            for item in self.items.all():
                item.variant.decrease_stock(item.quantity)
            
            self.status = self.Status.CONFIRMED
            self.save()
            return True
        return False


class OrderItem(models.Model):
    """Item individual de un pedido."""
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name=_('Pedido')
    )
    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        verbose_name=_('Variante de producto')
    )
    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        verbose_name=_('Cantidad')
    )
    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name=_('Precio unitario')
    )
    notes = models.CharField(
        max_length=200,
        blank=True,
        verbose_name=_('Notas')
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_('Fecha de creación')
    )

    class Meta:
        verbose_name = _('Item de pedido')
        verbose_name_plural = _('Items de pedido')
        ordering = ['order', 'variant']

    def __str__(self):
        return f"{self.order.order_number} - {self.variant} x{self.quantity}"

    @property
    def total_price(self):
        """Calcula el precio total del item."""
        return self.quantity * self.unit_price

    def save(self, *args, **kwargs):
        if not self.unit_price:
            self.unit_price = self.variant.product.price_unit
        super().save(*args, **kwargs) 