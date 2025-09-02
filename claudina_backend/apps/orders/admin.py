from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import Customer, Order, OrderItem


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'email', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'phone', 'email')
    ordering = ('name',)
    readonly_fields = ('created_at', 'updated_at')


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 1
    fields = ('variant', 'quantity', 'unit_price', 'notes')
    readonly_fields = ('unit_price',)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'order_number', 'customer', 'status', 'total_amount', 
        'total_items', 'created_by', 'created_at', 'pdf_actions'
    )
    list_filter = ('status', 'created_at', 'delivery_date', 'created_by')
    search_fields = ('order_number', 'customer__name', 'customer__phone')
    readonly_fields = ('order_number', 'total_amount', 'total_items', 'created_at', 'updated_at')
    inlines = [OrderItemInline]
    date_hierarchy = 'created_at'
    
    fieldsets = (
        (None, {
            'fields': ('order_number', 'customer', 'status', 'created_by')
        }),
        (_('Detalles'), {
            'fields': ('notes', 'delivery_date', 'delivery_address')
        }),
        (_('Totales'), {
            'fields': ('total_amount', 'total_items'),
            'classes': ('collapse',)
        }),
        (_('Fechas'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'customer', 'created_by'
        ).prefetch_related('items')
    
    def total_amount(self, obj):
        return f"${obj.total_amount:,.2f}"
    total_amount.short_description = _('Total')
    
    def total_items(self, obj):
        return obj.total_items
    total_items.short_description = _('Items')
    
    def pdf_actions(self, obj):
        """Botones para descargar PDF del pedido."""
        if obj.pk:
            return format_html(
                '<a class="button" href="{}" target="_blank">📄 Ver PDF</a> '
                '<a class="button" href="{}" download>💾 Descargar</a>',
                f'/orders/pdf/{obj.pk}/view/',
                f'/orders/pdf/{obj.pk}/download/'
            )
        return '-'
    pdf_actions.short_description = _('PDF')
    pdf_actions.allow_tags = True
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editando un pedido existente
            return self.readonly_fields + ('order_number',)
        return self.readonly_fields
    
    def change_view(self, request, object_id, form_url='', extra_context=None):
        """Agregar botones de PDF en la vista de edición."""
        extra_context = extra_context or {}
        extra_context['show_pdf_buttons'] = True
        extra_context['pdf_view_url'] = f'/orders/pdf/{object_id}/view/'
        extra_context['pdf_download_url'] = f'/orders/pdf/{object_id}/download/'
        return super().change_view(request, object_id, form_url, extra_context)


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('order', 'variant', 'quantity', 'unit_price', 'total_price', 'created_at')
    list_filter = ('order__status', 'created_at')
    search_fields = ('order__order_number', 'variant__product__name', 'variant__size__name', 'variant__color__name')
    readonly_fields = ('total_price', 'created_at')
    ordering = ('-created_at',)
    
    def total_price(self, obj):
        return f"${obj.total_price:,.2f}"
    total_price.short_description = _('Total') 