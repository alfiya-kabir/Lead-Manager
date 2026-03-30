import React, { useState, useEffect, useMemo } from 'react';
import { Form, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Database,
  BarChart3,
  Home,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  FolderTree,
  Users,
  Building2,
  FileText,
  UserCog,
  LayoutDashboard,
  ListTodo,
  Users2,
  FileSpreadsheet,
  Settings2,
  type LucideIcon,
  AlertTriangle,
  HelpCircle,
  Group,
  User,
  Phone,
  GitBranch,
  FileEditIcon,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui';

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

interface ModulePermission {
  module: string;
  haveSubmodule: boolean;
  permission: Array<{
    subModule: string;
    actions: string[];
  }>;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
  badge?: string;
  children?: NavItem[];
  permission?: string;
}

// Map module names to their corresponding icons
const MODULE_ICONS: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard,
  Template: FileText,
  Tenant: Building2,
  'Reference Data': Database,
  Users: Users2,
  'Leads & Enrollment': ListTodo,
  Lead: Users,
  Analytics: BarChart3,
  Settings: Settings2,
  'Lead Management': ListTodo,
  Pipeline: FolderTree,
  'Teams & contacts': User,
  contacts: Phone,
  Automation: GitBranch,
  'External Forms': FileEditIcon,
  Workflow: GitBranch,
};

// Map module names to their corresponding routes based on user type
const getModuleRoute = (module: string): string => {
  const baseRoutes: Record<string, string> = {
    Dashboard: '/dashboard',
    Template: '/template',
    Tenant: '/tenants',
    'Reference Data': '/dynamic-field',
    Users: '/users',
    'Leads & Enrollment': '/lead',
    Analytics: '/analytics',
    'Lead Management': '/lead',
    Pipeline: '/pipeline',
    'Teams & contacts': '/contacts',
    'Contacts': '/contacts',
    'External Forms': '/external-forms',
  };

  return baseRoutes[module] || '/';
};

export const AppSidebar: React.FC<AppSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const location = useLocation();
  const { t } = useTranslation('common');
  const { user } = useAuthStore();
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Generate navigation items based on permissions
  const generateNavigationItems = (
    permissions: ModulePermission[]
  ): NavItem[] => {
    if (!permissions || permissions.length === 0) return [];

    return permissions.map((permission) => {
      const { module, haveSubmodule, permission: subModules } = permission;
      const Icon = MODULE_ICONS[module] || FileText;

      const baseItem: NavItem = {
        name: t(`menu.${module}`),
        href: getModuleRoute(module),
        icon: Icon,
        permission: `${module.toLowerCase()}:view`,
      };

      if (haveSubmodule && subModules && subModules.length > 0) {
        baseItem.children = subModules.map((subModule) => ({
          name: t(`menu.${subModule.subModule}`),
          href: `/${subModule.subModule.toLowerCase().replace(/\s+/g, '-')}`,
          icon: MODULE_ICONS[subModule.subModule] || FileText,
          permission: `${module.toLowerCase()}:${subModule.subModule.toLowerCase()}:view`,
        }));
      }

      return baseItem;
    });
  };

  // Get filtered navigation items based on user permissions
  const getFilteredNavigationItems = (): NavItem[] => {
    if (!user?.permissions) return [];
    const navItems = generateNavigationItems(user.permissions);
    return navItems.filter((item) => item.href !== '#');
  };

  const navigationItems = useMemo(
    () => getFilteredNavigationItems(),
    [user?.permissions, t]
  );

  useEffect(() => {
    const activeParent = navigationItems.find(
      (item) =>
        item.children &&
        item.children.some((child) => location.pathname.startsWith(child.href))
    );
    if (activeParent) {
      setOpenMenu(activeParent.name);
    }
  }, [location.pathname, navigationItems]);

  const handleParentClick = (name: string) => {
    // If sidebar is collapsed, expand it first to show submodules
    if (collapsed) {
      onToggleCollapse();
    }
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  const isExactMatch = (href: string) => {
    return location.pathname === href;
  };

  const hasActiveChild = (item: NavItem) => {
    if (!item.children) return false;
    return item.children.some((child) => isExactMatch(child.href));
  };

  const renderNavItem = (item: NavItem, isChild = false) => {
    const hasChildren = item.children && item.children.length > 0;

    if (hasChildren) {
      const isActive = hasActiveChild(item);
      return (
        <button
          key={item.name}
          onClick={() => handleParentClick(item.name)}
          className={cn(
            'group flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            isActive
              ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
              : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700',
            collapsed ? 'justify-center px-2' : ''
          )}
          title={collapsed ? item.name : ''}
        >
          <item.icon
            className={cn(
              'h-5 w-5 flex-shrink-0 transition-colors',
              isActive
                ? 'text-blue-700 dark:text-blue-400'
                : 'text-gray-400 group-hover:text-gray-500 dark:text-gray-400',
              !collapsed && 'mr-3'
            )}
          />
          {!collapsed && (
            <span className="flex-1 truncate text-left">{item.name}</span>
          )}
          {!collapsed && (
            <ChevronRight
              className={cn(
                'h-4 w-4 transition-transform',
                openMenu === item.name && 'rotate-90'
              )}
            />
          )}
        </button>
      );
    }

    const shouldShowBackground = isExactMatch(item.href);

    return (
      <NavLink
        key={item.href}
        to={item.href}
        end
        className={cn(
          'group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          shouldShowBackground
            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
            : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700',
          collapsed ? 'justify-center px-2' : '',
          isChild && !collapsed && 'ml-7'
        )}
        title={collapsed ? item.name : ''}
      >
        <item.icon
          className={cn(
            'h-5 w-5 flex-shrink-0 transition-colors',
            shouldShowBackground
              ? 'text-blue-700 dark:text-blue-400'
              : 'text-gray-400 group-hover:text-gray-500 dark:text-gray-400',
            !collapsed && 'mr-3'
          )}
        />
        {!collapsed && <span className="flex-1 truncate">{item.name}</span>}
        {!collapsed && item.badge && (
          <Badge variant="secondary" className="ml-2 text-xs">
            {item.badge}
          </Badge>
        )}
      </NavLink>
    );
  };

  return (
    <div
      className={cn(
        'flex h-full flex-col border-r border-gray-100 bg-white transition-all duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-800',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          collapsed ? 'h-20 opacity-100' : 'h-20 opacity-100'
        )}
      >
        <div
          className={cn(
            'flex h-full items-center bg-brand-blue py-4 text-white',
            collapsed ? 'justify-center' : 'justify-between px-6'
          )}
        >
          {/* bg-[#9333ea] */}
          {collapsed ? (
            <Building2 className="h-7 w-7" />
          ) : (
            <>
              <div className="flex items-center space-x-2">
                <Building2 className="h-8 w-8" />
                <div className="flex flex-col">
                  <span className="text-lg font-bold">{t('menu.LeadManager')}</span>
                  <span className="text-xs text-blue-200">
                    {user?.userType === 'PLATFORM_ADMIN'
                      ? t('menu.AdminPortal')
                      : user?.tenantKey}
                  </span>
                </div>
              </div>
              <button
                onClick={onCloseMobile}
                className="flex-shrink-0 rounded-md p-1 text-blue-200 hover:bg-blue-700 hover:text-white lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav
        className={cn(
          'flex-1 overflow-y-auto transition-all duration-300 ease-in-out',
          collapsed ? 'px-2 py-4' : 'px-4 py-6'
        )}
      >
        <div className="space-y-1">
          {navigationItems.map((item) => (
            <div key={item.name} className="transition-all duration-300">
              {renderNavItem(item)}
              {item.children && (
                <div
                  className={cn(
                    'overflow-hidden transition-all duration-300 ease-in-out',
                    !collapsed && openMenu === item.name
                      ? 'mt-1 max-h-96'
                      : 'max-h-0'
                  )}
                >
                  <div className="space-y-1">
                    {item.children.map((child) => renderNavItem(child, true))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Footer with system status - Always in DOM but hidden when collapsed */}
      <div
        className={cn(
          'overflow-hidden border-t border-gray-100 transition-all duration-300 ease-in-out dark:border-gray-800',
          collapsed ? 'h-0 opacity-0' : 'h-auto opacity-100'
        )}
      >
        <div className="p-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            {/* <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{t('menu.footer')}</span> */}
            {/* <div className="h-2 w-2 flex-shrink-0 animate-pulse rounded-full bg-green-500" /> */}
          </div>

          {/* <div className="mt-2 flex items-center justify-between text-xs text-gray-500"> */}
            {/* <span>v1.3</span> */}
            {/* <button className="flex items-center space-x-1 hover:text-gray-700 dark:hover:text-gray-300">
              <HelpCircle className="h-3 w-3" />
              <span>Help</span>
            </button> */}
          {/* </div> */}
        </div>
      </div>

      {/* Collapse button */}
      <div className="border-t border-gray-100 p-2 dark:border-gray-800">
        <button
          onClick={onToggleCollapse}
          className="flex w-full items-center justify-start rounded-md p-2 text-gray-600 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5 transition-transform duration-200" />
              {/* <span className="ml-2 text-sm transition-opacity duration-200">
                Collapse
              </span> */}
            </>
          )}
        </button>
      </div>
    </div>
  );
};
