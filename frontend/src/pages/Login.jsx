/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { CSpinner } from '@coreui/react'
import { login, selectAuth, clearError } from '../store/authSlice'

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(1, 'Password is required').required('Password is required'),
})

const ROLE_REDIRECTS = {
  admin: '/admin/dashboard',
  staff: '/staff/dashboard',
  client: '/client/dashboard',
}

// ── Brand colors ──────────────────────────────────────────────────────────────
const C = {
  charcoal: '#28303D',
  charcoalDark: '#1e2530',
  sage: '#9EB5A8',
  sageDark: '#6E7A73',
  white: '#FFFFFF',
  offWhite: '#F8F9F7',
  muted: '#8a9499',
}

// ── Geometric blueprint lines (CSS-only background art) ───────────────────────
const BlueprintPattern = () => (
  <svg
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.07 }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#9EB5A8" strokeWidth="0.75" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#grid)" />
  </svg>
)

// ── Building wireframe illustration ───────────────────────────────────────────
const BuildingIllustration = () => (
  <svg viewBox="0 0 320 240" style={{ width: '100%', maxWidth: 340, opacity: 0.18 }} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Main building */}
    <rect x="60" y="80" width="200" height="150" stroke="#9EB5A8" strokeWidth="1.5" />
    {/* Roof */}
    <polyline points="50,80 160,20 270,80" stroke="#9EB5A8" strokeWidth="1.5" />
    {/* Door */}
    <rect x="135" y="175" width="50" height="55" stroke="#9EB5A8" strokeWidth="1.5" />
    {/* Windows row 1 */}
    <rect x="80" y="110" width="40" height="35" stroke="#9EB5A8" strokeWidth="1.2" />
    <rect x="200" y="110" width="40" height="35" stroke="#9EB5A8" strokeWidth="1.2" />
    {/* Window cross */}
    <line x1="100" y1="110" x2="100" y2="145" stroke="#9EB5A8" strokeWidth="0.8" />
    <line x1="80" y1="127" x2="120" y2="127" stroke="#9EB5A8" strokeWidth="0.8" />
    <line x1="220" y1="110" x2="220" y2="145" stroke="#9EB5A8" strokeWidth="0.8" />
    <line x1="200" y1="127" x2="240" y2="127" stroke="#9EB5A8" strokeWidth="0.8" />
    {/* Ground line */}
    <line x1="20" y1="230" x2="300" y2="230" stroke="#9EB5A8" strokeWidth="1.5" />
    {/* Dimension lines */}
    <line x1="60" y1="245" x2="260" y2="245" stroke="#9EB5A8" strokeWidth="0.8" />
    <line x1="60" y1="241" x2="60" y2="249" stroke="#9EB5A8" strokeWidth="0.8" />
    <line x1="260" y1="241" x2="260" y2="249" stroke="#9EB5A8" strokeWidth="0.8" />
    {/* Side dimension */}
    <line x1="275" y1="80" x2="275" y2="230" stroke="#9EB5A8" strokeWidth="0.8" />
    <line x1="271" y1="80" x2="279" y2="80" stroke="#9EB5A8" strokeWidth="0.8" />
    <line x1="271" y1="230" x2="279" y2="230" stroke="#9EB5A8" strokeWidth="0.8" />
  </svg>
)

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { isLoading, error, isAuthenticated, role } = useSelector(selectAuth)
  const [showPass, setShowPass] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(schema) })

  useEffect(() => { dispatch(clearError()) }, [dispatch])

  useEffect(() => {
    if (isAuthenticated && role) {
      // Prefer the URL the user was trying to reach before being bounced
      const from = location.state?.from?.pathname
      navigate(from || ROLE_REDIRECTS[role] || '/admin/dashboard', { replace: true })
    }
  }, [isAuthenticated, role, navigate, location.state])

  const onSubmit = (data) => dispatch(login(data))

  const getError = () => {
    if (!error) return null
    if (typeof error === 'string') return error
    if (error.detail) return error.detail
    if (error.non_field_errors) return error.non_field_errors.join(', ')
    return 'Invalid credentials. Please try again.'
  }

  const inputStyle = (field) => ({
    width: '100%',
    padding: '13px 16px',
    border: `1.5px solid ${focusedField === field ? C.sage : '#dde3df'}`,
    borderRadius: 8,
    outline: 'none',
    fontSize: 15,
    color: C.charcoal,
    background: focusedField === field ? '#f4f8f6' : C.white,
    transition: 'all 0.2s ease',
    boxShadow: focusedField === field ? `0 0 0 3px ${C.sage}22` : 'none',
  })

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>

      {/* ── LEFT PANEL ──────────────────────────────────────────────────── */}
      <div style={{
        flex: '0 0 55%',
        background: `linear-gradient(160deg, ${C.charcoalDark} 0%, ${C.charcoal} 60%, #2d3b30 100%)`,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '48px 56px',
      }}>
        <BlueprintPattern />

        {/* Sage green accent bar */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', background: C.sage }} />

        {/* Decorative circle */}
        <div style={{
          position: 'absolute', bottom: -120, right: -120,
          width: 400, height: 400, borderRadius: '50%',
          border: `1px solid ${C.sage}33`,
        }} />
        <div style={{
          position: 'absolute', bottom: -60, right: -60,
          width: 240, height: 240, borderRadius: '50%',
          border: `1px solid ${C.sage}22`,
        }} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div aria-label="StructraOS" style={{ display: 'flex', alignItems: 'baseline', marginBottom: 8 }}>
            <span style={{ fontWeight: 800, fontSize: 34, letterSpacing: -0.8, color: '#fff' }}>Structra</span>
            <span style={{ fontWeight: 800, fontSize: 34, letterSpacing: -0.8, color: C.sage }}>OS</span>
          </div>
          <div style={{ color: C.sage, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', marginLeft: 2 }}>
            Build Smarter. Manage Better.
          </div>
        </div>

        {/* Center content */}
        <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: 40 }}>
          <BuildingIllustration />

          <div style={{ marginTop: 32 }}>
            <div style={{
              display: 'inline-block',
              background: `${C.sage}18`,
              border: `1px solid ${C.sage}40`,
              color: C.sage,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 2,
              textTransform: 'uppercase',
              padding: '5px 14px',
              borderRadius: 100,
              marginBottom: 20,
            }}>
              Charlotte, NC
            </div>

            <h1 style={{
              color: C.white,
              fontSize: 38,
              fontWeight: 800,
              lineHeight: 1.15,
              marginBottom: 18,
              letterSpacing: -0.5,
            }}>
              Build Smarter<br />
              <span style={{ color: C.sage }}>with Confidence</span>
            </h1>

            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15, lineHeight: 1.7, maxWidth: 360, margin: 0 }}>
              Homes & neighborhoods built for investors, developers,
              and builders — on time, every time.
            </p>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 32, paddingTop: 40 }}>
          {[
            { value: '110–120', label: 'Days to Complete' },
            { value: '100%', label: 'On-Time Guarantee' },
            { value: '10+', label: 'Years Experience' },
          ].map((s) => (
            <div key={s.label}>
              <div style={{ color: C.sage, fontWeight: 800, fontSize: 22, letterSpacing: -0.5 }}>{s.value}</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, letterSpacing: 0.5, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL ─────────────────────────────────────────────────── */}
      <div style={{
        flex: 1,
        background: C.offWhite,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 40px',
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          {/* Header */}
          <div style={{ marginBottom: 40 }}>
            <h2 style={{ color: C.charcoal, fontWeight: 800, fontSize: 28, margin: '0 0 8px', letterSpacing: -0.5 }}>
              Welcome back
            </h2>
            <p style={{ color: C.muted, fontSize: 15, margin: 0 }}>
              Sign in to your account to continue
            </p>
          </div>

          {/* Error */}
          {getError() && (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              borderRadius: 8,
              padding: '12px 16px',
              fontSize: 14,
              marginBottom: 24,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{ fontSize: 16 }}>⚠</span> {getError()}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Email */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: C.charcoal, marginBottom: 8, letterSpacing: 0.2 }}>
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                style={inputStyle('email')}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                {...register('email')}
              />
              {errors.email && (
                <div style={{ color: '#dc2626', fontSize: 12, marginTop: 5 }}>{errors.email.message}</div>
              )}
            </div>

            {/* Password */}
            <div style={{ marginBottom: 32 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: C.charcoal, marginBottom: 8, letterSpacing: 0.2 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{ ...inputStyle('password'), paddingRight: 48 }}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: C.muted, fontSize: 18, padding: 0, lineHeight: 1,
                  }}
                  tabIndex={-1}
                >
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
              {errors.password && (
                <div style={{ color: '#dc2626', fontSize: 12, marginTop: 5 }}>{errors.password.message}</div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '14px',
                background: isLoading ? C.sageDark : C.charcoal,
                color: C.white,
                border: 'none',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 700,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                letterSpacing: 0.3,
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
              onMouseEnter={(e) => { if (!isLoading) e.target.style.background = C.sage }}
              onMouseLeave={(e) => { if (!isLoading) e.target.style.background = C.charcoal }}
            >
              {isLoading ? (
                <>
                  <CSpinner size="sm" />
                  Signing in…
                </>
              ) : (
                'Sign In →'
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '28px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#e5e9e7' }} />
            <span style={{ color: C.muted, fontSize: 12 }}>SECURE LOGIN</span>
            <div style={{ flex: 1, height: 1, background: '#e5e9e7' }} />
          </div>

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 10 }}>
            {['🔒 256-bit SSL', '🏗 Invite-only access', '✓ Role-based security'].map((b) => (
              <div key={b} style={{
                flex: 1,
                background: C.white,
                border: '1px solid #e5e9e7',
                borderRadius: 8,
                padding: '8px 6px',
                textAlign: 'center',
                fontSize: 10,
                color: C.muted,
                fontWeight: 500,
                lineHeight: 1.4,
              }}>
                {b}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ marginTop: 40, textAlign: 'center' }}>
            <p style={{ color: C.muted, fontSize: 12, margin: 0 }}>
              Don't have an account?{' '}
              <span style={{ color: C.sageDark, fontWeight: 600 }}>Contact your administrator</span>
            </p>
            <p style={{ color: '#bcc5c0', fontSize: 11, marginTop: 8 }}>
              © {new Date().getFullYear()} StructraOS. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
