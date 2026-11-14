from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from accounts.views import MeView
from customer.views import CustomerViewSet
from employees.views import DepartmentViewSet, EmployeeViewSet
from inventory.views import ProductViewSet
from reports.views import SummaryReport

router = DefaultRouter()
router.register("departments", DepartmentViewSet)
router.register("employees", EmployeeViewSet)
router.register("products", ProductViewSet)
router.register("customers", CustomerViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/me/", MeView.as_view(), name="current_user"),
    path("api/reports/summary/", SummaryReport.as_view(), name="summary_report"),
    path("api/", include(router.urls)),
]
