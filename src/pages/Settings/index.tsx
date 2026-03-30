import React, { useEffect, useState } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Mail,
  MailIcon,
  Contact
} from 'lucide-react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/Tabs';
import { ProfileTab } from './ProfileTab';
import { EmailTab } from './EmailTab';
import { useMobile } from '@/hooks/useMobile';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store';
import { isPlatformUser } from '@/utils/validations';
import { ContactsTab } from './Contacts/ContactsTab';
import { PreferencesTab } from './Preferences/PreferencesTab';
import { PageHeader } from '@/components/common/PageHeader';
import { useSearchParams } from 'react-router-dom';

interface SettingsProps { }

export const Settings: React.FC<SettingsProps> = () => {
  const { isMobile } = useMobile();
  const { t } = useTranslation('modules');
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'profile';
  const [activeTab, setActiveTab] = useState(defaultTab);
  
  //  NEW: sync active tab to URL whenever it changes
  useEffect(() => {
    setSearchParams({ tab: activeTab });
  }, [activeTab, setSearchParams]);

  const tabList = [
    { id: 'profile', label: t('settings.tabs.profile'), icon: User },
    ...(isPlatformUser(user?.userType)
      ? [{ id: 'emailConfig', label: t('settings.tabs.emailConfig'), icon: Mail }]
      : []),
    { id: 'contact', label: t('settings.tabs.contact'), icon: Contact },
    ...(!isPlatformUser(user?.userType)
      ? [{ id: 'preferences', label: t('settings.tabs.preferences'), icon: SettingsIcon }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('settings.heading')}
        subtitle={t('settings.subHeading')}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        {/* Tab Navigation */}
        <div className={`${isMobile ? 'overflow-x-auto' : ''}`}>
          <TabsList className={`grid h-auto ${isMobile ? 'grid-flow-col w-max' : 'grid-cols-6'} gap-1 p-1`}>
            {tabList.map(tab => {
              const IconComponent = tab.icon;
              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className={`flex items-center gap-2 ${isMobile ? 'whitespace-nowrap px-4' : ''}`}
                >
                  <IconComponent className="w-4 h-4 flex-shrink-0" />
                  <span>{tab.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {/* Profile Settings */}
        <TabsContent value="profile" className="space-y-6">
          <ProfileTab />
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="emailConfig" className="space-y-6">
          <EmailTab />
        </TabsContent>

        {/* Contact Settings */}
        <TabsContent value="contact" className="space-y-6">
          <ContactsTab />
        </TabsContent>

        {/* Preference Settings */}
        <TabsContent value="preferences" className="space-y-6">
          <PreferencesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};