from django.db.models import Count, DecimalField, ExpressionWrapper, F, Sum
from rest_framework.response import Response
from rest_framework.views import APIView

from customer.models import Customer
from employees.models import Department, Employee
from inventory.models import Product


class SummaryReport(APIView):
    def get(self, request):
        inventory_value = Product.objects.aggregate(
            total=Sum(
                ExpressionWrapper(
                    F("quantity") * F("unit_price"),
                    output_field=DecimalField(max_digits=14, decimal_places=2),
                )
            )
        )["total"] or 0

        return Response(
            {
                "employees_total": Employee.objects.filter(is_active=True).count(),
                "customers_total": Customer.objects.count(),
                "products_total": Product.objects.count(),
                "inventory_value": inventory_value,
                "low_stock": list(
                    Product.objects.filter(quantity__lte=F("reorder_level")).values(
                        "id", "name", "sku", "quantity", "reorder_level"
                    )
                ),
                "employees_by_department": list(
                    Department.objects.annotate(count=Count("employees")).values(
                        "name", "count"
                    )
                ),
            }
        )
