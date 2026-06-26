# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

app = Celery('structraos')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks([
    'tasks',
    'accounts',
    'plans',
    'pricing',
    'upgrades',
    'enquiries',
    'snapshots',
    'exports',
    'audit',
    'projects',
])


@app.task(bind=True, ignore_result=True)
def debug_task(self):
    print(f'Request: {self.request!r}')
