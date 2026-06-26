from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import HousePlanViewSet

router = DefaultRouter()
router.register(r'', HousePlanViewSet, basename='plans')

urlpatterns = [
    path('', include(router.urls)),
]
