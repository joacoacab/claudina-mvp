from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import RedirectView

def health(_request):
    return JsonResponse({"status": "ok"})

urlpatterns = [
    # Core
    path("admin/", admin.site.urls),
    path("health/", health, name="health"),

    # API y módulos existentes
    path("api/", include("api.urls")),
    path("orders/", include("apps.orders.urls")),
    path("", include("apps.orders.tracking_urls")),  # seguimiento público

    # Storefront (home + catálogo + detalle)
    path("", include("apps.products.urls")),  # ← asegura home en "/" y /productos/

    # Fallback opcional: si nada matchea, redirige a admin
    # (dejalo comentado si preferís 404 en rutas desconocidas)
    # path("", RedirectView.as_view(url="/admin/", permanent=True)),
]

# Debug toolbar / static en dev
if settings.DEBUG:
    import debug_toolbar
    urlpatterns += [
        path("__debug__/", include(debug_toolbar.urls)),
    ]
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
