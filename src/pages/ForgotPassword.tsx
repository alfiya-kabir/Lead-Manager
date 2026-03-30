import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Mail, CheckCircle, RotateCcw } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { useAuthStore } from '@/store/auth-store'

interface EmailFormData {
  email: string
}

interface OtpFormData {
  otp: string
}


export function ForgotPassword() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { forgotPassword, verifyOtp, isLoading } = useAuthStore()

  const [currentStep, setCurrentStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [resendDisabled, setResendDisabled] = useState(false)
  const [countdown, setCountdown] = useState(60)

  // Form setup for each step
  const emailForm = useForm<EmailFormData>({
    mode: 'onChange',
    defaultValues: {
      email: ''
    }
  })


  const otpForm = useForm<OtpFormData>({
    mode: 'onChange',
    defaultValues: {
      otp: ''
    }
  })

  // Handle email submission
  const handleEmailSubmit = async (data: EmailFormData) => {
    try {
      setError(null)
      const result = await forgotPassword({ email: data.email })

      if (result.success) {
        setEmail(data.email)
        setCurrentStep('otp')
        setSuccessMessage('OTP sent to your email. Please check your inbox.')

        // Start countdown for resend
        setResendDisabled(true)
        setCountdown(60)
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer)
              setResendDisabled(false)
              return 60
            }
            return prev - 1
          })
        }, 1000)
      } else {
        setError(result.error || 'Failed to send OTP. Please try again.')
      }
    } catch (err) {
      setError('Failed to send OTP. Please try again.')
    }
  }

  // Handle OTP verification
  const handleOtpSubmit = async (data: OtpFormData) => {
    try {
      setError(null)
      const result = await verifyOtp({ email, otp: data.otp })

      if (result.success) {
        setSuccessMessage('OTP verified. Redirecting to reset password page...')
        setTimeout(() => {
          navigate('/reset-password', { state: { email, otp: data.otp } })
        }, 2000)
      } else {
        setError(result.error || 'Invalid OTP. Please try again.')
      }
    } catch (err) {
      setError('Invalid OTP. Please try again.')
    }
  }

  // Resend OTP
  const handleResendOtp = async () => {
    try {
      setError(null)
      const result = await forgotPassword({ email })

      if (result.success) {
        setSuccessMessage('OTP resent to your email.')
        setResendDisabled(true)
        setCountdown(60)
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer)
              setResendDisabled(false)
              return 60
            }
            return prev - 1
          })
        }, 1000)
      } else {
        setError(result.error || 'Failed to resend OTP.')
      }
    } catch (err) {
      setError('Failed to resend OTP.')
    }
  }

  // Go back to email step
  const handleBackToEmail = () => {
    setCurrentStep('email')
    setError(null)
    setSuccessMessage('')
    emailForm.reset()
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Forgot Password form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-md w-full space-y-8">


          {/* Logo and title */}
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
              <Mail className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {currentStep === 'email' && t('auth.forgotPassword.title')}
              {currentStep === 'otp' && t('auth.forgotPassword.verifyOtpTitle')}
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {currentStep === 'email' && t('auth.forgotPassword.description')}
              {currentStep === 'otp' && t('auth.forgotPassword.otpDescription', { email })}
            </p>
          </div>

          {/* Success message */}
          {successMessage && (
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md p-3">
              <p className="text-sm text-green-600 dark:text-green-400 flex items-center">
                <CheckCircle className="h-4 w-4 mr-2" />
                {successMessage}
              </p>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
              <p className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Email step */}
          {currentStep === 'email' && (
            <form className="mt-8 space-y-6" onSubmit={emailForm.handleSubmit(handleEmailSubmit)}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('auth.email')}
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('auth.emailPlaceholder')}
                    {...emailForm.register('email', {
                      required: t('auth.emailRequired'),
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: t('auth.emailInvalid')
                      }
                    })}
                    className={emailForm.formState.errors.email ? 'border-red-500' : ''}
                  />
                  {emailForm.formState.errors.email && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {emailForm.formState.errors.email.message?.toString()}
                    </p>
                  )}
                </div>
              </div>

              {/* Submit button */}
              <Button
                type="submit"
                disabled={!emailForm.formState.isValid || isLoading}
                className="w-full flex justify-center items-center"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                ) : (
                  <Mail className="h-4 w-4 mr-2" />
                )}
                {isLoading ? t('auth.forgotPassword.sending') || 'Sending...' : t('auth.forgotPassword.sendOtp')}
              </Button>

              {/* Back button */}
              <div className="text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate('/login')}
                  className="flex items-center justify-center mx-auto text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  <span className="text-sm">{t('auth.forgotPassword.backToLogin')}</span>
                </Button>
              </div>
            </form>
          )}

          {/* OTP step */}
          {currentStep === 'otp' && (
            <form className="mt-8 space-y-6" onSubmit={otpForm.handleSubmit(handleOtpSubmit)}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="otp" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('auth.forgotPassword.otpLabel')}
                  </label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder={t('auth.forgotPassword.otpPlaceholder')}
                    {...otpForm.register('otp', {
                      required: t('auth.forgotPassword.otpRequired'),
                      minLength: {
                        value: 6,
                        message: t('auth.forgotPassword.otpMinLength')
                      },
                      maxLength: {
                        value: 6,
                        message: t('auth.forgotPassword.otpMaxLength')
                      }
                    })}
                    className={otpForm.formState.errors.otp ? 'border-red-500' : ''}
                  />
                  {otpForm.formState.errors.otp && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {otpForm.formState.errors.otp.message?.toString()}
                    </p>
                  )}
                </div>

                <div className="flex justify-between items-center">
                  {/* <Button
                    type="button"
                    variant="ghost"
                    onClick={handleBackToEmail}
                    className="text-sm"
                  >
                    ← {t('auth.forgotPassword.backToEmail')}
                  </Button> */}

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleResendOtp}
                    disabled={resendDisabled}
                    className="text-sm"
                  >
                    {resendDisabled ? (
                      <span>{t('auth.forgotPassword.resendIn')} {countdown}s</span>
                    ) : (
                      <>
                        <RotateCcw className="h-4 w-4 mr-1" />
                        {t('auth.forgotPassword.resendOtp')}
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Submit button */}
              <Button
                type="submit"
                disabled={!otpForm.formState.isValid || isLoading}
                className="w-full flex justify-center items-center"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                {isLoading ? t('auth.forgotPassword.verifying') || 'Verifying...' : t('auth.forgotPassword.verifyOtp')}
              </Button>

              {/* Back button */}
              <div className="text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleBackToEmail}
                  className="flex items-center justify-center mx-auto text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  <span className="text-sm">{t('auth.forgotPassword.backToEmail')}</span>
                </Button>
              </div>
            </form>
          )}

          {/* Footer */}
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('auth.loginFooter')}
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Branding/Image */}
      <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-purple-800 relative">
        <div className="absolute inset-0 bg-black bg-opacity-20" />
        <div className="relative h-full flex items-center justify-center p-12">
          <div className="text-center text-white">
            <h1 className="text-4xl font-bold mb-4">
              {t('auth.title')}
            </h1>
            <p className="text-xl opacity-90 mb-8">
              {t('auth.subtitle')}
            </p>
            <div className="grid grid-cols-1 gap-4 text-sm opacity-80">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-white rounded-full" />
                <span>{t('auth.architectureFeature')}</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-white rounded-full" />
                <span>{t('auth.languageFeature')}</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-white rounded-full" />
                <span>{t('auth.analyticsFeature')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
