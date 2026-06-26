# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from django.apps import AppConfig


class UpgradesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'upgrades'

    def ready(self):
        import upgrades.signals  # noqa
