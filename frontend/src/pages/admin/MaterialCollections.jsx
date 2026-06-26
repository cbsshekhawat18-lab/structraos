/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useState, useEffect, useCallback } from 'react'
import { materialsApi } from '../../api/materialsApi'
import { CSpinner, CAlert } from '@coreui/react'
import {
  CCard, CCardBody, CCardHeader, CButton, CFormInput, CFormLabel,
  CFormSelect, CForm, CRow, CCol, CBadge, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CInputGroup, CInputGroupText,
  CNav, CNavItem, CNavLink, CTabContent, CTabPane,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilPlus, cilPencil, cilTrash, cilSearch, cilColorPalette,
  cilHome, cilDoor, cilLayers, cilCheckCircle, cilImage, cilCloudUpload,
} from '@coreui/icons'
import { useForm } from 'react-hook-form'

// ── Category metadata ───────────────────────────────────────────────────────
const CATEGORIES = [
  { key: 'exterior', label: 'Exterior',     icon: cilHome,    accent: '#9EB5A8' },
  { key: 'door',     label: 'Door',         icon: cilDoor,    accent: '#b08368' },
  { key: 'roof',     label: 'Roof',         icon: cilLayers,  accent: '#39414D' },
]

// Normalize an API swatch to the camelCase shape this page expects
const swatchUI = (s) => ({
  ...s,
  imageUrl: s.image_url || s.imageUrl || '',
})
const swatchAPI = (s) => ({
  name: s.name, hex: s.hex || '', code: s.code || '', type: s.type || 'paint',
  image_url: s.imageUrl || s.image_url || '',
})

// ── Single swatch tile ──────────────────────────────────────────────────────
const SwatchTile = ({ swatch, accent, onEdit, onDelete }) => {
  const url = swatch.imageUrl || swatch.image_url
  const chipStyle = url
    ? { backgroundImage: `url(${url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: swatch.hex }
  return (
    <div className="material-swatch">
      <div className="material-swatch__chip" style={chipStyle}>
        <div className="material-swatch__check" style={{ background: accent }}>
          <CIcon icon={cilCheckCircle} style={{ width: 12, height: 12, color: '#fff' }} />
        </div>
        <div className="material-swatch__actions">
          <button className="material-swatch__icon-btn" onClick={() => onEdit(swatch)} title="Edit">
            <CIcon icon={cilPencil} style={{ width: 11, height: 11 }} />
          </button>
          <button className="material-swatch__icon-btn material-swatch__icon-btn--danger" onClick={() => onDelete(swatch)} title="Delete">
            <CIcon icon={cilTrash} style={{ width: 11, height: 11 }} />
          </button>
        </div>
      </div>
      <div className="material-swatch__meta">
        <div className="material-swatch__name">{swatch.name}</div>
        {swatch.code && <div className="material-swatch__code">{swatch.code}</div>}
        <CBadge color="light" textColor="dark" className="material-swatch__type">{swatch.type}</CBadge>
      </div>
    </div>
  )
}

// ── Collection card ─────────────────────────────────────────────────────────
const CollectionCard = ({ collection, accent, onAddSwatch, onRenameCollection, onDeleteCollection, onEditSwatch, onDeleteSwatch }) => (
  <CCard className="collection-card mb-4">
    <div className="collection-card__halo" style={{ background: `radial-gradient(circle at top right, ${accent}33, transparent 60%)` }} />
    <CCardHeader className="collection-card__header">
      <div className="d-flex align-items-center gap-2">
        <span className="collection-card__dot" style={{ background: accent }} />
        <strong style={{ fontSize: 14 }}>{collection.name}</strong>
        <CBadge color="light" textColor="dark" style={{ fontWeight: 600 }}>{collection.swatches.length}</CBadge>
      </div>
      <div className="d-flex gap-1">
        <CButton size="sm" variant="ghost" color="secondary" onClick={() => onRenameCollection(collection)}>
          <CIcon icon={cilPencil} style={{ width: 13 }} />
        </CButton>
        <CButton size="sm" variant="ghost" color="danger" onClick={() => onDeleteCollection(collection)}>
          <CIcon icon={cilTrash} style={{ width: 13 }} />
        </CButton>
      </div>
    </CCardHeader>
    <CCardBody>
      <div className="material-swatch-grid">
        {collection.swatches.map((sw) => (
          <SwatchTile key={sw.id} swatch={sw} accent={accent} onEdit={onEditSwatch} onDelete={onDeleteSwatch} />
        ))}
        <button className="material-swatch material-swatch--add" onClick={() => onAddSwatch(collection)}>
          <div className="material-swatch__chip material-swatch__chip--add">
            <CIcon icon={cilPlus} style={{ width: 18, height: 18, color: 'var(--sbg-sage-dark)' }} />
          </div>
          <div className="material-swatch__meta text-center">
            <div className="material-swatch__name" style={{ color: 'var(--sbg-sage-dark)' }}>Add Swatch</div>
          </div>
        </button>
      </div>
    </CCardBody>
  </CCard>
)

// ── Main page ───────────────────────────────────────────────────────────────
export default function MaterialCollections() {
  const [data, setData] = useState({ exterior: [], door: [], roof: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeCat, setActiveCat] = useState('exterior')
  const [search, setSearch] = useState('')

  const [swatchModal, setSwatchModal] = useState(null)   // { collection, swatch?: {} }
  const [collectionModal, setCollectionModal] = useState(null) // { existing?: {} } | null
  const [swatchMode, setSwatchMode] = useState('color')  // 'color' | 'image'

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm()
  const { register: regCol, handleSubmit: handleSubmitCol, reset: resetCol, formState: { errors: errCol } } = useForm()

  // Fetch all collections from API and group by category
  const reload = useCallback(async () => {
    setError('')
    try {
      const res = await materialsApi.getCollections({ page_size: 100 })
      const list = res.data.results || res.data
      const grouped = { exterior: [], door: [], roof: [] }
      list.forEach((c) => {
        const bucket = grouped[c.category] || (grouped[c.category] = [])
        bucket.push({
          id: c.id,
          name: c.name,
          category: c.category,
          swatches: (c.swatches || []).map(swatchUI),
        })
      })
      setData(grouped)
    } catch (e) {
      setError(e.response?.data?.detail || 'Failed to load materials.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { reload() }, [reload])

  const accent = CATEGORIES.find((c) => c.key === activeCat).accent

  // Filter collections by search
  const collections = (data[activeCat] || []).map((c) => ({
    ...c,
    swatches: c.swatches.filter((sw) =>
      !search || sw.name.toLowerCase().includes(search.toLowerCase()) ||
      sw.code?.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((c) => !search || c.swatches.length > 0)

  const totalSwatches = (data[activeCat] || []).reduce((acc, c) => acc + c.swatches.length, 0)

  // ── Swatch CRUD ─────────────────────────────────────────────────────
  const openAddSwatch = (collection) => {
    reset({ name: '', hex: '#cccccc', code: '', type: 'paint', imageUrl: '' })
    setSwatchMode('color')
    setSwatchModal({ collection, swatch: null })
  }
  const openEditSwatch = (swatch) => {
    const collection = data[activeCat].find((c) => c.swatches.some((s) => s.id === swatch.id))
    reset({ name: swatch.name, hex: swatch.hex || '#cccccc', code: swatch.code || '', type: swatch.type, imageUrl: swatch.imageUrl || '' })
    setSwatchMode(swatch.imageUrl ? 'image' : 'color')
    setSwatchModal({ collection, swatch })
  }
  const handleImageUpload = (file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { alert('Image must be under 5MB'); return }
    const reader = new FileReader()
    reader.onload = () => setValue('imageUrl', reader.result)
    reader.readAsDataURL(file)
  }
  const saveSwatch = async (form) => {
    const { collection, swatch } = swatchModal
    const merged = { ...form, hex: swatchMode === 'color' ? form.hex : '', imageUrl: swatchMode === 'image' ? form.imageUrl : '' }
    const payload = { ...swatchAPI(merged), collection: collection.id }
    try {
      if (swatch) await materialsApi.updateSwatch(swatch.id, payload)
      else        await materialsApi.createSwatch(payload)
      setSwatchModal(null)
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to save swatch.') }
  }
  const deleteSwatch = async (swatch) => {
    try {
      await materialsApi.deleteSwatch(swatch.id)
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to delete swatch.') }
  }

  // ── Collection CRUD ─────────────────────────────────────────────────
  const openAddCollection = () => { resetCol({ name: '' }); setCollectionModal({ existing: null }) }
  const openRenameCollection = (existing) => { resetCol({ name: existing.name }); setCollectionModal({ existing }) }
  const saveCollection = async (form) => {
    try {
      if (collectionModal.existing) {
        await materialsApi.updateCollection(collectionModal.existing.id, { name: form.name })
      } else {
        await materialsApi.createCollection({ name: form.name, category: activeCat })
      }
      setCollectionModal(null)
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to save collection.') }
  }
  const deleteCollection = async (collection) => {
    if (!confirm(`Delete "${collection.name}" and all its swatches?`)) return
    try {
      await materialsApi.deleteCollection(collection.id)
      reload()
    } catch (e) { alert(e.response?.data?.detail || 'Failed to delete collection.') }
  }

  if (loading) return <div className="d-flex justify-content-center py-5"><CSpinner color="primary" /></div>

  return (
    <>
      {error && <CAlert color="danger" className="mb-3">{error}</CAlert>}
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="d-flex align-items-start justify-content-between mb-4 flex-wrap gap-3">
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <div style={{ width:3, height:24, borderRadius:99, background: accent }} />
            <h4 style={{ margin:0, fontWeight:800, fontSize:'1.3rem', color:'var(--sbg-charcoal)', letterSpacing:-0.3 }}>
              Material Collections
            </h4>
          </div>
          <p style={{ margin:0, fontSize:'0.8125rem', color:'var(--sbg-muted)', paddingLeft:13 }}>
            Curate exterior, door, and roof palettes available to clients during plan configuration.
          </p>
        </div>
        <div className="d-flex gap-2">
          <CInputGroup style={{ width: 240 }}>
            <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
            <CFormInput placeholder="Search swatches..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </CInputGroup>
          <CButton color="primary" onClick={openAddCollection}>
            <CIcon icon={cilPlus} className="me-1" /> Collection
          </CButton>
        </div>
      </div>

      {/* ── Category tabs (futuristic pill nav) ─────────────────────── */}
      <div className="material-tabs mb-4">
        {CATEGORIES.map((cat) => {
          const count = (data[cat.key] || []).reduce((a, c) => a + c.swatches.length, 0)
          const active = activeCat === cat.key
          return (
            <button
              key={cat.key}
              className={`material-tab${active ? ' material-tab--active' : ''}`}
              onClick={() => setActiveCat(cat.key)}
              style={active ? { '--tab-accent': cat.accent } : {}}
            >
              <span className="material-tab__icon" style={{ background: active ? cat.accent : 'var(--sbg-sage-xlight)' }}>
                <CIcon icon={cat.icon} style={{ width: 14, height: 14, color: active ? '#fff' : 'var(--sbg-sage-dark)' }} />
              </span>
              <span className="material-tab__label">{cat.label}</span>
              <span className="material-tab__count">{count}</span>
            </button>
          )
        })}
        <div style={{ marginLeft: 'auto', alignSelf: 'center', fontSize: 12, color: 'var(--sbg-muted)' }}>
          {totalSwatches} swatches in <strong style={{ color: 'var(--sbg-charcoal)' }}>{CATEGORIES.find(c => c.key === activeCat).label}</strong>
        </div>
      </div>

      {/* ── Collection grid ─────────────────────────────────────────── */}
      {collections.length === 0 ? (
        <CCard><CCardBody className="text-center py-5">
          <div style={{ fontSize: 36, opacity: 0.2, marginBottom: 8 }}>🎨</div>
          <p className="text-muted mb-0">No collections yet. Add your first to begin.</p>
        </CCardBody></CCard>
      ) : (
        collections.map((c) => (
          <CollectionCard
            key={c.id}
            collection={c}
            accent={accent}
            onAddSwatch={openAddSwatch}
            onRenameCollection={openRenameCollection}
            onDeleteCollection={deleteCollection}
            onEditSwatch={openEditSwatch}
            onDeleteSwatch={deleteSwatch}
          />
        ))
      )}

      {/* ── Swatch modal ────────────────────────────────────────────── */}
      <CModal visible={!!swatchModal} onClose={() => setSwatchModal(null)} alignment="center">
        <CModalHeader>
          <CModalTitle>{swatchModal?.swatch ? 'Edit Swatch' : 'Add Swatch'}</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmit(saveSwatch)}>
          <CModalBody>
            <div className="text-muted small mb-3">
              Collection: <strong>{swatchModal?.collection.name}</strong>
            </div>

            {/* Color vs Image toggle */}
            <div className="mb-3">
              <CFormLabel>Source</CFormLabel>
              <div>
                <div className="seg-toggle">
                  <button type="button"
                    className={`seg-toggle__btn${swatchMode === 'color' ? ' seg-toggle__btn--active' : ''}`}
                    onClick={() => setSwatchMode('color')}>
                    <CIcon icon={cilColorPalette} style={{ width: 13 }} /> Color
                  </button>
                  <button type="button"
                    className={`seg-toggle__btn${swatchMode === 'image' ? ' seg-toggle__btn--active' : ''}`}
                    onClick={() => setSwatchMode('image')}>
                    <CIcon icon={cilImage} style={{ width: 13 }} /> Image
                  </button>
                </div>
              </div>
            </div>

            {/* Live preview + source input */}
            <div className="d-flex gap-3 mb-3 align-items-center">
              <div className="swatch-preview" style={
                swatchMode === 'image' && watch('imageUrl')
                  ? { backgroundImage: `url(${watch('imageUrl')})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                  : { background: watch('hex') || '#cccccc' }
              } />
              <div className="flex-fill">
                {swatchMode === 'color' ? (
                  <>
                    <CFormLabel>Pick color</CFormLabel>
                    <div className="d-flex gap-2 align-items-center">
                      <CFormInput type="color" {...register('hex')} style={{ height: 38, width: 60, padding: 4 }} />
                      <CFormInput type="text" {...register('hex')} placeholder="#cccccc" style={{ height: 38 }} />
                    </div>
                  </>
                ) : (
                  <>
                    <CFormLabel>Upload image</CFormLabel>
                    <label className="dz-mini">
                      <input type="file" accept="image/*" hidden
                        onChange={(e) => handleImageUpload(e.target.files?.[0])} />
                      <CIcon icon={cilCloudUpload} style={{ width: 16, marginRight: 8 }} />
                      {watch('imageUrl') ? 'Replace image' : 'Choose image (PNG/JPG, max 5MB)'}
                    </label>
                    {watch('imageUrl') && (
                      <button type="button" className="dz-mini-clear"
                        onClick={() => setValue('imageUrl', '')}>
                        Clear image
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="mb-3">
              <CFormLabel>Name *</CFormLabel>
              <CFormInput {...register('name', { required: true })} invalid={!!errors.name}
                placeholder="e.g., Glacier White" />
            </div>
            <CRow>
              <CCol md={6}>
                <CFormLabel>SW / Spec Code</CFormLabel>
                <CFormInput {...register('code')} placeholder="SW 7585" />
              </CCol>
              <CCol md={6}>
                <CFormLabel>Type</CFormLabel>
                <CFormSelect {...register('type')}>
                  <option value="paint">Paint</option>
                  <option value="siding">Siding</option>
                  <option value="trim">Trim</option>
                  <option value="shingle">Shingle</option>
                  <option value="brick">Brick</option>
                  <option value="stone">Stone</option>
                </CFormSelect>
              </CCol>
            </CRow>
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" variant="outline" onClick={() => setSwatchModal(null)}>Cancel</CButton>
            <CButton color="primary" type="submit">{swatchModal?.swatch ? 'Update' : 'Add'} Swatch</CButton>
          </CModalFooter>
        </CForm>
      </CModal>

      {/* ── Collection modal ────────────────────────────────────────── */}
      <CModal visible={!!collectionModal} onClose={() => setCollectionModal(null)} alignment="center">
        <CModalHeader>
          <CModalTitle>{collectionModal?.existing ? 'Rename Collection' : 'New Collection'}</CModalTitle>
        </CModalHeader>
        <CForm onSubmit={handleSubmitCol(saveCollection)}>
          <CModalBody>
            <CFormLabel>Collection Name *</CFormLabel>
            <CFormInput {...regCol('name', { required: true })} invalid={!!errCol.name}
              placeholder="e.g., Cape Cod Collection" />
          </CModalBody>
          <CModalFooter>
            <CButton color="secondary" variant="outline" onClick={() => setCollectionModal(null)}>Cancel</CButton>
            <CButton color="primary" type="submit">{collectionModal?.existing ? 'Save' : 'Create'}</CButton>
          </CModalFooter>
        </CForm>
      </CModal>
    </>
  )
}
