/* ============================================================================
 *  StructraOS — Construction Management Platform
 *  Author    : Chandrabhan Shekhawat
 *  Company   : Gigai Kripa Services
 *  Website   : https://gigaikripaservices.com/
 *  Copyright (c) 2026 Chandrabhan Shekhawat / Gigai Kripa Services.
 *  Released under the MIT License — see LICENSE. Keep this notice.
 * ========================================================================== */

import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import pricingReducer from './pricingSlice'
import plansReducer from './plansSlice'
import enquiryReducer from './enquirySlice'
import uiReducer from './uiSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    pricing: pricingReducer,
    plans: plansReducer,
    enquiry: enquiryReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['auth/loginSuccess'],
      },
    }),
  devTools: import.meta.env.DEV,
})

export default store
