from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'api'

router = DefaultRouter()
router.register(r'users', views.UserViewSet)
router.register(r'categories', views.CategoryViewSet)
router.register(r'sizes', views.SizeViewSet)
router.register(r'colors', views.ColorViewSet)
router.register(r'products', views.ProductViewSet)
router.register(r'variants', views.ProductVariantViewSet)
router.register(r'customers', views.CustomerViewSet)
router.register(r'orders', views.OrderViewSet)

urlpatterns = [
    path('auth/user/', views.current_user, name='current_user'),
    path('auth/login/', views.login_view, name='login'),
    path('auth/login', views.login_view, name='login_no_slash'),  # Ruta sin barra final
    path('auth/csrf/', views.csrf_token, name='csrf_token'),
    path('auth/test/', views.test_auth, name='test_auth'),
    path('orders/test/', views.test_create_order, name='test_create_order'),
    path('test/simple/', views.test_simple_post, name='test_simple_post'),
    path('orders/create-simple/', views.create_order_simple, name='create_order_simple'),
    path('debug/', views.debug_endpoint, name='debug_endpoint'),
    path('', include(router.urls)),  # Mover el router al final
] 