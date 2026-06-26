/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useRef, useState, useCallback } from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilCloudUpload, cilImage, cilFile, cilTrash, cilCheckCircle, cil3d,
} from '@coreui/icons'

/**
 * Friendly file uploader with drag-and-drop, preview, and remove.
 *
 * Props:
 *   value      = array of { name, size, dataUrl, type } | string[] (URLs)
 *   onChange   = (next) => void
 *   accept     = MIME pattern, e.g. "image/*", "application/pdf", ".glb,.gltf"
 *   multiple   = bool (default true)
 *   variant    = 'image' | 'pdf' | '3d' — controls icon, hint copy, preview style
 *   label      = visible label above the zone
 *   hint       = helper line under label
 *   maxSizeMB  = soft limit shown in hint (default 10)
 */
const VARIANT_META = {
  image: { icon: cilImage,       title: 'Drop images here',     sub: 'PNG, JPG, WEBP up to {{max}}MB' },
  pdf:   { icon: cilFile,        title: 'Drop PDF layout here', sub: 'Single PDF up to {{max}}MB',     accept: 'application/pdf', multiple: false },
  '3d':  { icon: cil3d,          title: 'Drop 3D model here',   sub: 'GLB, GLTF, OBJ up to {{max}}MB', accept: '.glb,.gltf,.obj,.fbx', multiple: false },
}

const fmtSize = (b) => {
  if (b < 1024) return b + ' B'
  if (b < 1024 * 1024) return (b / 1024).toFixed(0) + ' KB'
  return (b / 1024 / 1024).toFixed(2) + ' MB'
}

const readAsDataURL = (file) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(r.result)
  r.onerror = reject
  r.readAsDataURL(file)
})

export default function FileDropzone({
  value = [],
  onChange,
  variant = 'image',
  accept,
  multiple,
  label,
  hint,
  maxSizeMB = 10,
}) {
  const meta = VARIANT_META[variant] || VARIANT_META.image
  const fileAccept   = accept ?? meta.accept ?? 'image/*'
  const isMulti      = multiple ?? meta.multiple ?? true

  const inputRef = useRef(null)
  const [isOver, setIsOver] = useState(false)
  const [busy, setBusy]     = useState(false)
  const [error, setError]   = useState('')

  const items = Array.isArray(value) ? value : []

  const addFiles = useCallback(async (fileList) => {
    setError('')
    const files = Array.from(fileList || [])
    if (!files.length) return
    setBusy(true)
    const next = []
    for (const f of files) {
      if (f.size > maxSizeMB * 1024 * 1024) {
        setError(`${f.name} exceeds ${maxSizeMB}MB`)
        continue
      }
      const dataUrl = await readAsDataURL(f)
      next.push({ name: f.name, size: f.size, type: f.type, dataUrl })
    }
    setBusy(false)
    if (!next.length) return
    onChange(isMulti ? [...items, ...next] : next.slice(0, 1))
  }, [items, isMulti, maxSizeMB, onChange])

  const onDragOver  = (e) => { e.preventDefault(); setIsOver(true) }
  const onDragLeave = (e) => { e.preventDefault(); setIsOver(false) }
  const onDrop      = (e) => { e.preventDefault(); setIsOver(false); addFiles(e.dataTransfer.files) }

  const removeAt = (i) => onChange(items.filter((_, idx) => idx !== i))

  const sub = (hint ?? meta.sub).replace('{{max}}', maxSizeMB)

  return (
    <div className="dropzone-wrap">
      {label && <div className="dropzone-label">{label}</div>}

      <div
        className={`dropzone${isOver ? ' dropzone--over' : ''}${busy ? ' dropzone--busy' : ''}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        <input
          ref={inputRef}
          type="file"
          accept={fileAccept}
          multiple={isMulti}
          hidden
          onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
        />

        <div className="dropzone__icon">
          <CIcon icon={meta.icon} style={{ width: 22, height: 22 }} />
        </div>
        <div className="dropzone__title">{meta.title}</div>
        <div className="dropzone__sub">{sub}</div>
        <div className="dropzone__cta">
          <CIcon icon={cilCloudUpload} style={{ width: 14, height: 14, marginRight: 6 }} />
          Browse files
        </div>
      </div>

      {error && <div className="dropzone-error">{error}</div>}

      {items.length > 0 && (
        <div className={`dropzone-preview dropzone-preview--${variant}`}>
          {items.map((it, i) => {
            const isObj = typeof it === 'object'
            const url   = isObj ? it.dataUrl : it
            const name  = isObj ? it.name : url.split('/').pop()
            const size  = isObj ? fmtSize(it.size) : ''
            return (
              <div key={i} className={`dz-tile dz-tile--${variant}`}>
                {variant === 'image' ? (
                  <div className="dz-tile__thumb" style={{ backgroundImage: `url(${url})` }} />
                ) : (
                  <div className="dz-tile__thumb dz-tile__thumb--icon">
                    <CIcon icon={variant === '3d' ? cil3d : cilFile} style={{ width: 26, height: 26, color: 'var(--sbg-sage-dark)' }} />
                  </div>
                )}
                <div className="dz-tile__meta">
                  <div className="dz-tile__name" title={name}>{name}</div>
                  {size && <div className="dz-tile__size">{size}</div>}
                </div>
                <div className="dz-tile__check"><CIcon icon={cilCheckCircle} style={{ width: 12, color: '#5aab74' }} /></div>
                <button type="button" className="dz-tile__remove" onClick={(e) => { e.stopPropagation(); removeAt(i) }} title="Remove">
                  <CIcon icon={cilTrash} style={{ width: 12 }} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
