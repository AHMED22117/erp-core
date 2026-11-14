from rest_framework import serializers, viewsets

from accounts.permissions import RolePermission
from .models import Department, Employee


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "name"]


class EmployeeSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)

    class Meta:
        model = Employee
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "job_title",
            "department",
            "department_name",
            "salary",
            "hire_date",
            "is_active",
        ]


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [RolePermission]
    search_fields = ["name"]


class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = Employee.objects.select_related("department").all()
    serializer_class = EmployeeSerializer
    permission_classes = [RolePermission]
    search_fields = ["first_name", "last_name", "email", "job_title"]
    filterset_fields = ["department", "is_active"]
    ordering_fields = ["first_name", "last_name", "hire_date", "salary"]
