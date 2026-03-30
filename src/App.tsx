import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useThemeStore, useLanguageStore } from '@/store'
import { useAuthStore } from '@/store/auth-store'
import { MainAppLayout } from '@/components/layout/MainAppLayout'
import { ProtectedRoute } from '@/components/auth'
import { AccessDenied } from '@/components/common/AccessDeniedCard'
import { ScrollToTop } from '@/components/common/ScrollToTop'
// import { ConnectionToast } from '@/components/ui'
import { ReferenceDataProvider } from '@/contexts/ReferenceDataContext'
import { Login, DashboardManagement } from '@/pages'
import TenantManagement from '@/pages/TenantManagement'
import CategoryManager from '@/pages/CategoryManager'
import DataEditor from '@/pages/DataEditor'
import UserManagement from '@/pages/UserManagement'
import { ToastProvider } from '@/contexts/ToastContext'
import TemplatesManagement from '@/pages/TemplatesManagement'
import LeadsManagement from './pages/LeadsManagement'
import { LeadsKanban } from './pages/PipelineManagement'
import StrategicActionsPage from './pages/StrategicActionsPage'
import { Settings } from './pages/Settings'
import ForgotPassword from './pages/ForgotPassword'
import ResetPasswordPage from './pages/ResetPasswordPage'
import Contacts from './pages/ContactsManagement'
import FormBuilder from './pages/FormBuilderManagement/FormBuilder'
import FormBuilderManagement from './pages/FormBuilderManagement/Dashboard'
import { WorkflowListing } from './pages/WorkflowTransitionManager/Dashboard'
import WorkflowBuilder from './pages/WorkflowTransitionManager/Builder'





/**
 * DashboardRedirect Component
 * Redirects users to the appropriate page based on their first permission module
 * after login, instead of always going to the default dashboard.
 */
function DashboardRedirect() {
  const { user } = useAuthStore();

  // Mapping of permission modules to their corresponding routes
  const moduleToRouteMap: Record<string, string> = {
    'Dashboard': '/dashboard',
    'Template': '/template',
    'Tenant': '/tenants',
    'Reference Data': '/dynamic-field',
    'Users': '/users',
    'Leads & Enrollment': '/lead',
    'Analytics': '/analytics',
    'Lead Management': '/lead',
    'Pipeline': '/pipeline',
    'Teams & contacts': '/contacts',
    'Contacts': '/contacts',
  };

  // Redirect to the route corresponding to the user's first permission module
  if (user?.permissions && user?.permissions.length > 0) {
    const firstModule = user.permissions[0]?.module;  // Get first module from user permissions
    if (firstModule && moduleToRouteMap[firstModule]) {
      return <Navigate to={moduleToRouteMap[firstModule]} replace />;  // Navigate to first module's route
    }
  }

  // Default to dashboard if no permissions exist or no mapping is found
  return <Navigate to="/dashboard" replace />
}

// Route Configuration Interface and Array
interface RouteConfig {
  path: string
  element: React.ReactNode
  requiredModule?: string
}

const appRoutes: RouteConfig[] = [
  // Dashboard
  { path: 'dashboard', element: <DashboardManagement />, requiredModule: 'Dashboard' },

  // Lead Management
  { path: 'lead', element: <LeadsManagement />, requiredModule: 'Leads & Enrollment' },
  { path: 'pipeline', element: <LeadsKanban />, requiredModule: 'Leads & Enrollment' },

  // Contacts
  { path: 'contacts', element: <Contacts />, requiredModule: 'Teams & contacts' },

  // Analytics
  { path: 'strategic-actions', element: <StrategicActionsPage />, requiredModule: 'Dashboard' },

  // User Management
  { path: 'users', element: <UserManagement />, requiredModule: 'Users' },

  // Reference Data
  { path: 'dynamic-field', element: <CategoryManager />, requiredModule: 'Reference Data' },
  { path: 'workflow', element: <WorkflowListing />, requiredModule: 'Reference Data' },
  { path: 'items', element: <DataEditor />, requiredModule: 'Reference Data' },

  // Platform Admin
  { path: 'tenants', element: <TenantManagement />, requiredModule: 'Tenant' },
  { path: 'template', element: <TemplatesManagement />, requiredModule: 'Template' },

  // Settings
  { path: 'settings', element: <Settings />, requiredModule: 'Settings' },

  // Form Builder
  { path: 'external-forms', element: <FormBuilderManagement />, requiredModule: 'Settings' },

  // General (Placeholders)
  { path: 'appointments', element: <div>Appointments - Coming Soon</div> },

  // 404 - Page Not Found (inside layout)
  {
    path: '*',
    element: <AccessDenied
      title="404"
      message="The page you are looking for does not exist."
      className="min-h-[calc(100vh-9rem)]"
    />
  }
]

function App() {
  const { initializeTheme } = useThemeStore()
  const { initializeLanguage } = useLanguageStore()
  const { checkAuthStatus, logout, user } = useAuthStore()

  useEffect(() => {
    // Initialize theme, language, and auth on app start
    initializeTheme()
    initializeLanguage()
    checkAuthStatus()

    // Listen for global refresh  auth-failure events to trigger logout
    const handleAuthFailure = () => {
      logout();
    };
    window.addEventListener('auth-failure', handleAuthFailure);
    return () => {
      window.removeEventListener('auth-failure', handleAuthFailure);
    };

  }, [initializeTheme, initializeLanguage, checkAuthStatus, logout])

  // Dynamically set document title based on tenant key
  useEffect(() => {
    if (user?.tenantKey) {
      document.title = `Lead Manager - ${user.tenantKey}`;
    } else {
      document.title = 'Lead Manager';
    }
  }, [user?.tenantKey]);

  return (
    <Router>
      <ScrollToTop />
      <ToastProvider>
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={8}
          containerClassName=""
          containerStyle={{}}
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--background)',
              color: 'var(--foreground)',
              border: '1px solid var(--border)',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />

        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Root redirect based on user role */}
          <Route path="/" element={
            <ProtectedRoute>
              <DashboardRedirect />
            </ProtectedRoute>
          } />

          {/* Unified App Layout - All authenticated users */}
          <Route path="/" element={
            <ProtectedRoute>
              <MainAppLayout />
            </ProtectedRoute>
          }>
            {appRoutes.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={
                  route.requiredModule ? (
                    <ProtectedRoute requiredModule={route.requiredModule}>
                      {route.element}
                    </ProtectedRoute>
                  ) : (
                    route.element
                  )
                }
              />
            ))}
          </Route>
          {/* </Route> */}

          {/* Catch all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </ToastProvider>
    </Router>
  )
}

export default App
