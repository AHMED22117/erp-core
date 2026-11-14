from rest_framework import serializers, viewsets

from accounts.permissions import RolePermission
from .models import Customer


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ["id", "name", "email", "phone", "company", "created_at"]
        read_only_fields = ["id", "created_at"]


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    permission_classes = [RolePermission]
    search_fields = ["name", "email", "company"]
    ordering_fields = ["name", "created_at"]
