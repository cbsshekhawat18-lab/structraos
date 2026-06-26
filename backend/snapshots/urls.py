from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import SnapshotViewSet

router = DefaultRouter()
router.register(r'', SnapshotViewSet, basename='snapshots')

urlpatterns = [
    path('', include(router.urls)),
]
