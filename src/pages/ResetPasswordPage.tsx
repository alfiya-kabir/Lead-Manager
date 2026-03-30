import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Lock, CheckCircle } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/auth-store'

interface NewPasswordFormData {
  newPassword: string
  confirmPassword: string
}

export function ResetPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { resetPassword, isLoading } = useAuthStore()

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    const state = location.state as { email?: string; otp?: string } | null
    const emailState = state?.email
    const otpState = state?.otp

    if (emailState && otpState) {
      setEmail(emailState)
      setOtp(otpState)
      setError(null)
    } else {
      // Fallback or handle error (optional: redirect back to forgot-password)
      // navigate('/forgot-password') 
    }
  }, [location.state])

  const passwordForm = useForm<NewPasswordFormData>({
    mode: 'onChange',
    defaultValues: {
      newPassword: '',
      confirmPassword: ''
    }
  })

  const handlePasswordSubmit = async (data: NewPasswordFormData) => {
    if (data.newPassword !== data.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (data.newPassword.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    try {
      setError(null)
      const result = await resetPassword({ email, otp, newPassword: data.newPassword })

      if (result.success) {
        setSuccessMessage('Password updated successfully. Redirecting to login...')
        setTimeout(() => {
          navigate('/login')
        }, 2000)
      } else {
        setError(result.error || 'Failed to update password. Please try again.')
      }
    } catch (err) {
      setError('Failed to update password. Please try again.')
    }
  }

  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full space-y-8 p-8 bg-white dark:bg-gray-800 shadow-lg rounded-lg">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
            <Lock className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {t('auth.forgotPassword.resetPasswordTitle')}
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {t('auth.forgotPassword.passwordDescription')}
          </p>
        </div>

        {successMessage && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md p-3">
            <p className="text-sm text-green-600 dark:text-green-400 flex items-center">
              <CheckCircle className="h-4 w-4 mr-2" />
              {successMessage}
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('auth.forgotPassword.newPassword')}
              </label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder={t('auth.passwordPlaceholder')}
                  {...passwordForm.register('newPassword', {
                    required: t('auth.passwordRequired'),
                    minLength: {
                      value: 6,
                      message: t('auth.passwordMinLength')
                    }
                  })}
                  className={cn('pr-10', passwordForm.formState.errors.newPassword ? 'border-red-500' : '')}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordForm.formState.errors.newPassword && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {passwordForm.formState.errors.newPassword.message?.toString()}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('auth.forgotPassword.confirmPassword')}
              </label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder={t('auth.forgotPassword.confirmPasswordPlaceholder')}
                  {...passwordForm.register('confirmPassword', {
                    required: t('auth.forgotPassword.confirmPasswordRequired')
                  })}
                  className={cn('pr-10', passwordForm.formState.errors.confirmPassword ? 'border-red-500' : '')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {passwordForm.formState.errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {passwordForm.formState.errors.confirmPassword.message?.toString()}
                </p>
              )}
            </div>
          </div>

          <Button
            type="submit"
            disabled={!passwordForm.formState.isValid || isLoading || !email || !otp}
            className="w-full flex justify-center items-center"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
            ) : (
              <Lock className="h-4 w-4 mr-2" />
            )}
            {isLoading ? t('auth.forgotPassword.updating') || 'Updating...' : t('auth.forgotPassword.updatePassword')}
          </Button>
        </form>

        <div className="text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t('auth.loginFooter')}
          </p>
        </div>
      </div>
    </div>
  )
}

export default ResetPasswordPage
