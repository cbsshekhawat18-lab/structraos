# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import SnapshotViewSet

router = DefaultRouter()
router.register(r'', SnapshotViewSet, basename='snapshots')

urlpatterns = [
    path('', include(router.urls)),
]
