# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
Email Celery Tasks
==================
Handles async email sending for enquiries, approvals, invites, and revisions.
"""
import logging
from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.template.loader import render_to_string

logger = logging.getLogger(__name__)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_enquiry_email(self, enquiry_id: str):
    """
    Send notification email when an enquiry is submitted.
    Notifies admin/staff about new enquiry.
    """
    try:
        from enquiries.models import Enquiry
        from accounts.models import User

        enquiry = Enquiry.objects.select_related(
            'project', 'project__client', 'project__plan',
            'project__assigned_staff'
        ).get(id=enquiry_id)

        project = enquiry.project
        client = project.client if project else None

        subject = f'New Enquiry Submitted - {enquiry.id}'

        # Notify assigned staff or all staff
        recipients = []
        if project.assigned_staff:
            recipients.append(project.assigned_staff.email)
        else:
            staff_emails = list(
                User.objects.filter(role__in=('admin', 'staff'), is_active=True)
                .values_list('email', flat=True)[:10]
            )
            recipients.extend(staff_emails)

        if not recipients:
            logger.warning(f"No recipients for enquiry email {enquiry_id}")
            return

        message = f"""
New enquiry has been submitted.

Enquiry ID: {enquiry.id}
Client: {client.full_name if client else 'Unknown'} ({client.email if client else 'N/A'})
Plan: {project.plan.name if project.plan else 'N/A'}
ZIP Code: {project.zip_code if project else 'N/A'}
Status: {enquiry.status}
Submitted At: {enquiry.submitted_at}

Please review at: {settings.FRONTEND_URL}/admin/enquiries/{enquiry.id}
"""

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=recipients,
            fail_silently=False,
        )

        # Also notify client of confirmation
        if client:
            client_subject = 'Your enquiry has been received - StructraOS'
            client_message = f"""
Dear {client.full_name},

Thank you for submitting your enquiry. We have received your request and our team will review it shortly.

Enquiry Reference: {enquiry.id}
Plan: {project.plan.name if project.plan else 'N/A'}

You can track the status of your enquiry at: {settings.FRONTEND_URL}/client/dashboard

Best regards,
StructraOS Team
"""
            send_mail(
                subject=client_subject,
                message=client_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[client.email],
                fail_silently=True,
            )

        logger.info(f"Sent enquiry notification email for {enquiry_id}")

    except Exception as exc:
        logger.error(f"Failed to send enquiry email for {enquiry_id}: {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_approval_email(self, enquiry_id: str):
    """
    Send approval notification when an enquiry is approved.
    Notifies the client.
    """
    try:
        from enquiries.models import Enquiry

        enquiry = Enquiry.objects.select_related(
            'project', 'project__client', 'project__plan',
            'snapshots'
        ).get(id=enquiry_id)

        client = enquiry.project.client if enquiry.project else None
        if not client:
            logger.warning(f"No client for enquiry {enquiry_id}")
            return

        # Get snapshot final price
        snapshot = enquiry.snapshots.order_by('-locked_at').first()
        final_price = f"${float(snapshot.final_price):,.2f}" if snapshot else 'N/A'

        subject = 'Your enquiry has been approved! - StructraOS'
        message = f"""
Dear {client.full_name},

Congratulations! Your enquiry has been approved by our team.

Enquiry Reference: {enquiry.id}
Plan: {enquiry.project.plan.name if enquiry.project.plan else 'N/A'}
Final Quote: {final_price}

You can view your approved quote at: {settings.FRONTEND_URL}/client/dashboard

If you have any questions, please contact us.

Best regards,
StructraOS Team
"""

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[client.email],
            fail_silently=False,
        )

        logger.info(f"Sent approval email for enquiry {enquiry_id}")

    except Exception as exc:
        logger.error(f"Failed to send approval email for {enquiry_id}: {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_invite_email(self, invite_id: str):
    """
    Send invitation email when a user is invited to the platform.
    """
    try:
        from accounts.models import InviteToken

        invite = InviteToken.objects.select_related('invited_by').get(id=invite_id)

        invite_url = f"{settings.FRONTEND_URL}/accept-invite?token={invite.token}"

        subject = 'You are invited to StructraOS Platform'
        message = f"""
Hello,

You have been invited to join the StructraOS Construction Management Platform.

Role: {invite.role.title()}
Invited by: {invite.invited_by.full_name if invite.invited_by else 'StructraOS'}

To accept your invitation and create your account, click the link below:
{invite_url}

This invitation will expire on {invite.expires_at.strftime('%B %d, %Y at %H:%M UTC')}.

If you did not expect this invitation, please ignore this email.

Best regards,
StructraOS Team
"""

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[invite.email],
            fail_silently=False,
        )

        logger.info(f"Sent invite email to {invite.email}")

    except Exception as exc:
        logger.error(f"Failed to send invite email for {invite_id}: {exc}")
        raise self.retry(exc=exc)


@shared_task(bind=True, max_retries=3, default_retry_delay=60)
def send_revision_email(self, enquiry_id: str):
    """
    Send revision request email when staff requests changes to an enquiry.
    """
    try:
        from enquiries.models import Enquiry

        enquiry = Enquiry.objects.select_related(
            'project', 'project__client', 'project__plan'
        ).get(id=enquiry_id)

        client = enquiry.project.client if enquiry.project else None
        if not client:
            logger.warning(f"No client for enquiry {enquiry_id}")
            return

        subject = 'Action Required: Your enquiry needs revision - StructraOS'
        message = f"""
Dear {client.full_name},

Our team has reviewed your enquiry and has some notes for you. Please review and update your enquiry.

Enquiry Reference: {enquiry.id}
Plan: {enquiry.project.plan.name if enquiry.project.plan else 'N/A'}
Revision Count: {enquiry.revision_count}

Notes from our team:
{enquiry.notes or 'Please contact us for more details.'}

Please update your enquiry at: {settings.FRONTEND_URL}/client/dashboard

Best regards,
StructraOS Team
"""

        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[client.email],
            fail_silently=False,
        )

        logger.info(f"Sent revision email for enquiry {enquiry_id}")

    except Exception as exc:
        logger.error(f"Failed to send revision email for {enquiry_id}: {exc}")
        raise self.retry(exc=exc)
