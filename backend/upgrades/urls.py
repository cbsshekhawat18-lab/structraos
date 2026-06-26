from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import UpgradeViewSet

router = DefaultRouter()
router.register(r'', UpgradeViewSet, basename='upgrades')

urlpatterns = [
    path('', include(router.urls)),
]
