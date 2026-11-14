from decimal import Decimal

from rest_framework.test import APITestCase

from customer.models import Customer
from employees.models import Department, Employee
from inventory.models import Product
from .models import User


class RoleAccessTests(APITestCase):
    def setUp(self):
        self.staff = User.objects.create_user("staff", password="Safe-pass-123", role="staff")
        self.manager = User.objects.create_user(
            "manager", password="Safe-pass-123", role="manager"
        )
        self.admin = User.objects.create_user("admin", password="Safe-pass-123", role="admin")
        self.product = Product.objects.create(
            name="Keyboard", sku="KB-1", quantity=5, unit_price="25.00"
        )

    def authenticate_as(self, user):
        self.client.force_authenticate(user=user)

    def test_api_requires_authentication(self):
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 401)

    def test_superusers_receive_admin_role(self):
        superuser = User.objects.create_superuser(
            "root", email="root@example.test", password="Safe-pass-123"
        )
        self.assertEqual(superuser.role, User.Role.ADMIN)

    def test_staff_can_read_but_cannot_write(self):
        self.authenticate_as(self.staff)
        self.assertEqual(self.client.get("/api/products/").status_code, 200)
        response = self.client.post(
            "/api/products/",
            {"name": "Mouse", "sku": "MS-1", "quantity": 3, "unit_price": "10.00"},
        )
        self.assertEqual(response.status_code, 403)

    def test_manager_can_create_but_cannot_delete(self):
        self.authenticate_as(self.manager)
        response = self.client.post(
            "/api/products/",
            {"name": "Mouse", "sku": "MS-1", "quantity": 3, "unit_price": "10.00"},
        )
        self.assertEqual(response.status_code, 201)
        response = self.client.delete(f"/api/products/{self.product.id}/")
        self.assertEqual(response.status_code, 403)

    def test_admin_can_delete(self):
        self.authenticate_as(self.admin)
        response = self.client.delete(f"/api/products/{self.product.id}/")
        self.assertEqual(response.status_code, 204)

    def test_summary_report_aggregates_inventory_and_departments(self):
        self.authenticate_as(self.admin)
        department = Department.objects.create(name="Operations")
        Employee.objects.create(
            first_name="Sam",
            last_name="Taylor",
            email="sam@example.test",
            department=department,
        )
        Customer.objects.create(name="Acme", email="buyer@example.test")

        response = self.client.get("/api/reports/summary/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["employees_total"], 1)
        self.assertEqual(response.data["customers_total"], 1)
        self.assertEqual(response.data["inventory_value"], Decimal("125"))
        self.assertEqual(response.data["employees_by_department"][0]["count"], 1)
