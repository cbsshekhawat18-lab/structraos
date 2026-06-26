/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import React from 'react'
import { CCard, CCardBody, CCardHeader, CSpinner } from '@coreui/react'

const PriceCard = ({
  title,
  baseCost,
  zipMultiplier,
  adjustedBase,
  upgradesCost,
  addonsCost,
  finalPrice,
  isLoading = false,
  zipCode,
  upgrades = [],
}) => {
  const formatCurrency = (val) =>
    typeof val === 'number'
      ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val)
      : '—'

  return (
    <CCard className="shadow-sm">
      <CCardHeader
        style={{ backgroundColor: '#1F4E79', color: '#fff' }}
        className="fw-bold"
      >
        {title || 'Price Breakdown'}
      </CCardHeader>
      <CCardBody>
        {isLoading ? (
          <div className="d-flex justify-content-center py-4">
            <CSpinner color="primary" />
          </div>
        ) : finalPrice !== undefined ? (
          <>
            <table className="table table-sm mb-0">
              <tbody>
                <tr>
                  <td className="text-muted">Base Cost</td>
                  <td className="text-end">{formatCurrency(baseCost)}</td>
                </tr>
                <tr>
                  <td className="text-muted">
                    ZIP Multiplier
                    {zipCode && <span className="ms-1 text-secondary small">({zipCode})</span>}
                  </td>
                  <td className="text-end">
                    x{typeof zipMultiplier === 'number' ? zipMultiplier.toFixed(4) : '1.0000'}
                  </td>
                </tr>
                <tr>
                  <td className="text-muted">Adjusted Base</td>
                  <td className="text-end">{formatCurrency(adjustedBase)}</td>
                </tr>
                {upgradesCost > 0 && (
                  <tr>
                    <td className="text-muted">Upgrades</td>
                    <td className="text-end text-success">+ {formatCurrency(upgradesCost)}</td>
                  </tr>
                )}
                {addonsCost > 0 && (
                  <tr>
                    <td className="text-muted">Add-ons</td>
                    <td className="text-end text-success">+ {formatCurrency(addonsCost)}</td>
                  </tr>
                )}
                <tr className="border-top">
                  <td className="fw-bold" style={{ color: '#1F4E79' }}>
                    TOTAL
                  </td>
                  <td
                    className="text-end fw-bold fs-5"
                    style={{ color: '#1F4E79' }}
                  >
                    {formatCurrency(finalPrice)}
                  </td>
                </tr>
              </tbody>
            </table>

            {upgrades.length > 0 && (
              <div className="mt-3">
                <div className="small fw-bold text-muted mb-2">Selected Upgrades:</div>
                {upgrades.map((u) => (
                  <div
                    key={u.id}
                    className="d-flex justify-content-between small py-1 border-bottom"
                  >
                    <span>
                      <span className="badge bg-light text-dark me-1">{u.category}</span>
                      {u.name}
                    </span>
                    <span className="text-success">+{formatCurrency(u.price)}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-center text-muted py-4">
            Configure plan and ZIP code to see pricing.
          </div>
        )}
      </CCardBody>
    </CCard>
  )
}

export default PriceCard
