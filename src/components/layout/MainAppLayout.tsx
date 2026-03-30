import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
import { useUIStore } from '@/store/ui-store';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { cn } from '@/lib/utils';

/**
 * Main Application Layout
 * Unified layout component used by all users regardless of role
 * Sidebar items are dynamically generated based on user permissions
 */
export const MainAppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuthStore();
  const { sidebarOpen: uiSidebarOpen, setSidebarOpen: setUISidebarOpen } = useUIStore();

  // Define routes that should auto-collapse the sidebar on initial load
  const autoCollapseRoutes: string[] = []; // We now use query params for these
  const searchParams = new URLSearchParams(location.search);
  const isFormBuilderCreate = location.pathname === '/external-forms' && (searchParams.get('action') === 'create' || searchParams.get('action') === 'edit');
  const isWorkflowCreate = location.pathname === '/workflow' && (searchParams.get('action') === 'create' || searchParams.get('action') === 'edit' || searchParams.get('action') === 'view');
  const isOnAutoCollapseRoute = autoCollapseRoutes.includes(location.pathname) || isFormBuilderCreate || isWorkflowCreate;

  // State to track if we've auto-collapsed for the current route
  const [hasAutoCollapsed, setHasAutoCollapsed] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(!uiSidebarOpen);

  // Close mobile sidebar when route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Auto-collapse sidebar when first visiting workflow route
  useEffect(() => {
    if (isOnAutoCollapseRoute && !hasAutoCollapsed && uiSidebarOpen) {
      // Auto-collapse the sidebar and update both local and UI store state
      setSidebarCollapsed(true);
      setUISidebarOpen(false);
      setHasAutoCollapsed(true); // Mark that we've auto-collapsed for this route session
    } else if (!isOnAutoCollapseRoute && hasAutoCollapsed) {
      // Reset the flag when navigating away from auto-collapse route
      setHasAutoCollapsed(false);
    }
  }, [location.pathname, isOnAutoCollapseRoute, hasAutoCollapsed, uiSidebarOpen, setUISidebarOpen]);

  // Sync local state with UI store when it changes (for normal behavior)
  useEffect(() => {
    setSidebarCollapsed(!uiSidebarOpen);
  }, [uiSidebarOpen]);

  // Determine if we're in RTL mode
  const isRTL = document.dir === 'rtl' || document.documentElement.dir === 'rtl';

  return (
    <div className={cn("h-screen flex bg-gray-50 dark:bg-gray-900", isRTL && "rtl")}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-5 bg-gray-600 bg-opacity-75 transition-opacity lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 z-10 w-64 shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full",
        sidebarCollapsed && "lg:w-16",
        isRTL && "right-0 lg:right-auto"
      )}>
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => {
            // Normal toggle behavior - just update the UI store
            setUISidebarOpen(!uiSidebarOpen);
          }}
          onCloseMobile={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="bg-white shadow-sm z-10">
          <AppHeader
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            sidebarCollapsed={sidebarCollapsed}
            user={user}
          />
        </header>

        {/* Page content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-6">
            <div className="max-w-100 mx-auto px-4 sm:px-6 lg:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainAppLayout;
