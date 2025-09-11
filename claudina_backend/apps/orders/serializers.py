from rest_framework import serializers
from .models import Customer, Order, OrderItem
from apps.products.serializers import ProductVariantSerializer
from apps.products.models import ProductVariant


class CustomerSerializer(serializers.ModelSerializer):
    """Serializer para clientes."""
    email = serializers.CharField(required=True, allow_blank=False)
    
    class Meta:
        model = Customer
        fields = [
            'id', 'name', 'phone', 'email', 'address',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer para items de pedido."""
    product_variant = ProductVariantSerializer(read_only=True)
    product_variant_id = serializers.IntegerField(write_only=True)
    total_price = serializers.ReadOnlyField()
    
    class Meta:
        model = OrderItem
        fields = [
            'id', 'product_variant', 'product_variant_id', 'quantity', 'unit_price',
            'total_price'
        ]
        read_only_fields = ['id', 'unit_price', 'total_price']
    
    def create(self, validated_data):
        """Crear item de pedido."""
        product_variant_id = validated_data.pop('product_variant_id')
        product_variant = ProductVariant.objects.get(id=product_variant_id)
        validated_data['product_variant'] = product_variant
        return super().create(validated_data)


class OrderSerializer(serializers.ModelSerializer):
    """Serializer para pedidos."""
    customer = CustomerSerializer(read_only=True)
    customer_id = serializers.IntegerField(write_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    total_amount = serializers.ReadOnlyField()
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer', 'customer_id', 'status',
            'payment_method', 'payment_status', 'notes', 'items', 
            'total_amount', 'tracking_code', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'order_number', 'total_amount', 'tracking_code',
            'created_at', 'updated_at'
        ]
    
    def create(self, validated_data):
        """Crear pedido."""
        customer_id = validated_data.pop('customer_id')
        customer = Customer.objects.get(id=customer_id)
        validated_data['customer'] = customer
        return super().create(validated_data)


class OrderDetailSerializer(OrderSerializer):
    """Serializer detallado para pedidos."""
    items = OrderItemSerializer(many=True, read_only=True)
    
    class Meta(OrderSerializer.Meta):
        fields = OrderSerializer.Meta.fields


class OrderCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear pedidos."""
    items = serializers.ListField(
        child=serializers.DictField(),
        write_only=True
    )
    
    class Meta:
        model = Order
        fields = [
            'customer_id', 'status', 'notes', 'items'
        ]
    
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        # Convertir customer_id a customer
        if 'customer_id' in validated_data:
            customer_id = validated_data.pop('customer_id')
            customer = Customer.objects.get(id=customer_id)
            validated_data['customer'] = customer
        order = Order.objects.create(**validated_data)
        
        for item_data in items_data:
            OrderItem.objects.create(
                order=order,
                product_variant_id=item_data['variant_id'],
                quantity=item_data['quantity'],
                notes=item_data.get('notes', '')
            )
        
        return order


class OrderUpdateSerializer(serializers.ModelSerializer):
    """Serializer para actualizar pedidos."""
    
    class Meta:
        model = Order
        fields = [
            'status', 'notes', 'delivery_date', 'delivery_address'
        ]
    
    def update(self, instance, validated_data):
        # Si se confirma el pedido, verificar stock
        if validated_data.get('status') == Order.Status.CONFIRMED:
            if instance.status == Order.Status.PENDING:
                try:
                    instance.confirm_order()
                except ValueError as e:
                    raise serializers.ValidationError(str(e))
        
        return super().update(instance, validated_data) 