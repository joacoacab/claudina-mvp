from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import Customer, Order, OrderItem, OrderTracking


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'email', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'phone', 'email')
    ordering = ('name',)
    readonly_fields = ('created_at', 'updated_at')


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 1
    fields = ('product_variant', 'quantity', 'unit_price', 'total_price')
    readonly_fields = ('total_price',)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'order_number', 'customer', 'status', 'total_amount', 
        'created_at', 'tracking_actions'
    )
    list_filter = ('status', 'created_at')
    search_fields = ('order_number', 'customer__name', 'customer__phone')
    readonly_fields = ('order_number', 'total_amount', 'tracking_code', 'created_at', 'updated_at')
    inlines = [OrderItemInline]
    date_hierarchy = 'created_at'
    
    fieldsets = (
        (None, {
            'fields': ('order_number', 'customer', 'status', 'tracking_code')
        }),
        (_('Detalles'), {
            'fields': ('notes',)
        }),
        (_('Totales'), {
            'fields': ('total_amount',),
            'classes': ('collapse',)
        }),
        (_('Fechas'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'customer'
        ).prefetch_related('items')
    
    def total_amount(self, obj):
        return f"${obj.total_amount:,.2f}"
    total_amount.short_description = _('Total')
    
    def tracking_actions(self, obj):
        """Botones para seguimiento del pedido."""
        if obj.pk:
            return format_html(
                '<a class="button" href="{}" target="_blank">🔍 Ver Seguimiento</a>',
                f'/tracking/{obj.tracking_code}/'
            )
        return '-'
    tracking_actions.short_description = _('Seguimiento')
    tracking_actions.allow_tags = True


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('order', 'product_variant', 'quantity', 'unit_price', 'total_price')
    list_filter = ('order__status',)
    search_fields = ('order__order_number', 'product_variant__product__name', 'product_variant__size__name', 'product_variant__color__name')
    readonly_fields = ('total_price',)
    ordering = ('-id',)
    
    def total_price(self, obj):
        return f"${obj.total_price:,.2f}"
    total_price.short_description = _('Total')


@admin.register(OrderTracking)
class OrderTrackingAdmin(admin.ModelAdmin):
    list_display = ('order', 'status', 'created_at', 'created_by')
    list_filter = ('status', 'created_at')
    search_fields = ('order__order_number', 'notes')
    readonly_fields = ('created_at',)
    ordering = ('-created_at',) 