from datetime import date
from decimal import Decimal
from django.core.management.base import BaseCommand
from accounts.models import User
from employees.models import Department, Employee
from inventory.models import Product
from customer.models import Customer


class Command(BaseCommand):
    help = "Seeds database with realistic initial data for testing and demonstration"

    def handle(self, *args, **options):
        self.stdout.write("Seeding database...")

        # 1. Create Users with different roles
        users_data = [
            ("admin", "admin@erp.local", "admin123", User.Role.ADMIN, True),
            ("manager", "manager@erp.local", "manager123", User.Role.MANAGER, False),
            ("staff", "staff@erp.local", "staff123", User.Role.STAFF, False),
        ]
        for username, email, password, role, is_super in users_data:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={"email": email, "role": role, "is_superuser": is_super, "is_staff": is_super},
            )
            if created or not user.check_password(password):
                user.set_password(password)
                user.role = role
                user.is_superuser = is_super
                user.is_staff = is_super
                user.save()
            status = "created" if created else "updated"
            self.stdout.write(f"  User [{username}] ({role}) -> {status} (password: {password})")

        # 2. Create Departments
        departments_data = ["Engineering", "Sales & Marketing", "Operations", "Human Resources"]
        dept_objs = {}
        for dept_name in departments_data:
            dept, _ = Department.objects.get_or_create(name=dept_name)
            dept_objs[dept_name] = dept
        self.stdout.write(f"  Created {len(dept_objs)} departments.")

        # 3. Create Employees
        employees_data = [
            ("Alex", "Morgan", "alex.m@erp.local", "Lead Software Engineer", dept_objs["Engineering"], Decimal("85000.00"), date(2023, 3, 15)),
            ("Sarah", "Connor", "sarah.c@erp.local", "DevOps Engineer", dept_objs["Engineering"], Decimal("78000.00"), date(2023, 6, 1)),
            ("David", "Kim", "david.k@erp.local", "Account Executive", dept_objs["Sales & Marketing"], Decimal("62000.00"), date(2024, 1, 10)),
            ("Elena", "Rostova", "elena.r@erp.local", "Marketing Specialist", dept_objs["Sales & Marketing"], Decimal("55000.00"), date(2024, 4, 1)),
            ("Marcus", "Vance", "marcus.v@erp.local", "Supply Chain Lead", dept_objs["Operations"], Decimal("68000.00"), date(2022, 11, 20)),
            ("Rachel", "Green", "rachel.g@erp.local", "HR Generalist", dept_objs["Human Resources"], Decimal("52000.00"), date(2024, 2, 1)),
        ]
        for first, last, email, title, dept, salary, hire_date in employees_data:
            Employee.objects.get_or_create(
                email=email,
                defaults={
                    "first_name": first,
                    "last_name": last,
                    "job_title": title,
                    "department": dept,
                    "salary": salary,
                    "hire_date": hire_date,
                    "is_active": True,
                },
            )
        self.stdout.write(f"  Created {len(employees_data)} employees.")

        # 4. Create Inventory Products (some below reorder level to demonstrate low-stock alert)
        products_data = [
            ("Dell XPS 15 Workstation", "LAP-DELL-15", 14, 5, Decimal("1499.99")),
            ("Ergonomic Mesh Chair", "FUR-CHAIR-01", 32, 10, Decimal("249.50")),
            ("27-inch 4K USB-C Monitor", "MON-4K-27", 3, 8, Decimal("399.00")),   # Low stock
            ("Wireless Mechanical Keyboard", "ACC-KB-02", 45, 15, Decimal("89.99")),
            ("Noise-Cancelling Headset", "ACC-HEAD-01", 2, 10, Decimal("129.00")), # Low stock
            ("Standing Desk 60x30", "FUR-DESK-02", 8, 5, Decimal("480.00")),
            ("USB-C Dual HDMI Dock", "ACC-DOCK-04", 18, 10, Decimal("75.00")),
        ]
        for name, sku, qty, reorder, price in products_data:
            Product.objects.get_or_create(
                sku=sku,
                defaults={
                    "name": name,
                    "quantity": qty,
                    "reorder_level": reorder,
                    "unit_price": price,
                },
            )
        self.stdout.write(f"  Created {len(products_data)} inventory products.")

        # 5. Create Customers
        customers_data = [
            ("Acme Corporation", "procurement@acmeworks.com", "+1-555-0101", "Acme Corp"),
            ("Globex Technologies", "contact@globextech.io", "+1-555-0102", "Globex International"),
            ("Initech Solutions", "billing@initech.net", "+1-555-0103", "Initech LLC"),
            ("Stark Industries", "contracts@starkind.com", "+1-555-0104", "Stark Industries"),
            ("Umbrella Healthcare", "supply@umbrellamed.com", "+1-555-0105", "Umbrella Health"),
        ]
        for name, email, phone, company in customers_data:
            Customer.objects.get_or_create(
                email=email,
                defaults={"name": name, "phone": phone, "company": company},
            )
        self.stdout.write(f"  Created {len(customers_data)} customers.")

        self.stdout.write(self.style.SUCCESS("\nSuccessfully seeded ERP database!"))
