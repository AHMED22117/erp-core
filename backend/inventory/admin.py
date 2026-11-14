from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "sku", "quantity", "reorder_level", "unit_price"]
    list_filter = ["quantity"]
    search_fields = ["name", "sku"]
