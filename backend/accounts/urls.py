# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AcceptInviteView,
    ChangePasswordView,
    InviteListView,
    LoginView,
    LogoutView,
    MeView,
    SendInviteView,
)

urlpatterns = [
    path('login/', LoginView.as_view(), name='auth-login'),
    path('logout/', LogoutView.as_view(), name='auth-logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('me/', MeView.as_view(), name='auth-me'),
    path('change-password/', ChangePasswordView.as_view(), name='auth-change-password'),
    path('invite/', SendInviteView.as_view(), name='auth-invite'),
    path('invite/accept/', AcceptInviteView.as_view(), name='auth-invite-accept'),
    path('invites/', InviteListView.as_view(), name='auth-invites-list'),
]
