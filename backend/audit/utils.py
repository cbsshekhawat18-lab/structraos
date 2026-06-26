# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

import threading
import uuid

_local = threading.local()


def get_current_user():
    """Get the current user from thread-local storage."""
    return getattr(_local, 'user', None)


def set_current_user(user):
    """Set the current user in thread-local storage."""
    _local.user = user


def get_current_ip():
    """Get the current IP from thread-local storage."""
    return getattr(_local, 'ip_address', None)


def set_current_ip(ip):
    """Set the current IP in thread-local storage."""
    _local.ip_address = ip


def log_action(
    table_name: str,
    record_id,
    action: str,
    before_data: dict = None,
    after_data: dict = None,
    user=None,
    ip_address: str = None,
):
    """
    Create an audit log entry.
    This is called from Django signals.
    """
    try:
        from audit.models import AuditLog

        if isinstance(record_id, str):
            try:
                record_id = uuid.UUID(record_id)
            except (ValueError, AttributeError):
                record_id = None

        current_user = user or get_current_user()
        current_ip = ip_address or get_current_ip()

        AuditLog.objects.create(
            user=current_user,
            table_name=table_name,
            record_id=record_id,
            action=action,
            before_json=before_data,
            after_json=after_data,
            ip_address=current_ip,
        )
    except Exception as e:
        import logging
        logger = logging.getLogger(__name__)
        logger.warning(f"Failed to create audit log: {e}")
