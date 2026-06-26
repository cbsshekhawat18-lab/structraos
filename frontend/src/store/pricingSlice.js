/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { pricingApi } from '../api/pricingApi'

export const calculatePrice = createAsyncThunk(
  'pricing/calculate',
  async ({ planId, zipCode, upgradeIds, addonIds }, { rejectWithValue }) => {
    try {
      const response = await pricingApi.calculate({
        plan_id: planId,
        zip_code: zipCode,
        upgrade_ids: upgradeIds || [],
        addon_ids: addonIds || [],
      })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || { error: 'Calculation failed.' })
    }
  }
)

export const fetchZipFactors = createAsyncThunk(
  'pricing/fetchZipFactors',
  async (params, { rejectWithValue }) => {
    try {
      const response = await pricingApi.getZipFactors(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

const pricingSlice = createSlice({
  name: 'pricing',
  initialState: {
    baseCost: 0,
    zipFactor: 1.0,
    upgrades: [],
    selectedUpgrades: [],
    total: 0,
    calculation: null,
    zipFactors: [],
    zipFactorsMeta: null,
    isCalculating: false,
    isLoading: false,
    error: null,
  },
  reducers: {
    setBase: (state, action) => {
      state.baseCost = action.payload
    },
    applyZip: (state, action) => {
      state.zipFactor = action.payload
    },
    toggleUpgrade: (state, action) => {
      const upgradeId = action.payload
      const idx = state.selectedUpgrades.indexOf(upgradeId)
      if (idx >= 0) {
        state.selectedUpgrades.splice(idx, 1)
      } else {
        state.selectedUpgrades.push(upgradeId)
      }
    },
    setUpgrades: (state, action) => {
      state.upgrades = action.payload
    },
    calcTotal: (state) => {
      // Simple local calculation based on selected upgrades
      const upgradesTotal = state.upgrades
        .filter((u) => state.selectedUpgrades.includes(u.id))
        .reduce((sum, u) => sum + parseFloat(u.price || 0), 0)
      state.total = state.baseCost * state.zipFactor + upgradesTotal
    },
    clearCalculation: (state) => {
      state.calculation = null
      state.error = null
    },
    resetPricing: (state) => {
      state.baseCost = 0
      state.zipFactor = 1.0
      state.selectedUpgrades = []
      state.total = 0
      state.calculation = null
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(calculatePrice.pending, (state) => {
        state.isCalculating = true
        state.error = null
      })
      .addCase(calculatePrice.fulfilled, (state, action) => {
        state.isCalculating = false
        state.calculation = action.payload
        state.baseCost = action.payload.base_cost
        state.zipFactor = action.payload.zip_multiplier
        state.total = action.payload.final_price
      })
      .addCase(calculatePrice.rejected, (state, action) => {
        state.isCalculating = false
        state.error = action.payload
      })
      .addCase(fetchZipFactors.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchZipFactors.fulfilled, (state, action) => {
        state.isLoading = false
        state.zipFactors = action.payload.results || action.payload
        state.zipFactorsMeta = {
          count: action.payload.count,
          next: action.payload.next,
          previous: action.payload.previous,
        }
      })
      .addCase(fetchZipFactors.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
  },
})

export const {
  setBase, applyZip, toggleUpgrade, setUpgrades,
  calcTotal, clearCalculation, resetPricing,
} = pricingSlice.actions

export const selectPricing = (state) => state.pricing
export const selectCalculation = (state) => state.pricing.calculation
export const selectSelectedUpgrades = (state) => state.pricing.selectedUpgrades
export const selectTotal = (state) => state.pricing.total
export const selectZipFactors = (state) => state.pricing.zipFactors

export default pricingSlice.reducer
