import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { clsx } from 'clsx'
import { Mail, ArrowLeft } from 'lucide-react'
import { authSchemas } from '@/utils/validation'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import toast from 'react-hot-toast'

interface ForgotPasswordFormProps {
  onBack?: () => void
  onSuccess?: () => void
  className?: string
}

const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onBack,
  onSuccess,
  className,
}) => {
  const [isLoading, setIsLoading] = React.useState(false)
  const [isSuccess, setIsSuccess] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm({
    resolver: zodResolver(authSchemas.forgotPassword),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async (_data: { email: string }) => {
    setIsLoading(true)
    try {
      // TODO: Implement forgot password API call
      // await authService.forgotPassword(_data.email)

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setIsSuccess(true)
      toast.success('Password reset instructions sent to your email')
      onSuccess?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset instructions')
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <Card className={clsx('w-full max-w-md', className)}>
        <CardHeader>
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Mail className="h-6 w-6 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Check your email</h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-gray-600">
            We've sent password reset instructions to{' '}
            <span className="font-medium text-gray-900">{getValues('email')}</span>
          </p>
          <p className="text-center text-sm text-gray-500">
            Didn't receive the email? Check your spam folder or{' '}
            <button
              onClick={() => setIsSuccess(false)}
              className="text-blue-600 hover:text-blue-500"
            >
              try again
            </button>
          </p>
          {onBack && (
            <div className="flex justify-center">
              <Button variant="ghost" onClick={onBack} className="flex items-center gap-2">
                <ArrowLeft size={16} />
                Back to login
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={clsx('w-full max-w-md', className)}>
      <CardHeader>
        <div className="text-center">
          {onBack && (
            <button
              onClick={onBack}
              className="absolute left-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <Mail className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Reset your password</h2>
          <p className="text-sm text-gray-600">
            Enter your email address and we'll send you instructions to reset your password.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <Input
              id="forgot-email"
              type="email"
              placeholder="Enter your email"
              {...register('email')}
              error={errors.email?.message}
              className="mt-1"
            />
          </div>

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Send reset instructions
          </Button>

          {onBack && (
            <div className="text-center">
              <Button
                type="button"
                variant="ghost"
                onClick={onBack}
                className="flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                Back to login
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}

export { ForgotPasswordForm }
export type { ForgotPasswordFormProps }
