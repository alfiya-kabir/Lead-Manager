import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './lib/i18n'
import App from './App.tsx'

// Development utilities
if (import.meta.env.DEV) {
  import('./utils/test-platform-admin').then(module => {
    // Platform admin testing utilities loaded
  })

  import('./test-integration').then(module => {
    // Integration testing utilities loaded
  })

  // import('./test-integration-simple').then(module => {
  //   console.log('🚀 Simple API integration test loaded')
  //   console.log('Run `testSimpleIntegration()` to test with common credentials')
  // })

  // Load comprehensive API integration test suite
  import('./test-suites/api-integration-tests').then(module => {
    // Comprehensive API Integration Test Suite Loaded
  })
}

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,

)
