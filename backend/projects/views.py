# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from core.permissions import IsAdmin, IsAdminOrStaff

from .models import Project
from .serializers import ProjectSerializer, ProjectListSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Project.objects.select_related(
        'client', 'plan', 'assigned_staff'
    ).order_by('-created_at')
    serializer_class = ProjectSerializer
    filterset_fields = ['status', 'client', 'assigned_staff', 'plan']
    search_fields = ['client__email', 'client__first_name', 'client__last_name', 'name', 'zip_code']
    ordering_fields = ['created_at', 'updated_at', 'status', 'zip_code']

    def get_permissions(self):
        if self.action in ('create',):
            return [IsAdminOrStaff()]
        if self.action in ('destroy',):
            return [IsAdmin()]
        return [IsAdminOrStaff()]

    def get_serializer_class(self):
        if self.action == 'list':
            return ProjectListSerializer
        return ProjectSerializer

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrStaff])
    def assign_staff(self, request, pk=None):
        project = self.get_object()
        staff_id = request.data.get('staff_id')
        if not staff_id:
            return Response(
                {'detail': 'staff_id is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        from accounts.models import User
        try:
            staff = User.objects.get(id=staff_id, role__in=('admin', 'staff'))
        except User.DoesNotExist:
            return Response(
                {'detail': 'Staff user not found.'},
                status=status.HTTP_404_NOT_FOUND
            )
        project.assigned_staff = staff
        project.save()
        return Response(ProjectSerializer(project).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrStaff])
    def update_status(self, request, pk=None):
        project = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Project.STATUS_CHOICES):
            return Response(
                {'detail': f'Invalid status. Choose from: {list(dict(Project.STATUS_CHOICES).keys())}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        project.status = new_status
        project.save()
        return Response(ProjectSerializer(project).data)
