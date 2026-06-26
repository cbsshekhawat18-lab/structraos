/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CCard, CCardBody, CCardHeader, CCardFooter,
  CButton, CTable, CTableHead, CTableRow, CTableHeaderCell,
  CTableBody, CTableDataCell, CForm, CFormInput, CFormLabel,
  CFormTextarea, CFormCheck, CSpinner, CBadge,
  CInputGroup, CInputGroupText, CRow, CCol, CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilPencil, cilTrash, cilSearch, cilArrowLeft, cilWarning } from '@coreui/icons'
import { useForm } from 'react-hook-form'
import FileDropzone from '../../components/FileDropzone'
import {
  fetchPlans, createPlan, updatePlan, deletePlan,
  selectPlans, selectPlansLoading, selectPlansMeta,
} from '../../store/plansSlice'
import { showSnack } from '../../store/uiSlice'

export default function Plans() {
  const dispatch = useDispatch()
  const plans = useSelector(selectPlans)
  const isLoading = useSelector(selectPlansLoading)
  const meta = useSelector(selectPlansMeta)

  const [view, setView] = useState('list')      // 'list' | 'form'
  const [editing, setEditing] = useState(null)  // plan object or null
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [saving, setSaving] = useState(false)

  // Media state — driven by FileDropzone, persisted on submit
  const [exteriorImages, setExteriorImages] = useState([])  // [{name,size,type,dataUrl} | string]
  const [interiorImages, setInteriorImages] = useState([])
  const [pdfLayout,      setPdfLayout]      = useState([])  // single-item array
  const [model3d,        setModel3d]        = useState([])  // single-item array

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    dispatch(fetchPlans({ search, page, page_size: 10 }))
  }, [dispatch, search, page])

  const openCreate = () => {
    setEditing(null)
    reset({ name: '', description: '', base_cost: '', region: '',
      square_footage: '', bedrooms: '', bathrooms: '', stories: 1,
      garage_spaces: 0, is_active: true,
      project_name: '', address: '' })
    setExteriorImages([]); setInteriorImages([]); setPdfLayout([]); setModel3d([])
    setView('form')
  }

  const openEdit = (plan) => {
    setEditing(plan)
    reset({
      name: plan.name, description: plan.description,
      base_cost: plan.base_cost, region: plan.region || '',
      square_footage: plan.square_footage || '',
      bedrooms: plan.bedrooms || '', bathrooms: plan.bathrooms || '',
      stories: plan.stories || 1, garage_spaces: plan.garage_spaces || 0,
      is_active: plan.is_active,
      project_name: plan.project_name || '',
      address: plan.address || '',
    })
    // Hydrate dropzones with existing URLs / data URLs
    setExteriorImages((plan.exterior_images || []).map((u) => ({ name: u.split('/').pop() || 'image', dataUrl: u })))
    setInteriorImages((plan.interior_images || []).map((u) => ({ name: u.split('/').pop() || 'image', dataUrl: u })))
    setPdfLayout(plan.pdf_layout_url ? [{ name: plan.pdf_layout_url.split('/').pop() || 'layout.pdf', dataUrl: plan.pdf_layout_url }] : [])
    setModel3d(plan.model_3d_url    ? [{ name: plan.model_3d_url.split('/').pop()    || 'model.glb',  dataUrl: plan.model_3d_url    }] : [])
    setView('form')
  }

  // Convert FileDropzone state (array of {dataUrl} or strings) → array of URLs
  const itemsToUrls = (items) => items.map((it) => typeof it === 'object' ? it.dataUrl : it).filter(Boolean)

  const onSubmit = async (data) => {
    setSaving(true)
    const payload = {
      ...data,
      base_cost: parseFloat(data.base_cost),
      square_footage: data.square_footage ? parseInt(data.square_footage) : null,
      bedrooms: data.bedrooms ? parseInt(data.bedrooms) : null,
      bathrooms: data.bathrooms ? parseFloat(data.bathrooms) : null,
      stories: parseInt(data.stories),
      garage_spaces: parseInt(data.garage_spaces),
      exterior_images: itemsToUrls(exteriorImages),
      interior_images: itemsToUrls(interiorImages),
      pdf_layout_url: itemsToUrls(pdfLayout)[0] || '',
      model_3d_url:   itemsToUrls(model3d)[0]   || '',
    }
    const result = editing
      ? await dispatch(updatePlan({ id: editing.id, data: payload }))
      : await dispatch(createPlan(payload))

    setSaving(false)
    if (!result.error) {
      dispatch(showSnack({ message: editing ? 'Plan updated.' : 'Plan created.', color: 'success' }))
      setView('list')
    }
  }

  const confirmDelete = async () => {
    await dispatch(deletePlan(deleteTarget.id))
    dispatch(showSnack({ message: 'Plan deleted.', color: 'warning' }))
    setDeleteTarget(null)
  }

  // ── Form view ──────────────────────────────────────────────────────────────
  if (view === 'form') {
    return (
      <div>
        <div className="d-flex align-items-center gap-3 mb-4">
          <CButton color="secondary" variant="ghost" onClick={() => setView('list')}>
            <CIcon icon={cilArrowLeft} className="me-1" /> Back
          </CButton>
          <div>
            <h4 className="fw-bold mb-0">{editing ? 'Edit House Plan' : 'Add House Plan'}</h4>
            <p className="text-muted mb-0 small">{editing ? `Editing: ${editing.name}` : 'Fill in the details below'}</p>
          </div>
        </div>

        <CForm onSubmit={handleSubmit(onSubmit)}>
          <CRow>
            <CCol lg={8}>
              <CCard className="mb-4">
                <CCardHeader><strong>Plan Details</strong></CCardHeader>
                <CCardBody>
                  <CRow className="mb-3">
                    <CCol md={8}>
                      <CFormLabel>Plan Name *</CFormLabel>
                      <CFormInput
                        {...register('name', { required: 'Name is required' })}
                        invalid={!!errors.name}
                        placeholder="e.g., Akron"
                      />
                      {errors.name && <div className="invalid-feedback d-block">{errors.name.message}</div>}
                    </CCol>
                    <CCol md={4}>
                      <CFormLabel>Region</CFormLabel>
                      <CFormInput {...register('region')} placeholder="e.g., Pacific Northwest" />
                    </CCol>
                  </CRow>

                  <CRow className="mb-3">
                    <CCol md={6}>
                      <CFormLabel>Project</CFormLabel>
                      <CFormInput {...register('project_name')} placeholder="e.g., RoCo Builders 2 LLC" />
                    </CCol>
                    <CCol md={6}>
                      <CFormLabel>Address</CFormLabel>
                      <CFormInput {...register('address')} placeholder="5201 Park Place Dr, Dallas, NC 28034" />
                    </CCol>
                  </CRow>

                  <div className="mb-3">
                    <CFormLabel>Description</CFormLabel>
                    <CFormTextarea {...register('description')} rows={4} placeholder="Describe the house plan..." />
                  </div>

                  <CRow className="mb-3">
                    <CCol md={4}>
                      <CFormLabel>Base Cost ($) *</CFormLabel>
                      <CFormInput
                        type="number" step="0.01"
                        {...register('base_cost', { required: 'Base cost is required', min: 0 })}
                        invalid={!!errors.base_cost}
                        placeholder="250000"
                      />
                      {errors.base_cost && <div className="invalid-feedback d-block">{errors.base_cost.message}</div>}
                    </CCol>
                    <CCol md={4}>
                      <CFormLabel>Square Footage</CFormLabel>
                      <CFormInput type="number" {...register('square_footage')} placeholder="2400" />
                    </CCol>
                    <CCol md={4}>
                      <CFormLabel>Stories</CFormLabel>
                      <CFormInput type="number" {...register('stories')} min={1} defaultValue={1} />
                    </CCol>
                  </CRow>

                  <CRow className="mb-3">
                    <CCol md={4}>
                      <CFormLabel>Bedrooms</CFormLabel>
                      <CFormInput type="number" {...register('bedrooms')} min={0} placeholder="3" />
                    </CCol>
                    <CCol md={4}>
                      <CFormLabel>Bathrooms</CFormLabel>
                      <CFormInput type="number" step="0.5" {...register('bathrooms')} min={0} placeholder="2.5" />
                    </CCol>
                    <CCol md={4}>
                      <CFormLabel>Garage Spaces</CFormLabel>
                      <CFormInput type="number" {...register('garage_spaces')} min={0} defaultValue={0} />
                    </CCol>
                  </CRow>

                  <div className="mb-3">
                    <CFormLabel>Cover Image URL</CFormLabel>
                    <CFormInput {...register('image_url')} type="url" placeholder="https://..." />
                  </div>
                </CCardBody>
              </CCard>

              {/* ── Media & Layout ─────────────────────────────────── */}
              <CCard className="mb-4">
                <CCardHeader><strong>Media & Layout</strong></CCardHeader>
                <CCardBody>
                  <div className="mb-4">
                    <FileDropzone
                      variant="image"
                      label="Exterior Images"
                      hint="Drag-and-drop or browse. PNG, JPG, WEBP up to {{max}}MB. Multiple allowed."
                      value={exteriorImages}
                      onChange={setExteriorImages}
                      maxSizeMB={5}
                    />
                  </div>
                  <div className="mb-4">
                    <FileDropzone
                      variant="image"
                      label="Interior Images"
                      hint="Same as above — multiple interior shots can be added."
                      value={interiorImages}
                      onChange={setInteriorImages}
                      maxSizeMB={5}
                    />
                  </div>
                  <div className="mb-4">
                    <FileDropzone
                      variant="pdf"
                      label="PDF Layout"
                      hint="Single PDF, max {{max}}MB. Linked from the client 'Download PDF Layout' button."
                      value={pdfLayout}
                      onChange={setPdfLayout}
                      maxSizeMB={10}
                    />
                  </div>
                  <div className="mb-0">
                    <FileDropzone
                      variant="3d"
                      label="3D Model"
                      hint="GLB, GLTF, OBJ, FBX up to {{max}}MB. Used by the 3D Plan Configurator."
                      value={model3d}
                      onChange={setModel3d}
                      maxSizeMB={20}
                    />
                  </div>
                </CCardBody>
              </CCard>
            </CCol>

            <CCol lg={4}>
              <CCard className="mb-4">
                <CCardHeader><strong>Settings</strong></CCardHeader>
                <CCardBody>
                  <CFormCheck
                    id="is_active"
                    label="Active — visible to clients"
                    {...register('is_active')}
                    defaultChecked
                  />
                  <p className="text-muted small mt-2 mb-0">
                    Inactive plans are hidden from client configuration but preserved for history.
                  </p>
                </CCardBody>
                <CCardFooter className="d-flex gap-2">
                  <CButton color="secondary" variant="outline" className="flex-fill" onClick={() => setView('list')}>
                    Cancel
                  </CButton>
                  <CButton type="submit" color="primary" className="flex-fill" disabled={saving}>
                    {saving ? <CSpinner size="sm" className="me-1" /> : null}
                    {editing ? 'Update Plan' : 'Create Plan'}
                  </CButton>
                </CCardFooter>
              </CCard>
            </CCol>
          </CRow>
        </CForm>
      </div>
    )
  }

  // ── List view ──────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">House Plans</h4>
          <p className="text-muted mb-0 small">Manage construction house plans</p>
        </div>
        <CButton color="primary" onClick={openCreate}>
          <CIcon icon={cilPlus} className="me-2" />
          Add Plan
        </CButton>
      </div>

      {/* Delete confirmation inline */}
      {deleteTarget && (
        <CAlert color="danger" className="d-flex align-items-center justify-content-between mb-3">
          <span>
            <CIcon icon={cilWarning} className="me-2" />
            Delete <strong>{deleteTarget.name}</strong>? This cannot be undone.
          </span>
          <div className="d-flex gap-2 ms-3">
            <CButton size="sm" color="secondary" onClick={() => setDeleteTarget(null)}>Cancel</CButton>
            <CButton size="sm" color="danger" onClick={confirmDelete}>Yes, Delete</CButton>
          </div>
        </CAlert>
      )}

      <CCard>
        <CCardHeader className="d-flex align-items-center justify-content-between">
          <strong>All Plans</strong>
          <CInputGroup style={{ width: 280 }}>
            <CInputGroupText><CIcon icon={cilSearch} /></CInputGroupText>
            <CFormInput
              placeholder="Search plans..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </CInputGroup>
        </CCardHeader>
        <CCardBody className="p-0">
          {isLoading ? (
            <div className="d-flex justify-content-center py-5">
              <CSpinner color="primary" />
            </div>
          ) : (
            <CTable align="middle" hover responsive className="mb-0">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Name</CTableHeaderCell>
                  <CTableHeaderCell>Base Cost</CTableHeaderCell>
                  <CTableHeaderCell>Region</CTableHeaderCell>
                  <CTableHeaderCell>Sq Ft</CTableHeaderCell>
                  <CTableHeaderCell>Beds / Baths</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                  <CTableHeaderCell style={{ width: 100 }}>Actions</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {plans.length > 0 ? plans.map((plan) => (
                  <CTableRow key={plan.id}>
                    <CTableDataCell className="fw-semibold">{plan.name}</CTableDataCell>
                    <CTableDataCell>${parseFloat(plan.base_cost || 0).toLocaleString()}</CTableDataCell>
                    <CTableDataCell>{plan.region || '—'}</CTableDataCell>
                    <CTableDataCell>{plan.square_footage?.toLocaleString() || '—'}</CTableDataCell>
                    <CTableDataCell>{plan.bedrooms || '—'} bd / {plan.bathrooms || '—'} ba</CTableDataCell>
                    <CTableDataCell>
                      <CBadge color={plan.is_active ? 'success' : 'secondary'}>
                        {plan.is_active ? 'Active' : 'Inactive'}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell>
                      <CButton size="sm" color="info" variant="ghost" className="me-1" onClick={() => openEdit(plan)}>
                        <CIcon icon={cilPencil} />
                      </CButton>
                      <CButton size="sm" color="danger" variant="ghost" onClick={() => setDeleteTarget(plan)}>
                        <CIcon icon={cilTrash} />
                      </CButton>
                    </CTableDataCell>
                  </CTableRow>
                )) : (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-center text-muted py-5">
                      No plans found.
                    </CTableDataCell>
                  </CTableRow>
                )}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
        {meta && meta.total_pages > 1 && (
          <CCardFooter className="d-flex justify-content-between align-items-center">
            <span className="text-muted small">Page {meta.current_page} of {meta.total_pages} ({meta.count} total)</span>
            <div className="d-flex gap-2">
              <CButton size="sm" color="secondary" variant="outline" disabled={!meta.previous} onClick={() => setPage(p => p - 1)}>Prev</CButton>
              <CButton size="sm" color="secondary" variant="outline" disabled={!meta.next} onClick={() => setPage(p => p + 1)}>Next</CButton>
            </div>
          </CCardFooter>
        )}
      </CCard>
    </div>
  )
}
