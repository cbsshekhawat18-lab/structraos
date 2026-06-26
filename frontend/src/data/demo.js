/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

/**
 * Single source of truth for the admin demo.
 * All entities use string IDs and reference each other via foreign keys
 * so every screen in the admin feels like real connected data.
 *
 * Mirrors the backend `seed_demo` management command.
 */

// ── Clients ─────────────────────────────────────────────────────────────────
export const CLIENTS = [
  { id: 'cl-nikk',   firstName: 'Nikk',  lastName: 'Martin',  email: 'nikk.martin@example.com',  phone: '+1 704 555 0201', company: 'RoCo Builders 2 LLC',    avatar: 'NM' },
  { id: 'cl-sarah',  firstName: 'Sarah', lastName: 'Lee',     email: 'sarah.lee@example.com',    phone: '+1 480 555 0202', company: 'Consectetur Adipiscing', avatar: 'SL' },
  { id: 'cl-james',  firstName: 'James', lastName: 'Cooper',  email: 'james.cooper@example.com', phone: '+1 302 555 0203', company: 'Nemo Enim Ipsam',        avatar: 'JC' },
  { id: 'cl-maria',  firstName: 'Maria', lastName: 'Gomez',   email: 'maria.gomez@example.com',  phone: '+1 213 555 0204', company: 'Gomez Home Group',       avatar: 'MG' },
]

// ── Staff ───────────────────────────────────────────────────────────────────
export const STAFF = [
  { id: 'st-sarah-m', firstName: 'Sarah', lastName: 'Mitchell', email: 'sarah.staff@structraos.com' },
  { id: 'st-james-r', firstName: 'James', lastName: 'Reed',     email: 'james.staff@structraos.com' },
]

// ── Projects (each project belongs to a client) ─────────────────────────────
export const PROJECTS = [
  { id: 'pj-roco',     name: 'RoCo Builders 2 LLC',    clientId: 'cl-nikk',   address: '5201 Park Place Dr, Dallas, NC 28034',     status: 'active',    staffId: 'st-sarah-m', createdAt: '2026-01-12' },
  { id: 'pj-consectetur', name: 'Consectetur Adipiscing', clientId: 'cl-sarah', address: '2464 Royal Ln, Mesa, NJ 45463',         status: 'active',    staffId: 'st-james-r', createdAt: '2026-02-04' },
  { id: 'pj-nemo',     name: 'Nemo Enim Ipsam',         clientId: 'cl-james', address: '6391 Elgin St, Celina, DE 10299',         status: 'completed', staffId: 'st-sarah-m', createdAt: '2025-11-19' },
  { id: 'pj-gomez',    name: 'Gomez Home Group',        clientId: 'cl-maria', address: '1820 Sunset Blvd, Los Angeles, CA 90210', status: 'active',    staffId: 'st-james-r', createdAt: '2026-03-02' },
]

// ── Plans (each plan belongs to a project) ──────────────────────────────────
const sampleCover = (i) => [
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900',
  'https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=900',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900',
  'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=900',
][i % 6]

export const PLANS = [
  { id: 'pl-akron',     name: 'Akron',     projectId: 'pj-roco',        baseCost: 450000, sqft: 2450, beds: 4, baths: 3.0, stories: 2, garage: 2, region: 'Carolina Piedmont',  cover: sampleCover(0), description: 'Two-story modern farmhouse with board-and-batten accents.' },
  { id: 'pl-arlington', name: 'Arlington', projectId: 'pj-roco',        baseCost: 375000, sqft: 2050, beds: 3, baths: 2.5, stories: 2, garage: 2, region: 'Northern New Jersey', cover: sampleCover(1), description: 'Classic Cape Cod with covered porch and dormer windows.' },
  { id: 'pl-bellville', name: 'Bellville', projectId: 'pj-roco',        baseCost: 410000, sqft: 2200, beds: 4, baths: 2.5, stories: 1, garage: 3, region: 'Coastal Delaware',    cover: sampleCover(2), description: 'Single-story craftsman with open floorplan and three-car garage.' },
  { id: 'pl-cypress',   name: 'Cypress',   projectId: 'pj-consectetur', baseCost: 525000, sqft: 2800, beds: 4, baths: 3.5, stories: 3, garage: 2, region: 'Greater Los Angeles', cover: sampleCover(3), description: 'Contemporary three-story townhome with rooftop deck.' },
  { id: 'pl-dover',     name: 'Dover',     projectId: 'pj-nemo',        baseCost: 495000, sqft: 2350, beds: 3, baths: 2.5, stories: 2, garage: 2, region: 'Puget Sound',         cover: sampleCover(4), description: 'Energy-efficient modern minimalist with passive solar design.' },
  { id: 'pl-easton',    name: 'Easton',    projectId: 'pj-gomez',       baseCost: 289000, sqft: 1650, beds: 3, baths: 2.0, stories: 1, garage: 1, region: 'Dallas Metroplex',    cover: sampleCover(5), description: 'Compact starter home with smart layout and finished bonus room.' },
]

// ── Material Collections (Exterior / Door / Roof) ───────────────────────────
export const MATERIALS = {
  exterior: [
    { id: 'ext-bw', name: 'Black and White Collection', swatches: [
      { id: 1, name: 'Glacier White',  hex: '#F4F6F4', code: '',        type: 'paint'   },
      { id: 2, name: 'Charcoal',       hex: '#3a3a3a', code: '',        type: 'shingle' },
      { id: 3, name: 'Black',          hex: '#1f1f1f', code: '',        type: 'paint'   },
      { id: 4, name: 'Tricorn Black',  hex: '#272727', code: 'SW 6258', type: 'paint'   },
    ]},
    { id: 'ext-cc', name: 'Cape Cod Collection', swatches: [
      { id: 5,  name: 'Cape Cod Gray',                 hex: '#bdc8bd', code: '',        type: 'paint'   },
      { id: 6,  name: 'Mountain Fern (Board & Batten)',hex: '#7f917a', code: '',        type: 'siding'  },
      { id: 7,  name: 'Natural Linen (Trim)',          hex: '#ece7d6', code: '',        type: 'trim'    },
      { id: 8,  name: 'Charcoal Timberline Shingles',  hex: '#2e3236', code: '',        type: 'shingle' },
      { id: 9,  name: 'Olympic Range',                 hex: '#525c4f', code: 'SW 7750', type: 'paint'   },
      { id: 10, name: 'Weathered Wood Timberline',     hex: '#5a5347', code: '',        type: 'shingle' },
    ]},
    { id: 'ext-jr', name: 'Juniper Ridge Collection', swatches: [
      { id: 11, name: 'Juniper Ridge B&B',     hex: '#c2cbc1', code: '', type: 'siding' },
      { id: 12, name: 'Monteray Sand Siding',  hex: '#7e8a76', code: '', type: 'siding' },
      { id: 13, name: 'Natural Linen',         hex: '#ece7d6', code: '', type: 'trim'   },
    ]},
  ],
  door: [
    { id: 'dr-bw', name: 'Black and White Collection', swatches: [
      { id: 14, name: 'Sun Dried Tomato', hex: '#7d2c2a', code: 'SW 7585', type: 'paint' },
      { id: 15, name: 'Secret Cove',      hex: '#82a3a8', code: 'SW 9058', type: 'paint' },
    ]},
    { id: 'dr-cc', name: 'Cape Cod Collection', swatches: [
      { id: 16, name: 'Olympic Range', hex: '#3f4a3f', code: 'SW 7750', type: 'paint' },
    ]},
    { id: 'dr-jr', name: 'Juniper Ridge Collection', swatches: [
      { id: 17, name: 'Enduring Bronze', hex: '#544638', code: 'SW 7055', type: 'paint' },
    ]},
  ],
  roof: [
    { id: 'rf-mp', name: 'Maple Collection', swatches: [
      { id: 18, name: 'Weatherwood',   hex: '#766b56', code: '', type: 'shingle' },
      { id: 19, name: 'Charcoal Grey', hex: '#3c3c3c', code: '', type: 'shingle' },
    ]},
  ],
}

// ── Line items per plan (price breakdown) ───────────────────────────────────
const AKRON_ITEMS = [
  { name: 'Appliances',                amount: 1850,  category: 'Interior'   },
  { name: 'Plan Use Fee [1]',          amount: 450,   category: 'Admin'      },
  { name: 'Plan Copies',               amount: 100,   category: 'Admin'      },
  { name: 'Bath Hardware',             amount: 495,   category: 'Interior'   },
  { name: 'Cabinets',                  amount: 7299,  category: 'Interior'   },
  { name: 'Carpet',                    amount: 490,   category: 'Interior'   },
  { name: 'Cleaning',                  amount: 650,   category: 'General'    },
  { name: 'Countertops',               amount: 1850,  category: 'Interior'   },
  { name: 'Deck / Patio',              amount: 450,   category: 'Exterior'   },
  { name: 'Doors Exterior',            amount: 100,   category: 'Exterior'   },
  { name: 'Driveways & Sidewalks',     amount: 495,   category: 'Site'       },
  { name: 'Drywall',                   amount: 7299,  category: 'Structure'  },
  { name: 'Dumpster',                  amount: 490,   category: 'General'    },
  { name: 'Electrical - Rough-in',     amount: 650,   category: 'Electrical' },
  { name: 'Electrical - Temp Power',   amount: 1850,  category: 'Electrical' },
  { name: 'Electrical - Trim',         amount: 450,   category: 'Electrical' },
  { name: 'Electrical - Underground',  amount: 100,   category: 'Electrical' },
  { name: 'Electrical - Turnkey',      amount: 495,   category: 'Electrical' },
  { name: 'Engineering',               amount: 7299,  category: 'Admin'      },
  { name: 'Fence',                     amount: 490,   category: 'Site'       },
  { name: 'Fireplace - Hearth/Mantle', amount: 650,   category: 'Interior'   },
  { name: 'Fireplace - Turnkey',       amount: 1850,  category: 'Interior'   },
  { name: 'Footings',                  amount: 450,   category: 'Structure'  },
  { name: 'Foundation - Labor',        amount: 100,   category: 'Structure'  },
  { name: 'Foundation - Materials',    amount: 495,   category: 'Structure'  },
  { name: 'Foundation - Turnkey',      amount: 7299,  category: 'Structure'  },
  { name: 'Framing - Labor',           amount: 490,   category: 'Structure'  },
  { name: 'Framing - Material',        amount: 650,   category: 'Structure'  },
]

// Per-plan line items — Akron is detailed; others are derived/proportional so each plan looks real
const scale = (factor) => AKRON_ITEMS.map((it, i) => ({
  ...it, amount: Math.round(it.amount * factor),
}))

export const LINE_ITEMS = {
  'pl-akron':     AKRON_ITEMS.map((it, i) => ({ id: `li-akron-${i}`, planId: 'pl-akron', ...it })),
  'pl-arlington': scale(0.83).map((it, i) => ({ id: `li-arlington-${i}`, planId: 'pl-arlington', ...it })),
  'pl-bellville': scale(0.91).map((it, i) => ({ id: `li-bellville-${i}`, planId: 'pl-bellville', ...it })),
  'pl-cypress':   scale(1.17).map((it, i) => ({ id: `li-cypress-${i}`,   planId: 'pl-cypress',   ...it })),
  'pl-dover':     scale(1.10).map((it, i) => ({ id: `li-dover-${i}`,     planId: 'pl-dover',     ...it })),
  'pl-easton':    scale(0.64).map((it, i) => ({ id: `li-easton-${i}`,    planId: 'pl-easton',    ...it })),
}

// ── Upgrades catalog (reused per plan) ──────────────────────────────────────
const UPGRADE_TEMPLATE = [
  { category: 'roof',       name: 'Premium Architectural Shingles', description: 'Upgraded layered architectural shingles with 30-year warranty.', price: 2500 },
  { category: 'roof',       name: 'Standing-Seam Metal Roof',       description: 'Lifetime metal roofing system in matte black or charcoal.',     price: 8500 },
  { category: 'siding',     name: 'Hardie Board Siding Upgrade',    description: 'Fiber-cement Hardie board with factory color finish.',          price: 4200 },
  { category: 'siding',     name: 'Natural Cedar Shake Accent',     description: 'Western red cedar shake accents on gables and entry.',         price: 3100 },
  { category: 'flooring',   name: 'Wide-Plank White Oak Engineered',description: '7" wide-plank engineered hardwood throughout main level.',     price: 6800 },
  { category: 'flooring',   name: 'Heated Tile Flooring (Bathrooms)', description: 'Electric in-floor heat in primary and guest bathrooms.',     price: 2200 },
  { category: 'doors',      name: 'Custom Mahogany Front Door',     description: "Solid mahogany 8' entry door with sidelights.",                price: 1850 },
  { category: 'doors',      name: 'Black Aluminium Hardware Pkg',   description: 'Matte black hardware on every interior and exterior door.',    price: 650  },
  { category: 'windows',    name: 'Triple-Pane Energy Star Windows', description: 'Upgrade to triple-pane low-E coated windows.',                price: 5400 },
  { category: 'windows',    name: 'Motorized Blinds Package',       description: 'Smart motorized blinds in living and primary suite.',          price: 3800 },
  { category: 'kitchen',    name: 'Quartz Countertop Upgrade',      description: 'Premium quartz on island and perimeter counters.',             price: 4500 },
  { category: 'kitchen',    name: 'Smart Appliance Bundle',         description: 'Wi-Fi connected fridge, range, dishwasher, microwave.',        price: 5900 },
  { category: 'bathroom',   name: 'Spa Walk-In Shower',             description: 'Frameless glass walk-in with dual shower heads.',              price: 3200 },
  { category: 'bathroom',   name: 'Double Vanity + LED Mirrors',    description: 'Custom double vanity with backlit anti-fog mirrors.',          price: 2400 },
  { category: 'hvac',       name: 'Heat Pump + Smart Thermostat',   description: 'Variable-speed heat pump with Nest learning thermostat.',      price: 4100 },
  { category: 'electrical', name: 'Whole-Home Surge Protection',    description: 'Panel-mounted whole-home surge protector.',                    price: 850  },
  { category: 'plumbing',   name: 'Tankless Water Heater',          description: 'Gas tankless on-demand hot water heater.',                     price: 2800 },
  { category: 'other',      name: 'Solar Panel Pre-Wire',           description: 'Conduit and panel space reserved for future solar.',           price: 1200 },
]

export const UPGRADES = PLANS.reduce((acc, p, pi) => {
  acc[p.id] = UPGRADE_TEMPLATE.map((u, i) => ({
    id: `up-${p.id}-${i + 1}`,
    planId: p.id,
    ...u,
    is_active: !(pi === 5 && i % 3 === 0),  // Easton has fewer active
    sort_order: i,
  }))
  return acc
}, {})

// ── Submissions (each refers to a real plan + project + client) ────────────
export const SUBMISSIONS = [
  {
    id: 'SUB-1042', planId: 'pl-akron', clientId: 'cl-nikk',
    submittedAt: '2026-04-14',
    estimatedCost: 450000, addOns: 2500, total: 452500,
    status: 'submitted',
    signature: 'Nikk Martin',
    selections: {
      Exterior: ['Glacier White', 'Charcoal'],
      Windows:  ['Black Aluminium'],
      Door:     ['Sun Dried Tomato SW 7585'],
      Roof:     ['Charcoal Timberline Shingles'],
    },
    chosenUpgradeIds: ['up-pl-akron-1', 'up-pl-akron-7', 'up-pl-akron-11'],
  },
  {
    id: 'SUB-1041', planId: 'pl-arlington', clientId: 'cl-nikk',
    submittedAt: '2026-04-12',
    estimatedCost: 311250, addOns: 0, total: 311250,
    status: 'under_review',
    signature: 'Nikk Martin',
    selections: {
      Exterior: ['Cape Cod Gray', 'Mountain Fern Board & Batten'],
      Windows:  ['White Vinyl'],
      Door:     ['Olympic Range SW 7750'],
      Roof:     ['Weatherwood'],
    },
    chosenUpgradeIds: ['up-pl-arlington-3', 'up-pl-arlington-5'],
  },
  {
    id: 'SUB-1040', planId: 'pl-cypress', clientId: 'cl-sarah',
    submittedAt: '2026-04-08',
    estimatedCost: 525000, addOns: 5200, total: 530200,
    status: 'approved',
    signature: 'Sarah Lee',
    selections: {
      Exterior: ['Tricorn Black', 'Hardie Board'],
      Windows:  ['Triple-Pane Black Aluminium'],
      Door:     ['Enduring Bronze SW 7055'],
      Roof:     ['Standing-Seam Metal'],
    },
    chosenUpgradeIds: ['up-pl-cypress-2', 'up-pl-cypress-9', 'up-pl-cypress-12', 'up-pl-cypress-15'],
  },
  {
    id: 'SUB-1039', planId: 'pl-dover', clientId: 'cl-james',
    submittedAt: '2026-04-03',
    estimatedCost: 495000, addOns: 1200, total: 496200,
    status: 'approved',
    signature: 'James Cooper',
    selections: {
      Exterior: ['Glacier White'],
      Windows:  ['Black Aluminium'],
      Door:     ['Secret Cove SW 9058'],
      Roof:     ['Charcoal Grey'],
    },
    chosenUpgradeIds: ['up-pl-dover-15', 'up-pl-dover-17'],
  },
  {
    id: 'SUB-1038', planId: 'pl-easton', clientId: 'cl-maria',
    submittedAt: '2026-03-28',
    estimatedCost: 184960, addOns: 800, total: 185760,
    status: 'action_required',
    signature: 'Maria Gomez',
    selections: {
      Exterior: ['Cape Cod Gray'],
      Windows:  ['White Vinyl'],
      Door:     ['Sun Dried Tomato SW 7585'],
      Roof:     ['Weatherwood'],
    },
    chosenUpgradeIds: ['up-pl-easton-7'],
  },
  {
    id: 'SUB-1037', planId: 'pl-bellville', clientId: 'cl-nikk',
    submittedAt: '2026-03-22',
    estimatedCost: 410000, addOns: 0, total: 410000,
    status: 'submitted',
    signature: 'Nikk Martin',
    selections: {
      Exterior: ['Mountain Fern Board & Batten'],
      Windows:  ['Black Aluminium'],
      Door:     ['Olympic Range SW 7750'],
      Roof:     ['Charcoal'],
    },
    chosenUpgradeIds: ['up-pl-bellville-1'],
  },
]

// ── Notifications (reference real submissions/clients) ──────────────────────
export const NOTIFICATIONS = [
  { id: 1, type: 'price',   title: 'Price Updated',
    body: 'Roof material changed to Premium Shingles. + $2,500 added to your total cost',
    submissionId: 'SUB-1042', clientId: 'cl-nikk',
    timestamp: '2026-04-14T15:42:00', read: false },
  { id: 2, type: 'success', title: 'Plan Submitted Successfully',
    body: 'Akron plan submitted and is under review',
    submissionId: 'SUB-1042', clientId: 'cl-nikk',
    timestamp: '2026-04-14T14:45:00', read: false },
  { id: 3, type: 'action',  title: 'Action Required',
    body: 'Please complete your digital signature to proceed',
    submissionId: 'SUB-1041', clientId: 'cl-nikk',
    timestamp: '2026-04-13T09:00:00', read: true },
  { id: 4, type: 'success', title: 'Plan Approved',
    body: 'Cypress plan was approved. Construction can begin.',
    submissionId: 'SUB-1040', clientId: 'cl-sarah',
    timestamp: '2026-04-09T11:00:00', read: true },
  { id: 5, type: 'price',   title: 'Price Updated',
    body: 'Door selection changed to Sun Dried Tomato. + $250 added.',
    submissionId: 'SUB-1038', clientId: 'cl-maria',
    timestamp: '2026-04-04T13:15:00', read: true },
  { id: 6, type: 'action',  title: 'Action Required',
    body: 'Easton plan needs additional information for approval.',
    submissionId: 'SUB-1038', clientId: 'cl-maria',
    timestamp: '2026-03-29T08:10:00', read: false },
]

// ── Helpers (selectors) ─────────────────────────────────────────────────────
export const findClient   = (id) => CLIENTS.find((c) => c.id === id)
export const findStaff    = (id) => STAFF.find((s) => s.id === id)
export const findProject  = (id) => PROJECTS.find((p) => p.id === id)
export const findPlan     = (id) => PLANS.find((p) => p.id === id)
export const plansForProject = (projectId) => PLANS.filter((p) => p.projectId === projectId)
export const projectForPlan  = (planId) => {
  const pl = findPlan(planId)
  return pl ? findProject(pl.projectId) : null
}
export const clientForPlan = (planId) => {
  const pj = projectForPlan(planId)
  return pj ? findClient(pj.clientId) : null
}
export const submissionsForPlan   = (planId)   => SUBMISSIONS.filter((s) => s.planId === planId)
export const submissionsForClient = (clientId) => SUBMISSIONS.filter((s) => s.clientId === clientId)
export const notificationsForClient = (clientId) => NOTIFICATIONS.filter((n) => n.clientId === clientId)

export const fmt$    = (n) => '$' + Number(n).toLocaleString('en-US')
export const fmt$$   = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default {
  CLIENTS, STAFF, PROJECTS, PLANS, MATERIALS, LINE_ITEMS, UPGRADES, SUBMISSIONS, NOTIFICATIONS,
  findClient, findStaff, findProject, findPlan,
  plansForProject, projectForPlan, clientForPlan,
  submissionsForPlan, submissionsForClient, notificationsForClient,
  fmt$, fmt$$, fmtDate,
}
