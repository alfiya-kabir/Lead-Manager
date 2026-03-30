import React, { use, useState } from 'react';
import { Bell, Search, User, LogOut, Moon, Sun, Menu, Settings, Globe } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import type { Language } from '@/store/auth-store';
import { useThemeStore, useLanguageStore } from '@/store';
import { Button, Input } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { formatLabel } from '@/utils/stringUtils';

interface AppHeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
  user: any;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  onToggleSidebar,
  sidebarCollapsed,
  user
}) => {
  const { logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const [selectedLang, setSelectedLang] = useState<Language | null>(null);
  const { t } = useTranslation('forms');
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount] = useState(3); // Mock unread count
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      direction: 'ltr'
      await logout();
    } catch (error) {
    }
  };

  const handleSettings = () => {
    navigate('/settings');
  }


  // Set initial selected language from store or default
  React.useEffect(() => {
    if (user?.languages && user.languages.length > 0) {
      const current = user.languages.find((l: Language) => l.code === language) || user.languages[0];
      setSelectedLang(current);
    }
  }, [user?.languages, language]);

  const handleLanguageChange = (lang: Language) => {
    setSelectedLang(lang);
    setLanguage(lang);
  };

  // Get user role display name
  // const getUserRoleDisplay = (userType: string) => {
  //   const roleMap: Record<string, string> = {
  //     'PLATFORM_ADMIN': 'Platform Admin',
  //     'SUPER_ADMIN': 'Super Admin',
  //     'TEMPLATE_DESIGNER': 'Template Designer',
  //     'PLATFORM_SUPPORT': 'Platform Support',
  //     'TENANT_ADMIN': 'Subscriber Admin',
  //     'DEPARTMENT_MANAGER': 'Department Manager',
  //     'TENANT_USER': 'Subscriber User',
  //     'MARKETING_TEAM': 'Marketing Team'
  //   };
  //   return roleMap[userType] || userType;
  // };

  // Get search placeholder based on user type
  const getSearchPlaceholder = (userType: string) => {
    if (userType?.includes('PLATFORM')) {
      return t('placeholder.searchLeadsContactsCampaigns');
    }
    return t('placeholder.searchTenantsTemplatesUsers');
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between px-4 sm:px-6 py-4">
        {/* Left side - Mobile menu button + Search */}
        <div className="flex items-center flex-1 max-w-lg">
          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="lg:hidden mr-2 h-9 w-9"
          >
            <Menu className="h-4 w-4" />
          </Button>

          {/* Search */}
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder={getSearchPlaceholder(user?.userType || '')}
              className="pl-10 pr-4"
            />
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-9 w-9"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {/* Language Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-9 px-3"
                title={selectedLang ? selectedLang.name : t('label.language')}
              >
                <Globe className="h-4 w-4 mr-2" />
                {selectedLang?.code.toUpperCase()}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {user?.languages && user.languages.length > 0 ? (
                user.languages.map((lang: Language) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang)}
                    className={selectedLang?.code === lang.code ? 'font-semibold text-blue-700 dark:text-blue-400' : ''}
                  >
                    {lang.name}
                  </DropdownMenuItem>
                ))
              ) : (
                <div className="px-4 py-2 text-gray-400 text-sm">No languages</div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>


          {/* Notifications */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 relative"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Notifications
                  </h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {/* Mock notifications */}
                  <div className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          New lead assigned
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          John Doe has been assigned to you
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          2 minutes ago
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          Campaign completed
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Summer campaign has finished successfully
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          1 hour ago
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          System maintenance
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Scheduled maintenance tonight at 2 AM
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          3 hours ago
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <Button variant="ghost" className="w-full text-sm">
                    View all notifications
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                  {user?.avatar && <AvatarImage src={user?.avatar} alt={user?.username} />}
                  <AvatarFallback>
                    {user?.username?.charAt(0)?.toUpperCase() || user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="flex flex-col space-y-1 leading-none">
                  <p className="font-medium text-sm">
                    {user?.firstName && user?.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user?.username || 'User'
                    }
                  </p>
                  <p className="w-[200px] truncate text-xs text-muted-foreground">
                    {user?.email || 'user@example.com'}
                  </p>
                  <div className="flex items-center gap-1">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      user?.userType?.includes('PLATFORM') ? "bg-purple-500" : "bg-green-500"
                    )} />
                    <span className={cn(
                      "text-xs",
                      user?.userType?.includes('PLATFORM')
                        ? "text-purple-600 dark:text-purple-400"
                        : "text-green-600 dark:text-green-400"
                    )}>
                      {/* {getUserRoleDisplay(user?.userType || '')} */}
                      {formatLabel(user?.roleType)}
                    </span>
                  </div>
                  {user?.tenantKey && (
                    <div className="flex items-center gap-1 mt-1 p-1.5 bg-muted/50 rounded-md border border-border/50">
                      <span className="text-xs text-muted-foreground">
                        Tenant: <span className="font-semibold text-foreground tracking-wide">{user.tenantKey}</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSettings}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Bell className="mr-2 h-4 w-4" />
                <span>Notifications</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Click outside to close notifications */}
      {showNotifications && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowNotifications(false)}
        />
      )}
    </header>
  );
};

export default AppHeader;
