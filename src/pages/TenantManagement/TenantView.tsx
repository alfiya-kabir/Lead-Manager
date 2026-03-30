import React, { useRef, useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Mail,
  Building,
  Globe,
  CreditCard,
  Users,
  User,
  MapPin,
  Edit,
  Calendar,
  Server,
  Phone,
  Layout,
  MoreHorizontal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TenantService } from '@/services';
import { UserCardSkeleton } from '@/components/ui/Skeleton';
import type { TenantResponse } from '@/types/tenant-types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { PreferencesTab } from '@/pages/Settings/Preferences/PreferencesTab';
import { formatDate } from '@/utils/timeZoneUtils';


interface Props {
  tenant?: TenantResponse | null;
  tenantId?: string | null;
  onClose: () => void;
  onEdit: () => void;
}


export const TenantView = ({ tenant: initialTenant, tenantId, onClose, onEdit }: Props) => {
  const { t } = useTranslation('modules');
  const topRef = useRef<HTMLDivElement>(null);
  const [tenant, setTenant] = useState<TenantResponse | null | undefined>(initialTenant);
  const [isLoading, setIsLoading] = useState(!initialTenant && !!tenantId);
  const [activeTab, setActiveTab] = useState("details");

  // Fetch tenant data if not provided via props (in case of page refresh)
  useEffect(() => {
    if (!initialTenant && tenantId) {
      const fetchTenant = async () => {
        try {
          setIsLoading(true);
          const tenantData: TenantResponse = await TenantService.getTenantById(Number(tenantId));
          setTenant(tenantData);
        } catch (error) {
          setTenant(null);
        } finally {
          setIsLoading(false);
        }
      };
      fetchTenant();
    } else {
      setTenant(initialTenant);
    }
  }, [initialTenant, tenantId]);

  if (isLoading) {
    return <UserCardSkeleton />;
  }

  if (!tenant) {
    return (
      <div className="w-full">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">{t('tenantView.tenantNotFound')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full" ref={topRef}>
      {/* Header Card */}
      <Card className="mb-6 shadow-sm">
        <CardContent className="p-6 md:pl-8 md:pr-8 md:pt-8">
          <div className="flex flex-col items-center justify-between md:flex-row md:items-start">
            <div className="mb-4 flex flex-1 items-center gap-4 md:mb-0 md:gap-6">
              {/* Avatar */}
              <Avatar className="border-primary-500 h-16 w-16 flex-shrink-0 border-2 md:h-20 md:w-20">
                <AvatarImage
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                    tenant.organizationName || ''
                  )}&background=A78BFA&color=ffffff`}
                  alt={tenant.organizationName || ''}
                />
                <AvatarFallback className="bg-primary-500 text-lg font-semibold text-white md:text-xl">
                  {(tenant.organizationName || '')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </AvatarFallback>
              </Avatar>

              {/* Name and Info */}
              <div className="flex-1 text-center md:text-left">
                <div className="mb-2 flex flex-col items-center gap-2 md:flex-row md:items-center">
                  <h2 className="text-xl font-bold text-muted-foreground md:text-2xl">
                    {tenant.organizationName}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2 md:mt-0">
                    <StatusBadge status={tenant.status} type="status" />
                    <StatusBadge
                      status={tenant.provisioningStatus}
                      type="provisioning"
                    />
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                      {tenant.subscriptionPlan}
                    </span>
                  </div>
                </div>
                <p className="max-w-md truncate text-sm text-gray-500 dark:text-gray-400">
                  {tenant.description || tenant.tenantKey}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex w-full flex-col gap-2 md:w-auto">
              <Button
                onClick={onEdit}
                className="rounded-md bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-medium text-white shadow-md hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
              >
                <Edit className="mr-2 h-4 w-4 text-white" />
                {t('tenant.edit', 'Edit')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card className="mb-6 shadow-sm">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="details">{t('tenantView.details', 'Details')}</TabsTrigger>
              <TabsTrigger value="preferences">{t('tenantView.preferences', 'Preferences')}</TabsTrigger>
            </TabsList>

            {/* Details Tab - Original content */}
            <TabsContent value="details" className="p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Admin User Information - Left side, 40% width */}
              <div className="md:col-span-4 lg:border-r lg:pr-6 xl:col-span-3">
                <h3 className="mb-4 text-lg font-semibold text-gray-600 dark:text-gray-200">
                  {t('tenantView.adminUser')}
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start">
                    <User className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t('tenantView.adminUsername')}
                      </p>
                      <p className="text-base text-muted-foreground">
                        {tenant.adminName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Mail className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t('tenantView.adminEmail')}
                      </p>
                      <p className="text-base text-muted-foreground">
                        {tenant.adminEmail}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <User className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t('tenantView.adminFirstName')}
                      </p>
                      <p className="text-base text-muted-foreground">
                        {tenant.adminFirstName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <User className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t('tenantView.adminLastName')}
                      </p>
                      <p className="text-base text-muted-foreground">
                        {tenant.adminLastName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Phone className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t('tenantView.adminPhoneNumber')}
                      </p>
                      <p className="text-base text-muted-foreground">
                        {tenant.phoneNumber}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right side - 60% width containing two sections stacked vertically */}
              <div className="space-y-6 md:col-span-8 xl:col-span-9">
                {/* Tenant Information Section */}
                <div className="border-b pb-6">
                  <h3 className="mb-4 text-lg font-semibold text-gray-600 dark:text-gray-200">
                    {t('tenantView.tenantInformation')}
                  </h3>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
                    <div className="flex items-start">
                      <Globe className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.tenantKey')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.tenantKey}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Building className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.name')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.organizationName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Globe className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.domain')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.fullDomainName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <CreditCard className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.subscriptionTier')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.subscriptionPlan}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <MapPin className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.timezone')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.timezone}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Globe className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.language')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.primaryLanguage}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Users className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.maxUsers')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.maxUsers}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <User className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.maxLeads')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant?.maxLeads}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Server className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.maxStorage')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant?.maxStorageGb} GB
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Information Section */}
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-600 dark:text-gray-200">
                    {t('tenantView.additionalInfo')}
                  </h3>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-3">
                    <div className="flex items-start">
                      <Calendar className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.createdAt')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {formatDate(tenant.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Calendar className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.updatedAt')}
                        </p>
                        {tenant.updatedAt && (
                          <p className="text-base text-muted-foreground">
                            {formatDate(tenant.updatedAt)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Building className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.template')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.industryTemplateId}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Globe className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.currency')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.currency}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Globe className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.dateFormat')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.dateFormat}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Globe className="mr-3 mt-0.5 h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {t('tenantView.timeFormat')}
                        </p>
                        <p className="text-base text-muted-foreground">
                          {tenant.timeFormat}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

            {/* Preferences Tab - Using PreferencesTab component in read-only mode */}
            <TabsContent value="preferences" className="p-6">
              <PreferencesTab tenantId={tenant.id} viewMode={true} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
