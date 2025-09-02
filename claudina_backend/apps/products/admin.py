from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _
from .models import Category, Size, Color, Product, ProductVariant


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('name',)


@admin.register(Size)
class SizeAdmin(admin.ModelAdmin):
    list_display = ('name', 'order', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name',)
    ordering = ('order', 'name')


@admin.register(Color)
class ColorAdmin(admin.ModelAdmin):
    list_display = ('name', 'hex_code', 'color_preview', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name',)
    ordering = ('name',)

    def color_preview(self, obj):
        if obj.hex_code:
            return format_html(
                '<div style="background-color: {}; width: 20px; height: 20px; border: 1px solid #ccc;"></div>',
                obj.hex_code
            )
        return '-'
    color_preview.short_description = _('Vista previa')


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1
    fields = ('size', 'color', 'stock')


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price_unit', 'price_pack', 'total_stock', 'is_active', 'created_at')
    list_filter = ('category', 'is_active', 'created_at')
    search_fields = ('name', 'description')
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ('total_stock', 'has_stock', 'created_at', 'updated_at')
    inlines = [ProductVariantInline]
    fieldsets = (
        (None, {
            'fields': ('name', 'slug', 'description', 'category', 'image')
        }),
        (_('Precios'), {
            'fields': ('price_unit', 'price_pack', 'pack_quantity')
        }),
        (_('Estado'), {
            'fields': ('is_active', 'total_stock', 'has_stock')
        }),
        (_('Fechas'), {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    ordering = ('-created_at',)

    def total_stock(self, obj):
        return obj.total_stock
    total_stock.short_description = _('Stock total')

    def has_stock(self, obj):
        return obj.has_stock
    has_stock.boolean = True
    has_stock.short_description = _('Tiene stock')


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ('product', 'size', 'color', 'stock', 'created_at')
    list_filter = ('product__category', 'size', 'color', 'created_at')
    search_fields = ('product__name', 'size__name', 'color__name')
    ordering = ('product', 'size', 'color')
    readonly_fields = ('created_at', 'updated_at') 