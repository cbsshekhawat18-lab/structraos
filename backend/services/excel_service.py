# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
Excel Export Service
====================
Uses openpyxl to generate Excel reports.
"""
import io
from decimal import Decimal

import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter


class ExcelExportService:
    """Service for generating Excel exports."""

    HEADER_FONT = Font(bold=True, color='FFFFFF', size=11)
    HEADER_FILL = PatternFill(start_color='1F4E79', end_color='1F4E79', fill_type='solid')
    ALT_ROW_FILL = PatternFill(start_color='E8F0FE', end_color='E8F0FE', fill_type='solid')
    BORDER = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin'),
    )

    def _style_header_row(self, ws, row_num, num_cols):
        for col in range(1, num_cols + 1):
            cell = ws.cell(row=row_num, column=col)
            cell.font = self.HEADER_FONT
            cell.fill = self.HEADER_FILL
            cell.alignment = Alignment(horizontal='center', vertical='center')
            cell.border = self.BORDER

    def _auto_fit_columns(self, ws):
        for col in ws.columns:
            max_length = 0
            col_letter = get_column_letter(col[0].column)
            for cell in col:
                try:
                    if cell.value:
                        max_length = max(max_length, len(str(cell.value)))
                except Exception:
                    pass
            ws.column_dimensions[col_letter].width = min(max_length + 4, 50)

    def export_enquiries(self, filters: dict = None) -> io.BytesIO:
        """Export enquiries to Excel."""
        from enquiries.models import Enquiry

        qs = Enquiry.objects.select_related(
            'project', 'project__client', 'project__plan', 'reviewed_by'
        ).order_by('-created_at')

        status_filter = filters.get('status') if filters else None
        if status_filter:
            qs = qs.filter(status=status_filter)

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = 'Enquiries'

        headers = [
            'Enquiry ID', 'Project ID', 'Client Name', 'Client Email',
            'Plan Name', 'ZIP Code', 'Status', 'Submitted At',
            'Reviewed At', 'Reviewed By', 'Revision Count', 'Notes', 'Created At',
        ]

        ws.append(headers)
        self._style_header_row(ws, 1, len(headers))
        ws.row_dimensions[1].height = 25

        for i, enquiry in enumerate(qs, start=2):
            project = enquiry.project
            row = [
                str(enquiry.id),
                str(project.id) if project else '',
                project.client.full_name if project and project.client else '',
                project.client.email if project and project.client else '',
                project.plan.name if project and project.plan else '',
                project.zip_code if project else '',
                enquiry.status,
                enquiry.submitted_at.strftime('%Y-%m-%d %H:%M') if enquiry.submitted_at else '',
                enquiry.reviewed_at.strftime('%Y-%m-%d %H:%M') if enquiry.reviewed_at else '',
                enquiry.reviewed_by.full_name if enquiry.reviewed_by else '',
                enquiry.revision_count,
                enquiry.notes,
                enquiry.created_at.strftime('%Y-%m-%d %H:%M'),
            ]
            ws.append(row)

            if i % 2 == 0:
                for col in range(1, len(headers) + 1):
                    ws.cell(row=i, column=col).fill = self.ALT_ROW_FILL

        self._auto_fit_columns(ws)

        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        return output

    def export_projects(self, filters: dict = None) -> io.BytesIO:
        """Export projects to Excel."""
        from projects.models import Project

        qs = Project.objects.select_related(
            'client', 'plan', 'assigned_staff'
        ).order_by('-created_at')

        if filters:
            if filters.get('status'):
                qs = qs.filter(status=filters['status'])

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = 'Projects'

        headers = [
            'Project ID', 'Client Name', 'Client Email', 'Plan Name',
            'ZIP Code', 'Status', 'Assigned Staff', 'Budget', 'Created At', 'Updated At',
        ]

        ws.append(headers)
        self._style_header_row(ws, 1, len(headers))
        ws.row_dimensions[1].height = 25

        for i, project in enumerate(qs, start=2):
            row = [
                str(project.id),
                project.client.full_name if project.client else '',
                project.client.email if project.client else '',
                project.plan.name if project.plan else '',
                project.zip_code,
                project.status,
                project.assigned_staff.full_name if project.assigned_staff else '',
                float(project.budget) if project.budget else '',
                project.created_at.strftime('%Y-%m-%d %H:%M'),
                project.updated_at.strftime('%Y-%m-%d %H:%M'),
            ]
            ws.append(row)

            if i % 2 == 0:
                for col in range(1, len(headers) + 1):
                    ws.cell(row=i, column=col).fill = self.ALT_ROW_FILL

        self._auto_fit_columns(ws)

        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        return output

    def export_pricing_grid(self, version_id: str = None) -> io.BytesIO:
        """Export pricing grid to Excel."""
        from pricing.models import PricingVersion, ZipFactor

        wb = openpyxl.Workbook()

        # ZIP Factors sheet
        ws_zip = wb.active
        ws_zip.title = 'ZIP Factors'
        headers = ['ZIP Code', 'State', 'Region', 'Multiplier', 'Effective From', 'Effective To']
        ws_zip.append(headers)
        self._style_header_row(ws_zip, 1, len(headers))

        zip_factors = ZipFactor.objects.all().order_by('zip_code')
        for i, zf in enumerate(zip_factors, start=2):
            row = [
                zf.zip_code, zf.state, zf.region_name, float(zf.multiplier),
                zf.effective_from.strftime('%Y-%m-%d'),
                zf.effective_to.strftime('%Y-%m-%d') if zf.effective_to else 'Ongoing',
            ]
            ws_zip.append(row)

        self._auto_fit_columns(ws_zip)

        # Pricing Versions sheet
        ws_pv = wb.create_sheet('Pricing Versions')
        pv_headers = ['Version', 'Label', 'Locked', 'Created At', 'Notes']
        ws_pv.append(pv_headers)
        self._style_header_row(ws_pv, 1, len(pv_headers))

        versions = PricingVersion.objects.all().order_by('-version_no')
        for v in versions:
            ws_pv.append([
                v.version_no, v.label, 'Yes' if v.locked else 'No',
                v.created_at.strftime('%Y-%m-%d %H:%M'), v.notes,
            ])

        self._auto_fit_columns(ws_pv)

        output = io.BytesIO()
        wb.save(output)
        output.seek(0)
        return output
