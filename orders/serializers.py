from rest_framework import serializers
from .models import Customer, Order, OrderItem
from products.serializers import ProductVariantSerializer


class CustomerSerializer(serializers.ModelSerializer):
    """Serializer para clientes."""
    
    class Meta:
        model = Customer
        fields = [
            'id', 'name', 'phone', 'email', 'address', 'notes',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer para items de pedido."""
    variant = ProductVariantSerializer(read_only=True)
    variant_id = serializers.IntegerField(write_only=True)
    total_price = serializers.ReadOnlyField()
    
    class Meta:
        model = OrderItem
        fields = [
            'id', 'variant', 'variant_id', 'quantity', 'unit_price',
            'notes', 'total_price', 'created_at'
        ]
        read_only_fields = ['id', 'unit_price', 'total_price', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    """Serializer para pedidos."""
    customer = CustomerSerializer(read_only=True)
    customer_id = serializers.IntegerField(write_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    total_amount = serializers.ReadOnlyField()
    total_items = serializers.ReadOnlyField()
    created_by = serializers.ReadOnlyField(source='created_by.username')
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer', 'customer_id', 'status',
            'notes', 'delivery_date', 'delivery_address', 'items',
            'total_amount', 'total_items', 'created_by', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'order_number', 'total_amount', 'total_items',
            'created_by', 'created_at', 'updated_at'
        ]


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
            'customer_id', 'status', 'notes', 'delivery_date',
            'delivery_address', 'items'
        ]
    
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        # Asegurar que customer_id se convierta a customer
        if 'customer_id' in validated_data:
            validated_data['customer_id'] = validated_data['customer_id']
        order = Order.objects.create(**validated_data)
        
        for item_data in items_data:
            OrderItem.objects.create(
                order=order,
                variant_id=item_data['variant_id'],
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