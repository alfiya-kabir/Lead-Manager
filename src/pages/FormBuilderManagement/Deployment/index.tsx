import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/Card';
import { BarChart3 } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { JavaScriptEmbedTab } from './components/JavaScriptEmbedTab';
import { IFrameEmbedTab } from './components/IFrameEmbedTab';
import { RestApiTab } from './components/RestApiTab';
import { WordpressPluginTab } from './components/WordpressPluginTab';
import { FormPreviewTab } from './components/FormPreviewTab';
import { SubmissionsTab } from './components/SubmissionsTab';
import { Badge } from '@/components/ui/Badge';
import { useSearchParams } from 'react-router-dom';

interface DeploymentPageProps {
  formId: number | undefined;
  formUuid?: string;
  active?: boolean;
  tenantId?: string;
}

export default function DeploymentPage({
  formId: propFormId,
  formUuid,
  active,
  tenantId = 'tenant_456',
}: DeploymentPageProps) {
  const { t } = useTranslation('modules');
  const [searchParams] = useSearchParams();
  const urlFormId = searchParams.get('id');

  // Use URL formId if prop formId is not provided
  const formId = propFormId || (urlFormId ? parseInt(urlFormId, 10) : undefined);
  // const stats = [
  //   { label: 'Total Views', value: '12,453', change: '↑ 12.5% vs last week', icon: BarChart3, iconBg: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-600' },
  //   { label: 'Submissions', value: '3,821', change: '↑ 8.3% vs last week', icon: BarChart3, iconBg: 'bg-green-50 dark:bg-green-900/20', iconColor: 'text-green-600' },
  //   { label: 'Conversion Rate', value: '30.7%', change: '↑ 2.1% vs last week', icon: BarChart3, iconBg: 'bg-purple-50 dark:bg-purple-900/20', iconColor: 'text-purple-600' },
  //   { label: 'Avg. Time', value: '2m 34s', change: '↓ 12s vs last week', icon: BarChart3, iconBg: 'bg-orange-50 dark:bg-orange-900/20', iconColor: 'text-orange-600' },
  // ];

  return (
    <div className="min-h-screen">
      <div className="max-w-100 mx-auto space-y-6">
        {/* Stats Grid */}
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={index} className="p-4">
              <div className="flex items-center gap-4">
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg}`}
                >
                  <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className={`text-xs ${stat.change.includes('↑') ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div> */}

        {/* Main Content */}
        <Card className="p-6">
          <Tabs defaultValue="preview" variant="underline" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="preview" className="text-base font-semibold">{t('formBuilder.deployment.previewTab')}</TabsTrigger>
              <TabsTrigger value="integration" className="text-base font-semibold">{t('formBuilder.deployment.integrationTab')}</TabsTrigger>
              <TabsTrigger value="submissions" className="text-base font-semibold" disabled>
                {t('formBuilder.deployment.submissionsTab')}
                <Badge variant="secondary" size="sm" className="ml-2 bg-amber-50 text-amber-600 border-amber-100">
                  {t('formBuilder.deployment.integration.inProgress')}
                </Badge>
              </TabsTrigger>
            </TabsList>

            {/* Form Preview Tab */}
            <TabsContent value="preview" className="mt-6">
              <FormPreviewTab formId={formId} formUuid={formUuid} active={active} tenantId={tenantId} />
            </TabsContent>

            {/* Embed Code & Integration Tab */}
            <TabsContent value="integration" className="mt-6">
              <IntegrationTabs formId={formId} tenantId={tenantId} />
            </TabsContent>

            {/* Submissions Tab */}
            <TabsContent value="submissions" className="mt-6">
              <SubmissionsTab />
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}

// Nested Tabs for Integration
function IntegrationTabs({ formId, tenantId }: { formId: undefined | number; tenantId: string }) {
  const { t } = useTranslation('modules');
  
  return (
    <Tabs defaultValue="restapi" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="restapi">{t('formBuilder.deployment.integration.restApi')}</TabsTrigger>
        <TabsTrigger value="javascript" disabled className="opacity-50">
          {t('formBuilder.deployment.integration.javascript')}
          <Badge variant="secondary" size="sm" className="ml-2 bg-amber-50 text-amber-600 border-amber-100">
            {t('formBuilder.deployment.integration.inProgress')}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="iframe" disabled className="opacity-50">
          {t('formBuilder.deployment.integration.iframe')}
          <Badge variant="secondary" size="sm" className="ml-2 bg-amber-50 text-amber-600 border-amber-100">
            {t('formBuilder.deployment.integration.inProgress')}
          </Badge>
        </TabsTrigger>
        {/* <TabsTrigger value="wordpress">{t('formBuilder.deployment.integration.wordpress')}</TabsTrigger> */}
      </TabsList>

      <TabsContent value="javascript" className="mt-6">
        <JavaScriptEmbedTab formId={formId} tenantId={tenantId} />
      </TabsContent>

      <TabsContent value="iframe" className="mt-6">
        <IFrameEmbedTab formId={formId} tenantId={tenantId} />
      </TabsContent>

      <TabsContent value="restapi" className="mt-6">
        <RestApiTab formId={formId} tenantId={tenantId} />
      </TabsContent>

      <TabsContent value="wordpress" className="mt-6">
        <WordpressPluginTab />
      </TabsContent>
    </Tabs>
  );
}
