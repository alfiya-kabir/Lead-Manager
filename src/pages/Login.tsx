import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, LogIn, Globe, Sun, Moon } from 'lucide-react'
import { useAuthStore } from '@/store/auth-store'
import { useThemeStore, useLanguageStore } from '@/store'
import { Button, Input } from '@/components/ui'
import type { LoginCredentials } from '@/types'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui'
import type { LanguageInfo } from '@/store/language-store'

interface LoginFormData {
  email: string
  password: string
  tenantKey?: string
  rememberMe?: boolean
}

export function Login() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, setTheme } = useThemeStore()
  const { language, setLanguage } = useLanguageStore()
  const { login, isLoading, error, isAuthenticated, setError } = useAuthStore()

  const [showPassword, setShowPassword] = useState(false)
  const [loginType, setLoginType] = useState<'tenant' | 'platform'>('tenant')

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
    reset,
    clearErrors
  } = useForm<LoginFormData>({
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      tenantKey: '',
      rememberMe: false
    }
  })

  // Clear errors when switching login types or typing
  useEffect(() => {
    if (error) {
      setError(null)
    }
  }, [watch('email'), watch('password'), watch('tenantKey'), loginType, setError])

  // Reset form when switching login types
  useEffect(() => {
    reset();
    clearErrors();
  }, [loginType, reset, clearErrors]);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/'
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, location])

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  const availableLanguages: LanguageInfo[] = [
    { code: 'en', name: 'English', direction: 'ltr' },
    { code: 'ar', name: 'Arabic', direction: 'rtl' },
  ];

  const currentLangInfo = availableLanguages.find(l => l.code === language) || availableLanguages[0];

  const handleLanguageChange = (lang: LanguageInfo) => {
    setLanguage(lang);
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      clearErrors()

      const credentials: LoginCredentials = {
        email: data.email.trim(),
        password: data.password,
        rememberMe: data.rememberMe
      }

      // Add tenant key for tenant login
      if (loginType === 'tenant' && data.tenantKey) {
        credentials.tenantKey = data.tenantKey.trim()
      }

      await login(credentials)

      // Redirect to root path to let DashboardRedirect handle routing based on permission module
      navigate('/', { replace: true })

    } catch (error) {
      // Error is handled by the auth store
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Login form */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-md w-full space-y-8">
          {/* Header controls */}
          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              {/* Theme toggle */}
              {/*
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="p-2"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </Button>
              */}

              {/* Language Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-9 px-3"
                    title={currentLangInfo ? currentLangInfo.name : t('language.Language')}
                  >
                    <Globe className="h-4 w-4 mr-2" />
                    {currentLangInfo?.code.toUpperCase()}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  {availableLanguages.map((lang: LanguageInfo) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang)}
                      className={currentLangInfo?.code === lang.code ? 'font-semibold text-blue-700 dark:text-blue-400' : ''}
                    >
                      {lang.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Logo and title */}
          <div className="text-center">
            <div className="mx-auto h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
              <LogIn className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              {t('auth.signIn')}
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {t('auth.signInDescription')}
            </p>
          </div>

          {/* Login type selector */}
          <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setLoginType('tenant')}
              className={cn(
                'flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors',
                loginType === 'tenant'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              )}
            >
              {t('auth.tenantLogin')}
            </button>
            <button
              type="button"
              onClick={() => setLoginType('platform')}
              className={cn(
                'flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors',
                loginType === 'platform'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              )}
            >
              {t('auth.platformLogin')}
            </button>
          </div>

          {/* Login form */}
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              {/* Tenant Key (only for tenant login) */}
              {loginType === 'tenant' && (
                <div>
                  <label htmlFor="tenantKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('auth.tenantKey')}
                  </label>
                  <Input
                    id="tenantKey"
                    type="text"
                    placeholder={t('auth.tenantKeyPlaceholder')}
                    {...register('tenantKey', {
                      required: loginType === 'tenant' ? t('auth.tenantKeyRequired') : false,
                      minLength: {
                        value: 2,
                        message: t('auth.tenantKeyMinLength')
                      },
                      maxLength: {
                        value: 256,
                        message: t('auth.tenantKeyMaxLength')
                      }
                    })}
                    className={errors.tenantKey ? 'border-red-500' : ''}
                  />
                  {errors.tenantKey && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                      {errors.tenantKey.message}
                    </p>
                  )}
                </div>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('auth.email')}
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t('auth.emailPlaceholder')}
                  {...register('email', {
                    required: t('auth.emailRequired'),
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: t('auth.emailInvalid')
                    },
                    maxLength: {
                      value: 256,
                      message: t('auth.emailMaxLength')
                    }
                  })}
                  className={errors.email ? 'border-red-500' : ''}
                />                {errors.email && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t('auth.passwordPlaceholder')}
                    {...register('password', {
                      required: t('auth.passwordRequired'),
                      minLength: {
                        value: 6,
                        message: t('auth.passwordMinLength')
                      },
                      maxLength: {
                        value: 256,
                        message: t('auth.passwordMaxLength')
                      }
                    })}
                    className={cn(
                      'pr-10',
                      errors.password ? 'border-red-500' : ''
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Remember me */}
              {/* <div className="flex items-center">
                <input
                  id="rememberMe"
                  type="checkbox"
                  {...register('rememberMe')}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded dark:border-gray-600 dark:bg-gray-700"
                />
                <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                  {t('auth.rememberMe')}
                </label>
              </div> */}
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              disabled={!isValid || isLoading}
              className="w-full flex justify-center items-center"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              ) : (
                <LogIn className="h-4 w-4 mr-2" />
              )}
              {isLoading ? t('auth.signingIn') : t('auth.signIn')}
            </Button>
          </form>

          {/* Forgot Password Link */}
          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
            >
              {t('auth.forgotPassword.linkText')}
            </button>
          </div>

          {/* Footer */}
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {t('auth.loginFooter')}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">v2403.0</p>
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

export default Login