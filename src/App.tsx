import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from '@/stores/authStore'
import { ROUTES } from '@/constants'
import { LoginForm } from '@/components/auth/LoginForm'
import { RegisterForm } from '@/components/auth/RegisterForm'
// import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'
import { MainLayout } from '@/components/layout/MainLayout'
import { SessionsPage } from '@/components/pages/SessionsPage'
import { ForgotPasswordPage } from '@/components/pages/ForgotPasswordPage'
import { ProfilePage } from '@/components/pages/ProfilePage'
import { CardSkeleton } from '@/components/common/Skeleton'
// Authentication guard component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <CardSkeleton showHeader showAvatar contentLines={5} />
      </div>
    )
  }

  return isAuthenticated ? <>{children}</> : <Navigate to={ROUTES.LOGIN} replace />
}

// Auth page wrapper
const AuthPage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-custom-light-blue via-custom-blue-green to-custom-dusty-white px-4 py-12">
      {children}
    </div>
  )
}

function App() {
  // Removed automatic initializeAuth call to prevent /auth/me 401 on page reload
  // Auth state is maintained through persisted storage and manual login

  return (
    <>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route
            path={ROUTES.LOGIN}
            element={
              <AuthPage>
                <LoginForm />
              </AuthPage>
            }
          />
          <Route
            path={ROUTES.REGISTER}
            element={
              <AuthPage>
                <RegisterForm />
              </AuthPage>
            }
          />
          <Route
            path={ROUTES.FORGOT_PASSWORD}
            element={
              <AuthPage>
                <ForgotPasswordPage />
              </AuthPage>
            }
          />
          {/* Protected routes */}
          <Route
            path={ROUTES.CHAT}
            element={
              <ProtectedRoute>
                <MainLayout>
                  <div className="p-6">
                    <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
                    <p className="mt-2 text-gray-600">Your chat application interface</p>
                    {/* TODO: Implement ChatInterface component */}
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.SESSIONS}
            element={
              <ProtectedRoute>
                <MainLayout>
                  <SessionsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.PROFILE}
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ProfilePage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          {/* Default redirect */}
          <Route path="/" element={<Navigate to={ROUTES.CHAT} replace />} />
          <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
        </Routes>

        {/* Global Toaster */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </Router>
    </>
  )
}

export default App
