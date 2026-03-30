/**
 * Health Check Service
 * Monitors backend API availability and connection status
 */

import { config } from '@/lib/config'

export interface BackendStatus {
  isOnline: boolean;
  isHealthy: boolean;
  responseTime: number;
  lastChecked: Date;
  lastHealthy: Date | null;
  consecutiveFailures: number;
  version?: string;
  service?: string;
  error?: string;
}

export interface HealthCheckOptions {
  timeout?: number
  retryAttempts?: number
  retryDelay?: number
}

class HealthCheckService {
  private backendStatus: BackendStatus = {
    isOnline: false,
    isHealthy: false,
    lastChecked: new Date(),
    lastHealthy: null,
    responseTime: 0,
    consecutiveFailures: 0,
    error: 'Not checked'
  }
  
  private checkInterval?: NodeJS.Timeout
  private subscribers: Array<(status: BackendStatus) => void> = []
  private isChecking = false

  /**
   * Start automatic health monitoring
   */
  // startMonitoring(): void {
  //   if (this.checkInterval) {
  //     this.stopMonitoring()
  //   }

  //   // Initial check
  //   this.checkHealth()

  //   // Set up periodic checks
  //   if (config.features.healthCheckEnabled) {
  //     this.checkInterval = setInterval(() => {
  //       this.checkHealth()
  //     }, config.features.healthCheckInterval)
  //   }
  // }

  /**
   * Stop automatic health monitoring
   */
  stopMonitoring(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval)
      this.checkInterval = undefined
    }
  }

  /**
   * Subscribe to health status changes
   */
  subscribe(callback: (status: BackendStatus) => void): () => void {
    this.subscribers.push(callback)
    
    // Immediately call with current status
    callback(this.backendStatus)
    
    // Return unsubscribe function
    return () => {
      const index = this.subscribers.indexOf(callback)
      if (index > -1) {
        this.subscribers.splice(index, 1)
      }
    }
  }

  /**
   * Get current health status
   */
  getHealthStatus(): BackendStatus {
    return { ...this.backendStatus }
  }

  /**
   * Manually trigger a health check
   */
  async checkHealth(options: HealthCheckOptions = {}): Promise<BackendStatus> {
    if (this.isChecking) {
      return this.backendStatus
    }

    this.isChecking = true
    const startTime = Date.now()

    try {
      const timeout = options.timeout || config.api.timeout
      const retryAttempts = options.retryAttempts || 1

      let lastError: string | undefined
      let isHealthy = false
      let version: string | undefined
      let service: string | undefined

      for (let attempt = 1; attempt <= retryAttempts; attempt++) {
        try {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), timeout)

          const response = await fetch(`${config.api.baseUrl}/api/health`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            signal: controller.signal
          })

          clearTimeout(timeoutId)

          if (response.ok) {
            const healthData = await response.json()
            isHealthy = true
            version = healthData.version || healthData.data?.version
            service = healthData.service || healthData.data?.service || 'Lead Management API'
            lastError = undefined
            break
          } else {
            lastError = `HTTP ${response.status}: ${response.statusText}`
          }
        } catch (error) {
          if (error instanceof Error && error.name === 'AbortError') {
            lastError = `Request timeout after ${timeout}ms`
          } else if (error instanceof Error) {
            lastError = error.message
          } else {
            lastError = 'Unknown error occurred'
          }

          // Wait before retry (except on last attempt)
          if (attempt < retryAttempts) {
            const delay = options.retryDelay || config.api.retryDelay
            await new Promise(resolve => setTimeout(resolve, delay))
          }
        }
      }

      const responseTime = Date.now() - startTime
      
      if (isHealthy) {
        this.backendStatus.consecutiveFailures = 0;
        this.backendStatus.lastHealthy = new Date();
      } else {
        this.backendStatus.consecutiveFailures++;
      }

      this.backendStatus = {
        ...this.backendStatus,
        isOnline: isHealthy,
        isHealthy,
        lastChecked: new Date(),
        responseTime,
        error: lastError,
        version,
        service,
      }

    } catch (error) {
      this.backendStatus.consecutiveFailures++;
      this.backendStatus = {
        ...this.backendStatus,
        isOnline: false,
        isHealthy: false,
        lastChecked: new Date(),
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Health check failed',
      }
    } finally {
      this.isChecking = false
    }

    // Notify subscribers
    this.notifySubscribers()

    return this.backendStatus
  }
  
  async forceCheck(): Promise<BackendStatus> {
    return this.checkHealth();
  }


  /**
   * Check if backend is currently available
   */
  isBackendAvailable(): boolean {
    return this.backendStatus.isHealthy
  }

  /**
   * Get a quick connection test (lighter than full health check)
   */
  async quickConnectionTest(): Promise<boolean> {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // Quick 5s timeout

      const response = await fetch(`${config.api.baseUrl}/api/health`, {
        method: 'HEAD',
        signal: controller.signal
      })

      clearTimeout(timeoutId)
      return response.ok
    } catch {
      return false
    }
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => {
      try {
        callback(this.backendStatus)
      } catch (error) {
      }
    })
  }

  /**
   * Get human-readable status message
   */
  getStatusMessage(): string {
    if (this.backendStatus.isHealthy) {
      return `Connected to ${this.backendStatus.service || 'API'}`
    } else {
      return this.backendStatus.error || 'Connection failed'
    }
  }

  /**
   * Get connection quality indicator
   */
  getConnectionQuality(): 'excellent' | 'good' | 'poor' | 'offline' {
    if (!this.backendStatus.isHealthy) {
      return 'offline'
    }

    const responseTime = this.backendStatus.responseTime || 0
    
    if (responseTime < 200) return 'excellent'
    if (responseTime < 500) return 'good'
    return 'poor'
  }
}

// Create singleton instance
export const healthCheckService = new HealthCheckService()

// Auto-start monitoring in development
// if (config.features.healthCheckEnabled) {
//   healthCheckService.startMonitoring()
// }

export default healthCheckService
