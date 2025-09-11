from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator
from django.contrib.auth import get_user_model
from django.db.models import Sum, F
from apps.products.models import Product, ProductVariant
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
        null=True,
        verbose_name=_('Email')
    )
    address = models.TextField(
        blank=True,
        null=True,
        verbose_name=_('Dirección')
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
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.phone})"


class Order(models.Model):
    """Pedido del sistema."""
    
    STATUS_CHOICES = [
        ('pending', _('Pendiente')),
        ('paid', _('Pagado')),
        ('confirmed', _('Confirmado')),
        ('preparing', _('Preparando')),
        ('ready', _('Listo para retirar')),
        ('shipped', _('Enviado')),
        ('delivered', _('Entregado')),
        ('cancelled', _('Cancelado')),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('mercadopago', _('Mercado Pago')),
        ('transfer', _('Transferencia bancaria')),
        ('cash', _('Efectivo contra entrega')),
    ]

    order_number = models.CharField(
        max_length=20,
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
        choices=STATUS_CHOICES,
        default='pending',
        verbose_name=_('Estado')
    )
    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD_CHOICES,
        default='transfer',
        verbose_name=_('Método de pago')
    )
    payment_status = models.CharField(
        max_length=20,
        choices=[
            ('pending', _('Pendiente')),
            ('paid', _('Pagado')),
            ('failed', _('Fallido')),
        ],
        default='pending',
        verbose_name=_('Estado del pago')
    )
    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        null=True,
        blank=True,
        verbose_name=_('Monto total')
    )
    notes = models.TextField(
        blank=True,
        null=True,
        verbose_name=_('Notas')
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_('Fecha de creación')
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_('Fecha de actualización')
    )
    tracking_code = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        verbose_name=_('Código de seguimiento')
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
            today = datetime.now().strftime('%Y%m%d')
            last_order = Order.objects.filter(
                order_number__startswith=today
            ).order_by('-order_number').first()
            
            if last_order:
                last_number = int(last_order.order_number[-4:])
                new_number = last_number + 1
            else:
                new_number = 1
            
            self.order_number = f"{today}-{new_number:04d}"
        
        super().save(*args, **kwargs)

    def calculate_total(self):
        """Calcular el total del pedido basado en los items."""
        total = sum(item.quantity * item.unit_price for item in self.items.all())
        self.total_amount = total
        return total

    @property
    def tracking_url(self):
        """URL pública para seguimiento del pedido."""
        from django.urls import reverse
        return reverse('order_tracking', kwargs={'tracking_code': str(self.tracking_code)})


class OrderItem(models.Model):
    """Item de un pedido."""
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name=_('Pedido')
    )
    product_variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        verbose_name=_('Variante del producto')
    )
    quantity = models.PositiveIntegerField(
        validators=[MinValueValidator(1)],
        verbose_name=_('Cantidad')
    )
    unit_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name=_('Precio unitario')
    )
    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name=_('Precio total')
    )

    class Meta:
        verbose_name = _('Item del pedido')
        verbose_name_plural = _('Items del pedido')
        unique_together = ['order', 'product_variant']

    def __str__(self):
        return f"{self.product_variant} x {self.quantity}"

    def save(self, *args, **kwargs):
        self.total_price = self.quantity * self.unit_price
        super().save(*args, **kwargs)


class OrderTracking(models.Model):
    """Seguimiento de cambios de estado de pedidos."""
    
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='tracking_events',
        verbose_name=_('Pedido')
    )
    status = models.CharField(
        max_length=20,
        choices=Order.STATUS_CHOICES,
        verbose_name=_('Estado')
    )
    notes = models.TextField(
        blank=True,
        null=True,
        verbose_name=_('Notas')
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_('Fecha de creación')
    )
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name=_('Creado por')
    )

    class Meta:
        verbose_name = _('Seguimiento de pedido')
        verbose_name_plural = _('Seguimientos de pedidos')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.order.order_number} - {self.get_status_display()}"

    def save(self, *args, **kwargs):
        # Crear notificación automática cuando cambie el estado
        super().save(*args, **kwargs)
        
        # Enviar notificaciones
        self.send_notifications()

    def send_notifications(self):
        """Envía notificaciones por email y WhatsApp."""
        from .tasks import send_order_notification
        
        # Enviar notificación asíncrona
        send_order_notification.delay(
            self.order.id,
            self.status,
            self.notes or ''
        )