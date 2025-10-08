"use client"

import type React from "react"
import { useEffect } from "react"
import { Provider } from "react-redux"
import { PersistGate } from "redux-persist/integration/react"
import { store, persistor } from "../store/store"
import { restoreAuthFromCookie } from "../store/slices/authSlice"

function AuthInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Restore authentication from cookie when app loads
    store.dispatch(restoreAuthFromCookie())
  }, [])

  return <>{children}</>
}

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <PersistGate
        loading={
          <>
          </>
        }
        persistor={persistor}
      >
        <AuthInitializer>{children}</AuthInitializer>
      </PersistGate>
    </Provider>
  )
}
