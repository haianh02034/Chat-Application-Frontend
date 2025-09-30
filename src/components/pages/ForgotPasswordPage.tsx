import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LoginForm } from '@/components/auth/LoginForm'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

const ForgotPasswordPage: React.FC = () => {
  const [activeForm, setActiveForm] = useState<'forgot' | 'login'>('forgot')
  const navigate = useNavigate()

  const handleBackToLogin = () => {
    navigate(-1) // Go back to previous page
  }

  const handleSwitchToLogin = () => {
    setActiveForm('login')
  }

  const handleSwitchToForgotPassword = () => {
    setActiveForm('forgot')
  }

  if (activeForm === 'login') {
    return <LoginForm />
  }

  return <ForgotPasswordForm onBack={handleBackToLogin} onSuccess={handleSwitchToLogin} />
}

export { ForgotPasswordPage }
