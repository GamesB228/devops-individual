from django.contrib import admin
from django.urls import include, path

from catalog.views import health

admin.site.site_header = "Електроніка — адміністрування"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health, name="health"),
    path("api/", include("catalog.urls")),
    path("api/", include("orders.urls")),
    path("", include("django_prometheus.urls")),  # /metrics для Prometheus
]
