from rest_framework import serializers
from .models import Category, Size, Color, Product, ProductVariant


class CategorySerializer(serializers.ModelSerializer):
    """Serializer para categorías."""
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'slug', 'created_at', 'updated_at']


class SizeSerializer(serializers.ModelSerializer):
    """Serializer para talles."""
    
    class Meta:
        model = Size
        fields = ['id', 'name', 'order', 'is_active']


class ColorSerializer(serializers.ModelSerializer):
    """Serializer para colores."""
    
    class Meta:
        model = Color
        fields = ['id', 'name', 'hex_code', 'is_active']


class ProductVariantSerializer(serializers.ModelSerializer):
    """Serializer para variantes de producto."""
    size = SizeSerializer(read_only=True)
    color = ColorSerializer(read_only=True)
    size_id = serializers.IntegerField(write_only=True)
    color_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = ProductVariant
        fields = [
            'id', 'size', 'color', 'size_id', 'color_id', 
            'stock', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ProductSerializer(serializers.ModelSerializer):
    """Serializer para productos."""
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(write_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    total_stock = serializers.ReadOnlyField()
    has_stock = serializers.ReadOnlyField()
    
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'category', 'category_id',
            'price_unit', 'price_pack', 'pack_quantity', 'image',
            'is_active', 'variants', 'total_stock', 'has_stock',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'slug', 'total_stock', 'has_stock', 'created_at', 'updated_at']


class ProductDetailSerializer(ProductSerializer):
    """Serializer detallado para productos."""
    variants = ProductVariantSerializer(many=True, read_only=True)
    
    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ['variants']


class ProductVariantDetailSerializer(serializers.ModelSerializer):
    """Serializer detallado para variantes de producto."""
    product = ProductSerializer(read_only=True)
    size = SizeSerializer(read_only=True)
    color = ColorSerializer(read_only=True)
    
    class Meta:
        model = ProductVariant
        fields = [
            'id', 'product', 'size', 'color', 'stock',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at'] 