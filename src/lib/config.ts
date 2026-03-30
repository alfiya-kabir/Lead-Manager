/**
 * Application Configuration
 * Centralized configuration management for different environments
 */

export interface AppConfig {
  api: {
    baseUrl: string
    timeout: number
    retryAttempts: number
    retryDelay: number
  }
  features: {
    useDummyDataFallback: boolean
    healthCheckEnabled: boolean
    healthCheckInterval: number
  }
  ui: {
    showConnectionStatus: boolean
    showDataSourceIndicator: boolean
  }
  app: {
    name: string
    version: string
    environment: 'development' | 'staging' | 'production'
  }
}

const createConfig = (): AppConfig => {
  const env = import.meta.env.MODE as 'development' | 'staging' | 'production'
  
  const baseConfig: AppConfig = {
    api: {
      baseUrl: window.env?.API_BASE_URL || import.meta.env.VITE_API_BASE_URL,
      timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '30000'),
      retryAttempts: parseInt(import.meta.env.VITE_API_RETRY_ATTEMPTS || '3'),
      retryDelay: parseInt(import.meta.env.VITE_API_RETRY_DELAY || '1000')
    },
    features: {
      useDummyDataFallback: import.meta.env.VITE_USE_DUMMY_FALLBACK !== 'false',
      healthCheckEnabled: import.meta.env.VITE_HEALTH_CHECK_ENABLED !== 'false',
      healthCheckInterval: parseInt(import.meta.env.VITE_HEALTH_CHECK_INTERVAL || '30000')
    },
    ui: {
      showConnectionStatus: import.meta.env.VITE_SHOW_CONNECTION_STATUS !== 'false',
      showDataSourceIndicator: import.meta.env.VITE_SHOW_DATA_SOURCE_INDICATOR !== 'false'
    },
    app: {
      name: import.meta.env.VITE_APP_NAME || 'Lead Management MVP',
      version: import.meta.env.VITE_APP_VERSION || '1.0.0',
      environment: env
    }
  }

  // Environment-specific overrides
  switch (env) {
    case 'development':
      return {
        ...baseConfig,
        features: {
          ...baseConfig.features,
          useDummyDataFallback: true,
          healthCheckEnabled: true,
          healthCheckInterval: 10000 // Check every 10 seconds in dev
        },
        ui: {
          ...baseConfig.ui,
          showConnectionStatus: true,
          showDataSourceIndicator: true
        }
      }

    case 'staging':
      return {
        ...baseConfig,
        features: {
          ...baseConfig.features,
          useDummyDataFallback: false, // No fallback in staging
          healthCheckEnabled: true,
          healthCheckInterval: 30000
        },
        ui: {
          ...baseConfig.ui,
          showConnectionStatus: true,
          showDataSourceIndicator: false
        }
      }

    case 'production':
      return {
        ...baseConfig,
        features: {
          ...baseConfig.features,
          useDummyDataFallback: false, // No fallback in production
          healthCheckEnabled: true,
          healthCheckInterval: 60000 // Check every minute in prod
        },
        ui: {
          ...baseConfig.ui,
          showConnectionStatus: false,
          showDataSourceIndicator: false
        }
      }

    default:
      return baseConfig
  }
}

export const config = createConfig()

// Helper functions for configuration access
export const isProduction = () => config.app.environment === 'production'
export const isDevelopment = () => config.app.environment === 'development'
export const isStaging = () => config.app.environment === 'staging'

export const getApiBaseUrl = () => config.api.baseUrl
export const getApiTimeout = () => config.api.timeout

export const shouldUseDummyFallback = () => config.features.useDummyDataFallback
export const shouldShowConnectionStatus = () => config.ui.showConnectionStatus

// Additional config functions for backward compatibility
export const getMaxRetryAttempts = () => config.api.retryAttempts
export const getRequestTimeout = () => config.api.timeout
export const isFeatureEnabled = (feature: string) => {
  switch (feature) {
    case 'connectionStatusIndicator':
      return config.ui.showConnectionStatus
    case 'dummyDataFallback':
      return config.features.useDummyDataFallback
    case 'healthCheck':
      return config.features.healthCheckEnabled
    default:
      return false
  }
}
export const isDebugMode = () => config.app.environment === 'development'

// Create configService object for backward compatibility
export const configService = {
  getApiBaseUrl,
  getRequestTimeout,
  getMaxRetryAttempts,
  isFeatureEnabled,
  isDebugMode
}
export default config