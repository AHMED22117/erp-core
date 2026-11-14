from rest_framework.permissions import SAFE_METHODS, BasePermission


class RolePermission(BasePermission):
    """Admins have full access, managers can write without deleting, staff are read-only."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser or user.role == "admin":
            return True
        if user.role == "manager":
            return request.method != "DELETE"
        return request.method in SAFE_METHODS
