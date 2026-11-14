from rest_framework import serializers, viewsets

from accounts.permissions import RolePermission
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "sku", "quantity", "reorder_level", "unit_price"]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [RolePermission]
    search_fields = ["name", "sku"]
    ordering_fields = ["name", "quantity", "unit_price"]
