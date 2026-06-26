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

from .views import MaterialCollectionViewSet, MaterialSwatchViewSet

router = DefaultRouter()
router.register(r'collections', MaterialCollectionViewSet, basename='material-collections')
router.register(r'swatches',    MaterialSwatchViewSet,     basename='material-swatches')

urlpatterns = [
    path('', include(router.urls)),
]
