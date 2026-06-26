from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import MaterialCollectionViewSet, MaterialSwatchViewSet

router = DefaultRouter()
router.register(r'collections', MaterialCollectionViewSet, basename='material-collections')
router.register(r'swatches',    MaterialSwatchViewSet,     basename='material-swatches')

urlpatterns = [
    path('', include(router.urls)),
]
