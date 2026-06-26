# ============================================================================
#  StructraOS — Construction Management Platform
#  Author    : Chandrabhan Shekhawat
#  Company   : Gigai Kripa Services
#  Website   : https://gigaikripaservices.com/
#  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
#  Released under the MIT License — see LICENSE. Keep this notice.
# ============================================================================

"""
Seed realistic demo data for client demos.

    python manage.py seed_demo            # idempotent — adds missing records
    python manage.py seed_demo --reset    # wipe demo data first, then re-seed
"""
from datetime import date, timedelta
from decimal import Decimal
from random import choice, randint, sample

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from plans.models import HousePlan
from projects.models import Project
from pricing.models import PricingVersion, ZipFactor, LineItem
from upgrades.models import Upgrade
from enquiries.models import Enquiry, EnquirySelection
from snapshots.models import Snapshot
from audit.models import AuditLog
from materials.models import MaterialCollection, MaterialSwatch
from notifications.models import Notification

User = get_user_model()


# ── Demo data definitions ────────────────────────────────────────────────────
DEMO_USERS = [
    # admin
    {'email': 'admin@structraos.com',     'first_name': 'Aman',    'last_name': 'Bansal',   'role': 'admin', 'company': 'StructraOS', 'phone': '+1 415 555 0100'},
    # staff
    {'email': 'sarah.staff@structraos.com','first_name': 'Sarah',  'last_name': 'Mitchell', 'role': 'staff', 'company': 'StructraOS', 'phone': '+1 415 555 0101'},
    {'email': 'james.staff@structraos.com','first_name': 'James',  'last_name': 'Reed',     'role': 'staff', 'company': 'StructraOS', 'phone': '+1 415 555 0102'},
    # clients
    {'email': 'nikk.martin@example.com',  'first_name': 'Nikk',  'last_name': 'Martin',  'role': 'client', 'company': 'RoCo Builders 2 LLC',     'phone': '+1 704 555 0201'},
    {'email': 'sarah.lee@example.com',    'first_name': 'Sarah', 'last_name': 'Lee',     'role': 'client', 'company': 'Consectetur Adipiscing',  'phone': '+1 480 555 0202'},
    {'email': 'james.cooper@example.com', 'first_name': 'James', 'last_name': 'Cooper',  'role': 'client', 'company': 'Nemo Enim Ipsam',         'phone': '+1 302 555 0203'},
    {'email': 'maria.gomez@example.com',  'first_name': 'Maria', 'last_name': 'Gomez',   'role': 'client', 'company': 'Gomez Home Group',        'phone': '+1 213 555 0204'},
]

DEMO_ZIPS = [
    ('28034', 'NC', 'Carolina Piedmont',  Decimal('1.0500')),
    ('45463', 'NJ', 'Northern New Jersey', Decimal('1.2200')),
    ('10299', 'DE', 'Coastal Delaware',    Decimal('1.0800')),
    ('90210', 'CA', 'Greater Los Angeles', Decimal('1.4500')),
    ('75201', 'TX', 'Dallas Metroplex',    Decimal('1.0200')),
    ('98101', 'WA', 'Puget Sound',         Decimal('1.3100')),
]

DEMO_PLANS = [
    {'name': 'Akron',     'description': 'Two-story modern farmhouse with board-and-batten accents.',          'base_cost': Decimal('450000.00'), 'square_footage': 2450, 'bedrooms': 4, 'bathrooms': Decimal('3.0'), 'stories': 2, 'garage_spaces': 2, 'region': 'Carolina Piedmont',  'zip_codes': ['28034','75201'], 'image_url': 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800'},
    {'name': 'Arlington', 'description': 'Classic Cape Cod with covered porch and dormer windows.',            'base_cost': Decimal('375000.00'), 'square_footage': 2050, 'bedrooms': 3, 'bathrooms': Decimal('2.5'), 'stories': 2, 'garage_spaces': 2, 'region': 'Northern New Jersey','zip_codes': ['45463','10299'], 'image_url': 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800'},
    {'name': 'Bellville', 'description': 'Single-story craftsman with open floorplan and three-car garage.',   'base_cost': Decimal('410000.00'), 'square_footage': 2200, 'bedrooms': 4, 'bathrooms': Decimal('2.5'), 'stories': 1, 'garage_spaces': 3, 'region': 'Coastal Delaware',   'zip_codes': ['10299','45463'], 'image_url': 'https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=800'},
    {'name': 'Cypress',   'description': 'Contemporary three-story townhome design with rooftop deck.',         'base_cost': Decimal('525000.00'), 'square_footage': 2800, 'bedrooms': 4, 'bathrooms': Decimal('3.5'), 'stories': 3, 'garage_spaces': 2, 'region': 'Greater Los Angeles','zip_codes': ['90210'],         'image_url': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'},
    {'name': 'Dover',     'description': 'Energy-efficient modern minimalist with passive solar design.',       'base_cost': Decimal('495000.00'), 'square_footage': 2350, 'bedrooms': 3, 'bathrooms': Decimal('2.5'), 'stories': 2, 'garage_spaces': 2, 'region': 'Puget Sound',        'zip_codes': ['98101'],         'image_url': 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'},
    {'name': 'Easton',    'description': 'Compact starter home with smart layout and finished bonus room.',     'base_cost': Decimal('289000.00'), 'square_footage': 1650, 'bedrooms': 3, 'bathrooms': Decimal('2.0'), 'stories': 1, 'garage_spaces': 1, 'region': 'Dallas Metroplex',   'zip_codes': ['75201','28034'], 'image_url': 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800'},
]

# Plan media (mirrors customer screens)
PLAN_MEDIA = {
    'Akron': {
        'exterior_images': ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900',
                            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900'],
        'interior_images': ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900',
                            'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900',
                            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900'],
        'pdf_layout_url': 'https://example.com/layouts/akron.pdf',
    },
    'Arlington': {
        'exterior_images': ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900'],
        'interior_images': ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900'],
        'pdf_layout_url': 'https://example.com/layouts/arlington.pdf',
    },
}

# Material collections (mirrors src/data/demo.js)
MATERIAL_DATA = {
    'exterior': [
        ('Black and White Collection', [
            ('Glacier White',                 '#F4F6F4', '',        'paint'),
            ('Charcoal',                      '#3a3a3a', '',        'shingle'),
            ('Black',                         '#1f1f1f', '',        'paint'),
            ('Tricorn Black',                 '#272727', 'SW 6258', 'paint'),
        ]),
        ('Cape Cod Collection', [
            ('Cape Cod Gray',                 '#bdc8bd', '',        'paint'),
            ('Mountain Fern (Board & Batten)','#7f917a', '',        'siding'),
            ('Natural Linen (Trim)',          '#ece7d6', '',        'trim'),
            ('Charcoal Timberline Shingles',  '#2e3236', '',        'shingle'),
            ('Olympic Range',                 '#525c4f', 'SW 7750', 'paint'),
            ('Weathered Wood Timberline',     '#5a5347', '',        'shingle'),
        ]),
        ('Juniper Ridge Collection', [
            ('Juniper Ridge B&B',             '#c2cbc1', '',        'siding'),
            ('Monteray Sand Siding',          '#7e8a76', '',        'siding'),
            ('Natural Linen',                 '#ece7d6', '',        'trim'),
        ]),
    ],
    'door': [
        ('Black and White Collection', [
            ('Sun Dried Tomato', '#7d2c2a', 'SW 7585', 'paint'),
            ('Secret Cove',      '#82a3a8', 'SW 9058', 'paint'),
        ]),
        ('Cape Cod Collection', [
            ('Olympic Range',    '#3f4a3f', 'SW 7750', 'paint'),
        ]),
        ('Juniper Ridge Collection', [
            ('Enduring Bronze',  '#544638', 'SW 7055', 'paint'),
        ]),
    ],
    'roof': [
        ('Maple Collection', [
            ('Weatherwood',      '#766b56', '', 'shingle'),
            ('Charcoal Grey',    '#3c3c3c', '', 'shingle'),
        ]),
    ],
}

# Akron line items (price breakdown — mirrors customer screens)
AKRON_LINE_ITEMS = [
    ('Appliances',                Decimal('1850.00'), 'Interior'),
    ('Plan Use Fee [1]',          Decimal('450.00'),  'Admin'),
    ('Plan Copies',               Decimal('100.00'),  'Admin'),
    ('Bath Hardware',             Decimal('495.00'),  'Interior'),
    ('Cabinets',                  Decimal('7299.00'), 'Interior'),
    ('Carpet',                    Decimal('490.00'),  'Interior'),
    ('Cleaning',                  Decimal('650.00'),  'General'),
    ('Countertops',               Decimal('1850.00'), 'Interior'),
    ('Deck / Patio',              Decimal('450.00'),  'Exterior'),
    ('Doors Exterior',            Decimal('100.00'),  'Exterior'),
    ('Driveways & Sidewalks',     Decimal('495.00'),  'Site'),
    ('Drywall',                   Decimal('7299.00'), 'Structure'),
    ('Dumpster',                  Decimal('490.00'),  'General'),
    ('Electrical - Rough-in',     Decimal('650.00'),  'Electrical'),
    ('Electrical - Temp Power',   Decimal('1850.00'), 'Electrical'),
    ('Electrical - Trim',         Decimal('450.00'),  'Electrical'),
    ('Electrical - Underground',  Decimal('100.00'),  'Electrical'),
    ('Electrical - Turnkey',      Decimal('495.00'),  'Electrical'),
    ('Engineering',               Decimal('7299.00'), 'Admin'),
    ('Fence',                     Decimal('490.00'),  'Site'),
    ('Fireplace - Hearth/Mantle', Decimal('650.00'),  'Interior'),
    ('Fireplace - Turnkey',       Decimal('1850.00'), 'Interior'),
    ('Footings',                  Decimal('450.00'),  'Structure'),
    ('Foundation - Labor',        Decimal('100.00'),  'Structure'),
    ('Foundation - Materials',    Decimal('495.00'),  'Structure'),
    ('Foundation - Turnkey',      Decimal('7299.00'), 'Structure'),
    ('Framing - Labor',           Decimal('490.00'),  'Structure'),
    ('Framing - Material',        Decimal('650.00'),  'Structure'),
]

# Plan name → cost-scaling factor for line items (so each plan has its own breakdown)
PLAN_SCALE = {
    'Akron': 1.00, 'Arlington': 0.83, 'Bellville': 0.91,
    'Cypress': 1.17, 'Dover': 1.10, 'Easton': 0.64,
}

# Notifications template — references plan name + client (resolved at seed time)
NOTIFICATION_TEMPLATES = [
    ('price',   'Price Updated',
     'Roof material changed to Premium Shingles. + $2,500 added to your total cost',
     'Nikk Martin', 'Akron'),
    ('success', 'Plan Submitted Successfully',
     'Akron plan has been submitted and is under review',
     'Nikk Martin', 'Akron'),
    ('action',  'Action Required',
     'Please complete your digital signature to proceed',
     'Nikk Martin', 'Arlington'),
    ('success', 'Plan Approved',
     'Cypress plan was approved. Construction can begin.',
     'Sarah Lee', 'Cypress'),
    ('price',   'Price Updated',
     'Door selection changed to Sun Dried Tomato. + $250 added.',
     'Maria Gomez', 'Easton'),
    ('action',  'Action Required',
     'Easton plan needs additional information for approval.',
     'Maria Gomez', 'Easton'),
]

# Project assignment: which plans live under which client/project
# (client_email, project_name, address, status, plan_names)
PROJECT_LAYOUT = [
    ('nikk.martin@example.com',  'RoCo Builders 2 LLC',     '5201 Park Place Dr, Dallas, NC 28034',     'active',    ['Akron', 'Arlington', 'Bellville']),
    ('sarah.lee@example.com',    'Consectetur Adipiscing',  '2464 Royal Ln, Mesa, NJ 45463',            'active',    ['Cypress']),
    ('james.cooper@example.com', 'Nemo Enim Ipsam',         '6391 Elgin St, Celina, DE 10299',          'completed', ['Dover']),
    ('maria.gomez@example.com',  'Gomez Home Group',        '1820 Sunset Blvd, Los Angeles, CA 90210',  'active',    ['Easton']),
]

# (category, name, price)
DEMO_UPGRADES = [
    ('roof',       'Premium Architectural Shingles',     Decimal('2500.00')),
    ('roof',       'Standing-Seam Metal Roof',           Decimal('8500.00')),
    ('siding',     'Hardie Board Siding Upgrade',         Decimal('4200.00')),
    ('siding',     'Natural Cedar Shake Accent',          Decimal('3100.00')),
    ('flooring',   'Wide-Plank White Oak Engineered',     Decimal('6800.00')),
    ('flooring',   'Heated Tile Flooring (Bathrooms)',    Decimal('2200.00')),
    ('doors',      'Custom Mahogany Front Door',          Decimal('1850.00')),
    ('doors',      'Black Aluminium Door Hardware Pkg',   Decimal('650.00')),
    ('windows',    'Triple-Pane Energy Star Windows',     Decimal('5400.00')),
    ('windows',    'Motorized Blinds Package',            Decimal('3800.00')),
    ('kitchen',    'Quartz Countertop Upgrade',           Decimal('4500.00')),
    ('kitchen',    'Smart Appliance Bundle',              Decimal('5900.00')),
    ('bathroom',   'Spa Walk-In Shower Conversion',       Decimal('3200.00')),
    ('bathroom',   'Double Vanity with LED Mirrors',      Decimal('2400.00')),
    ('hvac',       'Heat Pump + Smart Thermostat',        Decimal('4100.00')),
    ('electrical', 'Whole-Home Surge Protection',         Decimal('850.00')),
    ('plumbing',   'Tankless Water Heater',               Decimal('2800.00')),
    ('other',      'Solar Panel Pre-Wire',                Decimal('1200.00')),
]


class Command(BaseCommand):
    help = 'Seed realistic demo data for client demos.'

    def add_arguments(self, parser):
        parser.add_argument('--reset', action='store_true', help='Wipe demo data first.')

    @transaction.atomic
    def handle(self, *args, **opts):
        if opts['reset']:
            self.stdout.write(self.style.WARNING('Resetting demo data…'))
            self._wipe()

        users     = self._seed_users()
        zips      = self._seed_zips()
        versions  = self._seed_pricing_versions(users['admin'])
        plans     = self._seed_plans(users['admin'])
        upgrades  = self._seed_upgrades(plans)
        projects  = self._seed_projects(users, plans)
        self._link_plans_to_projects(plans, users)
        self._seed_line_items(plans)
        self._seed_materials()
        enquiries = self._seed_enquiries(projects, upgrades, users)
        self._seed_snapshots(enquiries, users['admin'])
        self._seed_notifications(users, enquiries)
        self._seed_audit(users['admin'], plans, projects)

        self.stdout.write(self.style.SUCCESS('\n✓ Demo data ready.'))
        self.stdout.write('\n  Logins (password: admin123 for all):')
        self.stdout.write('    admin  — admin@structraos.com')
        self.stdout.write('    staff  — sarah.staff@structraos.com, james.staff@structraos.com')
        self.stdout.write('    client — nikk.martin@example.com, sarah.lee@example.com,')
        self.stdout.write('             james.cooper@example.com, maria.gomez@example.com\n')

    # ── Helpers ──────────────────────────────────────────────────────────
    def _wipe(self):
        Notification.objects.all().delete()
        MaterialSwatch.objects.all().delete()
        MaterialCollection.objects.all().delete()
        LineItem.objects.all().delete()
        Snapshot.objects.all().delete()
        EnquirySelection.objects.all().delete()
        Enquiry.objects.all().delete()
        Project.objects.all().delete()
        Upgrade.objects.all().delete()
        HousePlan.objects.all().delete()
        ZipFactor.objects.all().delete()
        PricingVersion.objects.all().delete()
        AuditLog.objects.all().delete()
        # keep User accounts so login works

    def _seed_users(self):
        out = {'admin': None, 'staff': [], 'client': []}
        for u in DEMO_USERS:
            user, created = User.objects.get_or_create(
                email=u['email'],
                defaults={k: v for k, v in u.items() if k != 'email'},
            )
            if created or not user.has_usable_password():
                user.set_password('admin123')
                user.is_active = True
                if u['role'] == 'admin':
                    user.is_staff = True
                    user.is_superuser = True
                user.save()
            if u['role'] == 'admin':
                out['admin'] = user
            else:
                out[u['role']].append(user)
        self.stdout.write(f"  users:    {User.objects.count()}")
        return out

    def _seed_zips(self):
        objs = []
        for zc, st, region, mult in DEMO_ZIPS:
            obj, _ = ZipFactor.objects.get_or_create(
                zip_code=zc,
                defaults={'state': st, 'region_name': region, 'multiplier': mult, 'effective_from': date.today() - timedelta(days=180)},
            )
            objs.append(obj)
        self.stdout.write(f"  zips:     {ZipFactor.objects.count()}")
        return objs

    def _seed_pricing_versions(self, admin):
        if PricingVersion.objects.exists():
            self.stdout.write(f"  pricing:  {PricingVersion.objects.count()} (existing)")
            return list(PricingVersion.objects.all())

        versions = []
        for n, label, locked in [
            (1, 'Q1 2026 Baseline',     True),
            (2, 'Q2 2026 Materials Adjust', True),
            (3, 'Q3 2026 Active',       False),
        ]:
            v = PricingVersion.objects.create(
                version_no=n, label=label,
                data_json={'lumber_index': 1.04 + n*0.02, 'labor_index': 1.02 + n*0.01},
                locked=locked, locked_by=admin if locked else None,
                locked_at=timezone.now() if locked else None,
                created_by=admin,
                notes=f'Auto-seeded version {n}',
            )
            versions.append(v)
        self.stdout.write(f"  pricing:  {len(versions)}")
        return versions

    def _seed_plans(self, admin):
        plans = []
        for p in DEMO_PLANS:
            media = PLAN_MEDIA.get(p['name'], {})
            defaults = {**p, 'created_by': admin}
            defaults['exterior_images'] = media.get('exterior_images', [p.get('image_url', '')])
            defaults['interior_images'] = media.get('interior_images', [])
            defaults['pdf_layout_url']  = media.get('pdf_layout_url',  '')
            plan, created = HousePlan.objects.get_or_create(name=p['name'], defaults=defaults)
            # Backfill media on existing rows
            if not created:
                changed = False
                for f in ('exterior_images', 'interior_images', 'pdf_layout_url'):
                    if not getattr(plan, f) and defaults.get(f):
                        setattr(plan, f, defaults[f]); changed = True
                if changed: plan.save()
            plans.append(plan)
        self.stdout.write(f"  plans:    {HousePlan.objects.count()}")
        return plans

    def _link_plans_to_projects(self, plans, users):
        """After projects are seeded, attach the project FK on each HousePlan."""
        plans_by_name = {p.name: p for p in plans}
        for client_email, project_name, _addr, _status, plan_names in PROJECT_LAYOUT:
            project = Project.objects.filter(name=project_name).first()
            if not project:
                continue
            for pname in plan_names:
                p = plans_by_name.get(pname)
                if p and p.project_id != project.id:
                    p.project = project
                    p.save(update_fields=['project'])
        linked = HousePlan.objects.exclude(project__isnull=True).count()
        self.stdout.write(f"  plans linked to projects: {linked}")

    def _seed_line_items(self, plans):
        if LineItem.objects.exists():
            self.stdout.write(f"  line_items: {LineItem.objects.count()} (existing)")
            return
        n = 0
        for plan in plans:
            scale = Decimal(str(PLAN_SCALE.get(plan.name, 1.0)))
            for i, (name, amount, category) in enumerate(AKRON_LINE_ITEMS):
                LineItem.objects.create(
                    plan=plan, name=name,
                    amount=(amount * scale).quantize(Decimal('0.01')),
                    category=category, sort_order=i,
                )
                n += 1
        self.stdout.write(f"  line_items: {n}")

    def _seed_materials(self):
        if MaterialCollection.objects.exists():
            self.stdout.write(f"  materials: {MaterialCollection.objects.count()} collections (existing)")
            return
        c_total = s_total = 0
        for category, collections in MATERIAL_DATA.items():
            for ci, (cname, swatches) in enumerate(collections):
                col = MaterialCollection.objects.create(
                    category=category, name=cname, sort_order=ci,
                )
                c_total += 1
                for si, (sname, hex_, code, type_) in enumerate(swatches):
                    MaterialSwatch.objects.create(
                        collection=col, name=sname, hex=hex_,
                        code=code, type=type_, sort_order=si,
                    )
                    s_total += 1
        self.stdout.write(f"  materials: {c_total} collections, {s_total} swatches")

    def _seed_notifications(self, users, enquiries):
        if Notification.objects.exists():
            self.stdout.write(f"  notifications: {Notification.objects.count()} (existing)")
            return
        # Build email -> user map for clients
        clients_by_name = {f"{u.first_name} {u.last_name}": u for u in users['client']}
        # Map plan name → enquiry (pick the most recent for that plan)
        enq_by_plan = {}
        for e in enquiries:
            if e.project and e.project.plan:
                enq_by_plan.setdefault(e.project.plan.name, e)
        n = 0
        for type_, title, body, client_name, plan_name in NOTIFICATION_TEMPLATES:
            user = clients_by_name.get(client_name)
            if not user:
                continue
            Notification.objects.create(
                type=type_, title=title, body=body,
                recipient=user,
                enquiry=enq_by_plan.get(plan_name),
                is_read=(type_ != 'price' and type_ != 'action'),
            )
            n += 1
        self.stdout.write(f"  notifications: {n}")

    def _seed_upgrades(self, plans):
        if Upgrade.objects.exists():
            self.stdout.write(f"  upgrades: {Upgrade.objects.count()} (existing)")
            return list(Upgrade.objects.all())

        created = []
        for plan in plans:
            for i, (cat, name, price) in enumerate(DEMO_UPGRADES):
                # Each plan gets ~12 of the 18 upgrades
                if i % 3 == 0 and plan.name in ('Easton',):
                    continue
                u = Upgrade.objects.create(
                    plan=plan, category=cat, name=name,
                    price=price, sort_order=i,
                    description=f'{name} for the {plan.name} plan.',
                )
                created.append(u)
        self.stdout.write(f"  upgrades: {len(created)}")
        return created

    def _seed_projects(self, users, plans):
        """One project per client (matches PROJECT_LAYOUT). Each holds multiple plans via FK."""
        projects = []
        plans_by_name = {p.name: p for p in plans}
        clients_by_email = {u.email: u for u in users['client']}

        for i, (client_email, project_name, addr, status, plan_names) in enumerate(PROJECT_LAYOUT):
            client = clients_by_email.get(client_email)
            if not client:
                continue
            primary_plan = plans_by_name.get(plan_names[0]) if plan_names else None

            # Parse city/state/zip from the back of the address ("..., City, ST 12345")
            parts = [p.strip() for p in addr.split(',')]
            city  = parts[-2] if len(parts) >= 3 else ''
            state_zip = parts[-1].split() if parts else []
            state = state_zip[0] if state_zip else ''
            zc    = state_zip[1] if len(state_zip) > 1 else ''

            p, _ = Project.objects.get_or_create(
                client=client, name=project_name,
                defaults={
                    'plan': primary_plan,  # legacy "primary plan" — full list lives on HousePlan.project FK
                    'address': addr,
                    'city': city, 'state': state, 'zip_code': zc,
                    'status': status,
                    'assigned_staff': users['staff'][i % len(users['staff'])],
                    'budget': (primary_plan.base_cost if primary_plan else Decimal('0')) + Decimal(randint(2000, 12000)),
                    'notes': f'{project_name} — {len(plan_names)} plan(s).',
                },
            )
            projects.append(p)
        self.stdout.write(f"  projects: {Project.objects.count()}")
        return projects

    def _seed_enquiries(self, projects, upgrades, users):
        if Enquiry.objects.exists():
            self.stdout.write(f"  enquiries: {Enquiry.objects.count()} (existing)")
            return list(Enquiry.objects.all())

        statuses = ['submitted', 'under_review', 'approved', 'updated', 'submitted', 'approved', 'draft']
        enquiries = []
        now = timezone.now()
        for i, project in enumerate(projects):
            status = statuses[i % len(statuses)]
            submitted = now - timedelta(days=randint(2, 30))
            reviewed  = submitted + timedelta(days=randint(1, 4)) if status not in ('draft',) else None

            e = Enquiry.objects.create(
                project=project, status=status,
                submitted_at=submitted if status != 'draft' else None,
                reviewed_at=reviewed,
                reviewed_by=users['staff'][i % len(users['staff'])] if reviewed else None,
                notes=f'Client {project.client.first_name} would like to review {project.plan.name}.',
                staff_notes='Verified ZIP factor and base cost.' if reviewed else '',
                revision_count=1 if status == 'updated' else 0,
            )
            # Selections
            plan_upgrades = [u for u in upgrades if u.plan_id == project.plan_id]
            picks = sample(plan_upgrades, k=min(4, len(plan_upgrades))) if plan_upgrades else []
            EnquirySelection.objects.create(
                enquiry=e,
                upgrade_ids=[u.id for u in picks],
                addon_ids=[],
                custom_notes='Prefer matte black hardware throughout.',
                total_upgrades_cost=sum((u.price for u in picks), Decimal('0')),
            )
            enquiries.append(e)
        self.stdout.write(f"  enquiries: {len(enquiries)}")
        return enquiries

    def _seed_snapshots(self, enquiries, admin):
        if Snapshot.objects.exists():
            self.stdout.write(f"  snapshots: {Snapshot.objects.count()} (existing)")
            return

        count = 0
        for e in enquiries:
            if e.status != 'approved':
                continue
            zip_obj = ZipFactor.objects.filter(zip_code=e.project.zip_code).first()
            zip_factor = zip_obj.multiplier if zip_obj else Decimal('1.0000')
            sel = getattr(e, 'enquiryselection', None)
            upgrades_total = sel.total_upgrades_cost if sel else Decimal('0')
            base = e.project.plan.base_cost if e.project.plan else Decimal('0')
            final = (base * zip_factor) + upgrades_total

            Snapshot.objects.create(
                enquiry=e, locked_by=admin,
                config_json={
                    'plan': e.project.plan.name if e.project.plan else None,
                    'zip_code': e.project.zip_code,
                    'base_cost': str(base),
                    'upgrades_total': str(upgrades_total),
                    'selections': {
                        'Exterior': ['Glacier White', 'Charcoal'],
                        'Door':     ['Sun Dried Tomato SW 7585'],
                        'Roof':     ['Charcoal Timberline Shingles'],
                    },
                },
                final_price=final.quantize(Decimal('0.01')),
                zip_factor_used=zip_factor,
                version='v3-2026Q3',
                notes='Approved at sign-off.',
            )
            count += 1
        self.stdout.write(f"  snapshots: {count}")

    def _seed_audit(self, admin, plans, projects):
        if AuditLog.objects.exists():
            self.stdout.write(f"  audit:    {AuditLog.objects.count()} (existing)")
            return

        actions = [
            ('house_plans', plans[0].id, 'INSERT', None,                           {'name': 'Akron', 'base_cost': '450000'}),
            ('house_plans', plans[0].id, 'UPDATE', {'base_cost': '440000'},        {'base_cost': '450000'}),
            ('projects',    projects[0].id, 'INSERT', None,                        {'status': 'pending'}),
            ('projects',    projects[0].id, 'UPDATE', {'status': 'pending'},       {'status': 'active'}),
            ('house_plans', plans[2].id, 'INSERT', None,                           {'name': 'Bellville'}),
            ('projects',    projects[4].id, 'UPDATE', {'status': 'active'},        {'status': 'completed'}),
        ]
        for table, rec, action, before, after in actions:
            AuditLog.objects.create(
                user=admin, table_name=table, record_id=rec,
                action=action, before_json=before, after_json=after,
                ip_address='127.0.0.1',
            )
        self.stdout.write(f"  audit:    {AuditLog.objects.count()}")
