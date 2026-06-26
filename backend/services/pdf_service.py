# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
PDF Export Service
==================
Uses reportlab to generate PDF reports.
"""
import io
from decimal import Decimal

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT


class PDFExportService:
    """Service for generating PDF exports."""

    BRAND_COLOR = colors.HexColor('#1F4E79')
    ACCENT_COLOR = colors.HexColor('#2E75B6')
    LIGHT_GRAY = colors.HexColor('#F5F5F5')
    DARK_GRAY = colors.HexColor('#333333')

    def _build_styles(self):
        styles = getSampleStyleSheet()
        styles.add(ParagraphStyle(
            name='BrandTitle',
            fontSize=20,
            textColor=self.BRAND_COLOR,
            spaceAfter=6,
            fontName='Helvetica-Bold',
            alignment=TA_CENTER,
        ))
        styles.add(ParagraphStyle(
            name='SectionHeader',
            fontSize=13,
            textColor=self.BRAND_COLOR,
            spaceBefore=12,
            spaceAfter=6,
            fontName='Helvetica-Bold',
        ))
        styles.add(ParagraphStyle(
            name='LabelText',
            fontSize=10,
            textColor=self.DARK_GRAY,
            fontName='Helvetica-Bold',
        ))
        styles.add(ParagraphStyle(
            name='ValueText',
            fontSize=10,
            textColor=self.DARK_GRAY,
            fontName='Helvetica',
        ))
        styles.add(ParagraphStyle(
            name='PriceText',
            fontSize=14,
            textColor=self.BRAND_COLOR,
            fontName='Helvetica-Bold',
            alignment=TA_RIGHT,
        ))
        return styles

    def export_snapshot(self, snapshot_id: str) -> io.BytesIO:
        """Generate a PDF summary for a snapshot."""
        try:
            from snapshots.models import Snapshot
            snapshot = Snapshot.objects.select_related(
                'enquiry', 'enquiry__project', 'enquiry__project__client',
                'enquiry__project__plan', 'locked_by'
            ).get(id=snapshot_id)
        except Exception:
            return None

        output = io.BytesIO()
        doc = SimpleDocTemplate(
            output,
            pagesize=letter,
            topMargin=0.75 * inch,
            bottomMargin=0.75 * inch,
            leftMargin=0.75 * inch,
            rightMargin=0.75 * inch,
        )

        styles = self._build_styles()
        story = []

        # Header
        story.append(Paragraph('StructraOS', styles['BrandTitle']))
        story.append(Paragraph('Construction Quote Summary', styles['Heading2']))
        story.append(HRFlowable(width='100%', thickness=2, color=self.BRAND_COLOR))
        story.append(Spacer(1, 0.2 * inch))

        # Project Information
        project = snapshot.enquiry.project
        config = snapshot.config_json

        story.append(Paragraph('Project Information', styles['SectionHeader']))

        project_data = [
            ['Client Name:', config.get('client_name', 'N/A')],
            ['Client Email:', config.get('client_email', 'N/A')],
            ['Plan:', config.get('plan_name', 'N/A')],
            ['ZIP Code:', config.get('zip_code', 'N/A')],
            ['Quote Date:', snapshot.locked_at.strftime('%B %d, %Y')],
            ['Approved By:', snapshot.locked_by.full_name if snapshot.locked_by else 'N/A'],
        ]

        t = Table(project_data, colWidths=[2 * inch, 4 * inch])
        t.setStyle(TableStyle([
            ('FONT', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONT', (1, 0), (1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('TEXTCOLOR', (0, 0), (0, -1), self.BRAND_COLOR),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('TOPPADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(t)
        story.append(Spacer(1, 0.2 * inch))

        # Pricing Breakdown
        story.append(Paragraph('Pricing Breakdown', styles['SectionHeader']))

        pricing = config.get('pricing_breakdown', {})
        breakdown_data = [
            ['Description', 'Amount'],
            ['Base Cost', f"${pricing.get('base_cost', 0):,.2f}"],
            ['ZIP Multiplier', f"x{pricing.get('zip_multiplier', 1.0):.4f}"],
            ['Adjusted Base', f"${pricing.get('adjusted_base', 0):,.2f}"],
            ['Upgrades Total', f"${pricing.get('upgrades_cost', 0):,.2f}"],
            ['Addons Total', f"${pricing.get('addons_cost', 0):,.2f}"],
        ]

        t2 = Table(breakdown_data, colWidths=[4 * inch, 2 * inch])
        t2.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), self.BRAND_COLOR),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONT', (0, 1), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, self.LIGHT_GRAY]),
            ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('LEFTPADDING', (0, 0), (-1, -1), 10),
            ('RIGHTPADDING', (0, 0), (-1, -1), 10),
        ]))
        story.append(t2)
        story.append(Spacer(1, 0.15 * inch))

        # Selected Upgrades
        selected_upgrades = pricing.get('selected_upgrades', [])
        if selected_upgrades:
            story.append(Paragraph('Selected Upgrades', styles['SectionHeader']))
            upgrade_data = [['Category', 'Name', 'Price']]
            for u in selected_upgrades:
                upgrade_data.append([
                    u.get('category', '').title(),
                    u.get('name', ''),
                    f"${u.get('price', 0):,.2f}",
                ])

            t3 = Table(upgrade_data, colWidths=[1.5 * inch, 3.5 * inch, 1 * inch])
            t3.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), self.ACCENT_COLOR),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('FONT', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONT', (0, 1), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, self.LIGHT_GRAY]),
                ('ALIGN', (2, 0), (2, -1), 'RIGHT'),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('LEFTPADDING', (0, 0), (-1, -1), 8),
                ('RIGHTPADDING', (0, 0), (-1, -1), 8),
            ]))
            story.append(t3)
            story.append(Spacer(1, 0.15 * inch))

        # Final Price
        story.append(HRFlowable(width='100%', thickness=2, color=self.BRAND_COLOR))
        story.append(Spacer(1, 0.1 * inch))

        final_data = [['TOTAL FINAL PRICE', f"${float(snapshot.final_price):,.2f}"]]
        t_final = Table(final_data, colWidths=[4 * inch, 2 * inch])
        t_final.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), self.BRAND_COLOR),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.white),
            ('FONT', (0, 0), (-1, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 14),
            ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
            ('TOPPADDING', (0, 0), (-1, -1), 12),
            ('LEFTPADDING', (0, 0), (-1, -1), 12),
            ('RIGHTPADDING', (0, 0), (-1, -1), 12),
        ]))
        story.append(t_final)

        # Custom Notes
        custom_notes = config.get('custom_notes', '')
        if custom_notes:
            story.append(Spacer(1, 0.2 * inch))
            story.append(Paragraph('Additional Notes', styles['SectionHeader']))
            story.append(Paragraph(custom_notes, styles['Normal']))

        # Footer
        story.append(Spacer(1, 0.3 * inch))
        story.append(HRFlowable(width='100%', thickness=1, color=colors.grey))
        story.append(Spacer(1, 0.1 * inch))
        story.append(Paragraph(
            'This quote is valid for 30 days from the date of issue. '
            'StructraOS | info@structraos.com',
            styles['Italic']
        ))

        doc.build(story)
        output.seek(0)
        return output

    def export_enquiry_summary(self, enquiry_id: str) -> io.BytesIO:
        """Generate a PDF summary for an enquiry."""
        try:
            from enquiries.models import Enquiry
            enquiry = Enquiry.objects.select_related(
                'project', 'project__client', 'project__plan'
            ).get(id=enquiry_id)
        except Exception:
            return None

        output = io.BytesIO()
        doc = SimpleDocTemplate(output, pagesize=letter)
        styles = self._build_styles()
        story = []

        story.append(Paragraph('StructraOS', styles['BrandTitle']))
        story.append(Paragraph('Enquiry Summary', styles['Heading2']))
        story.append(HRFlowable(width='100%', thickness=2, color=self.BRAND_COLOR))
        story.append(Spacer(1, 0.2 * inch))

        story.append(Paragraph(f'Enquiry ID: {enquiry.id}', styles['Normal']))
        story.append(Paragraph(f'Status: {enquiry.status.replace("_", " ").title()}', styles['Normal']))
        story.append(Paragraph(
            f'Client: {enquiry.project.client.full_name if enquiry.project.client else "N/A"}',
            styles['Normal']
        ))

        doc.build(story)
        output.seek(0)
        return output
