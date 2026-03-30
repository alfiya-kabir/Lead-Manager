import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Button, Skeleton } from '@/components/ui';
import { FormBuilderService } from '@/services/form-builder-service';
import type { RestApiConfig } from '@/types/form-builder';
import InlineErrorMessage from '@/components/common/InlineErrorMessage';
import InfoContainer from '@/components/common/BlueInfoContainer';
import { ViewTable, type ViewTableColumn } from '@/components/common/ViewTable';
import { getApiBaseUrl } from '@/lib/config';
import CopyButton from '@/components/common/CopyButton';

interface RestApiTabProps {
  formId: number | undefined;
  tenantId: string;
}

export const RestApiTab: React.FC<RestApiTabProps> = ({ formId, tenantId }) => {
  const { t } = useTranslation('modules');
  const [restApiConfig, setRestApiConfig] = useState<RestApiConfig | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRestApiConfig = async () => {
    try {
      setLoading(true);
      const data = await FormBuilderService.getRestApiConfig(formId);
      setRestApiConfig(data);
    } catch (err) {
      setError(t('formBuilder.deployment.restApi.description'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (formId) {
      fetchRestApiConfig();
    }
  }, [formId]);

  const baseUrl = getApiBaseUrl();
  const fullUrl = restApiConfig ? `${baseUrl}${restApiConfig.url}` : '';

  const generateSamplePayload = () => {
    if (!restApiConfig) return {};

    return restApiConfig?.payload.reduce(
      (acc, item) => {
        acc[item.key] = item.value;
        return acc;
      },
      {} as Record<string, string>
    );
  };

  const samplePayload = generateSamplePayload();
  const payloadString = JSON.stringify(samplePayload, null, 2);

  const columns: ViewTableColumn<any>[] = [
    { key: 'key', label: t('formBuilder.formName'), width: 'w-1/3' },
    {
      key: 'value',
      label: t('formBuilder.deployment.restApi.expectedPayload'),
      render: (item: any) =>
        item.value.map((val: any) => val.label)?.join(', '),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (error || !restApiConfig) {
    return (
      <InlineErrorMessage
        message={error || t('formBuilder.deployment.restApi.description')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <InfoContainer>
        <h4 className="mb-2 font-semibold text-blue-800 dark:text-blue-200">
          🔌 {t('formBuilder.deployment.restApi.title')}
        </h4>
        <p>
          {t('formBuilder.deployment.restApi.description')}
        </p>
      </InfoContainer>

      <div>
        <h3 className="mb-3 text-sm font-medium text-foreground">
          {t('formBuilder.deployment.restApi.endpoint')}
        </h3>
        <div className="flex items-center justify-between rounded-md bg-muted p-4">
          <div className="mr-4 flex min-w-0 flex-1 items-center">
            <span className="mr-3 inline-block shrink-0 rounded bg-green-600 px-3 py-1 text-xs font-bold uppercase text-white">
              {t('formBuilder.deployment.restApi.postMethod')}
            </span>
            <code className="truncate break-all font-mono text-sm text-foreground">
              {fullUrl}
            </code>
          </div>
          <CopyButton
            textToCopy={fullUrl}
            label={t('formBuilder.deployment.restApi.copyUrl')}
            successLabel={t('formBuilder.deployment.restApi.copied')}
            variant="outline"
            className="h-8 shrink-0 text-xs"
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="mb-1 flex items-center justify-between">
          <div className="text-sm font-medium text-foreground">
            {t('formBuilder.deployment.restApi.samplePayload')}
          </div>

          <CopyButton
            textToCopy={payloadString}
            label={t('formBuilder.deployment.restApi.copyJsonPayload')}
            successLabel={t('formBuilder.deployment.restApi.copied')}
            variant="secondary"
            className="bg-gray-800 text-white hover:bg-gray-900"
          />
        </div>

        <div className="space-y-2">
          <div className="overflow-x-auto rounded-lg border border-input bg-gray-900 p-4 font-mono text-sm text-gray-300">
            <pre className="whitespace-pre-wrap">{payloadString}</pre>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            👉 {t('formBuilder.deployment.restApi.sendJsonNote')}
          </p>
        </div>
      </div>
      <InfoContainer>
        <h4 className="mb-2 font-semibold text-blue-800 dark:text-blue-200">
          ⚠️ {t('formBuilder.deployment.restApi.importantNotes')}
        </h4>
        <ul className="mt-4 list-disc space-y-6 pl-5">
          <li>
            <p className="mb-4 text-sm font-medium text-blue-700 dark:text-blue-300">
              {t('formBuilder.deployment.restApi.selectionFieldsNote')}
            </p>
            <ViewTable
              data={restApiConfig?.dropdownValues}
              columns={columns}
              // emptyStateMessage="No dropdown values"
              emptyStateDescription={t('formBuilder.deployment.restApi.noSelectionFields')}
            />
          </li>

          <li>
            <p className="mb-4 text-sm font-medium text-blue-700 dark:text-blue-300">
              {t('formBuilder.deployment.restApi.requiredFields')}, {t('formBuilder.deployment.restApi.hiddenFields')}, {t('formBuilder.deployment.restApi.readOnlyFields')}
            </p>
            <ViewTable
              data={[
                {
                  label: t('formBuilder.deployment.restApi.requiredFields'),
                  values: restApiConfig?.requiredFields,
                },
                {
                  label: t('formBuilder.deployment.restApi.hiddenFields'),
                  values: restApiConfig?.hidden,
                },
                {
                  label: t('formBuilder.deployment.restApi.readOnlyNonEditable'),
                  values: restApiConfig?.readOnly,
                },
              ]}
              columns={[
                { key: 'label', label: t('formBuilder.deployment.restApi.fieldCategory'), width: 'w-1/3' },
                {
                  key: 'values',
                  label: t('formBuilder.deployment.restApi.fieldNames'),
                  render: (item: any) => item.values?.join(', '),
                },
              ]}
            />
          </li>
        </ul>
      </InfoContainer>
    </div>
  );
};
