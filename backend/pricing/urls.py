from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import PricingVersionViewSet, ZipFactorViewSet, PriceCalculateView, LineItemViewSet

router = DefaultRouter()
router.register(r'versions',    PricingVersionViewSet, basename='pricing-versions')
router.register(r'zip-factors', ZipFactorViewSet,      basename='zip-factors')
router.register(r'line-items',  LineItemViewSet,       basename='line-items')
router.register(r'calculate',   PriceCalculateView,    basename='price-calculate')

urlpatterns = [
    path('', include(router.urls)),
]
