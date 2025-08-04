from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator
from django.utils.text import slugify


class Category(models.Model):
    """Categoría de productos."""
    name = models.CharField(
        max_length=100,
        verbose_name=_('Nombre')
    )
    slug = models.SlugField(
        max_length=100,
        unique=True,
        verbose_name=_('Slug')
    )
    description = models.TextField(
        blank=True,
        verbose_name=_('Descripción')
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_('Activa')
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
        verbose_name = _('Categoría')
        verbose_name_plural = _('Categorías')
        ordering = ['name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Size(models.Model):
    """Talle de ropa."""
    name = models.CharField(
        max_length=20,
        verbose_name=_('Nombre')
    )
    order = models.PositiveIntegerField(
        default=0,
        verbose_name=_('Orden')
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_('Activo')
    )

    class Meta:
        verbose_name = _('Talle')
        verbose_name_plural = _('Talles')
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class Color(models.Model):
    """Color de producto."""
    name = models.CharField(
        max_length=50,
        verbose_name=_('Nombre')
    )
    hex_code = models.CharField(
        max_length=7,
        blank=True,
        verbose_name=_('Código hexadecimal')
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name=_('Activo')
    )

    class Meta:
        verbose_name = _('Color')
        verbose_name_plural = _('Colores')
        ordering = ['name']

    def __str__(self):
        return self.name


class Product(models.Model):
    """Producto de ropa."""
    name = models.CharField(
        max_length=200,
        verbose_name=_('Nombre')
    )
    slug = models.SlugField(
        max_length=200,
        unique=True,
        verbose_name=_('Slug')
    )
    description = models.TextField(
        blank=True,
        verbose_name=_('Descripción')
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='products',
        verbose_name=_('Categoría')
    )
    price_unit = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        verbose_name=_('Precio por unidad')
    )
    price_pack = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        blank=True,
        null=True,
        verbose_name=_('Precio por pack')
    )
    pack_quantity = models.PositiveIntegerField(
        default=1,
        verbose_name=_('Cantidad por pack')
    )
    image = models.ImageField(
        upload_to='products/',
        blank=True,
        null=True,
        verbose_name=_('Imagen')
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
        verbose_name = _('Producto')
        verbose_name_plural = _('Productos')
        ordering = ['-created_at']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    @property
    def total_stock(self):
        """Retorna el stock total del producto."""
        return sum(variant.stock for variant in self.variants.all())

    @property
    def has_stock(self):
        """Verifica si el producto tiene stock."""
        return self.total_stock > 0


class ProductVariant(models.Model):
    """Variante de producto (talle y color específicos)."""
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='variants',
        verbose_name=_('Producto')
    )
    size = models.ForeignKey(
        Size,
        on_delete=models.CASCADE,
        verbose_name=_('Talle')
    )
    color = models.ForeignKey(
        Color,
        on_delete=models.CASCADE,
        verbose_name=_('Color')
    )
    stock = models.PositiveIntegerField(
        default=0,
        verbose_name=_('Stock')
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
        verbose_name = _('Variante de producto')
        verbose_name_plural = _('Variantes de producto')
        unique_together = ['product', 'size', 'color']
        ordering = ['product', 'size', 'color']

    def __str__(self):
        return f"{self.product.name} - {self.size.name} - {self.color.name}"

    def decrease_stock(self, quantity):
        """Disminuye el stock del producto."""
        if self.stock >= quantity:
            self.stock -= quantity
            self.save()
            return True
        return False

    def increase_stock(self, quantity):
        """Aumenta el stock del producto."""
        self.stock += quantity
        self.save() 