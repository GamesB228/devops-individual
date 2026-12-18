from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["username", "email", "password"]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class OrderItemReadSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["product", "product_name", "quantity", "price"]


class OrderItemWriteSerializer(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(is_active=True))
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemWriteSerializer(many=True, write_only=True)
    lines = OrderItemReadSerializer(source="items", many=True, read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = ["id", "full_name", "phone", "address", "status", "status_display",
                  "total", "payment_ref", "created_at", "items", "lines"]
        read_only_fields = ["status", "total", "payment_ref", "created_at"]

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("Кошик порожній")
        for item in items:
            if item["quantity"] > item["product"].stock:
                raise serializers.ValidationError(
                    f"Недостатньо товару «{item['product'].name}» на складі"
                )
        return items

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop("items")
        order = Order.objects.create(**validated_data)
        total = 0
        for item in items:
            product = Product.objects.select_for_update().get(pk=item["product"].pk)
            product.stock -= item["quantity"]
            product.save(update_fields=["stock"])
            OrderItem.objects.create(order=order, product=product,
                                     quantity=item["quantity"], price=product.price)
            total += product.price * item["quantity"]
        order.total = total
        order.save(update_fields=["total"])
        return order
