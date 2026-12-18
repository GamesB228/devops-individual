from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import OrderViewSet, RegisterView, login_view, me_view

router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/login/", login_view, name="login"),
    path("auth/me/", me_view, name="me"),
] + router.urls
