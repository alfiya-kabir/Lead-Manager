import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Mail, Plus, Save, Trash2, Edit, Pencil } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import UserService from '@/services/user-service';
import { validateEmail } from '@/utils/validations';
import { useAuthStore } from '@/store';
import { cn } from '@/lib/utils';
import type {
  EmailConfig,
  EmailConfigPayload,
} from '@/types/email-config-types';
import { PasswordInput } from '@/components/common/PasswordInput';
import { ErrorCard } from '@/components/common/ErrorCard';
import { UserCardSkeleton } from '@/components';

interface FormErrors {
  fromEmailId?: string;
}

export const EmailTab: React.FC = () => {
  const { t } = useTranslation('forms');
  const { success, error: toastError } = useToast();
  const [viewMode, setViewMode] = useState<'display' | 'form'>('display');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingConfig, setExistingConfig] = useState<EmailConfig | null>(
    null
  );
  const [formData, setFormData] = useState({
    fromEmailId: '',
    fromEmailPassword: '',
  });
  const [initialFormData, setInitialFormData] = useState({
    fromEmailId: '',
    fromEmailPassword: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const { user } = useAuthStore();

  const fetchEmailConfig = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null); // Reset error on new fetch attempt
    try {
      const data = await UserService.getEmailConfig(user.id);
      if (data) {
        setExistingConfig(data);
        const currentFormData = {
          fromEmailId: data.fromEmailId || '',
          fromEmailPassword: data.fromEmailIdPassword || '',
        };
        setFormData(currentFormData);
        setInitialFormData(currentFormData); // Set initial form data
        setViewMode('display');
      } else {
        setExistingConfig(null);
        setFormData({ fromEmailId: '', fromEmailPassword: '' });
        setInitialFormData({ fromEmailId: '', fromEmailPassword: '' }); // Reset initial form data
        setViewMode('form'); // No config exists, go to add form
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('error.failedToFetchEmailConfig')
      ); // Set error state
      toastError(
        err instanceof Error ? err.message : t('error.failedToFetchEmailConfig')
      );
    } finally {
      setLoading(false);
    }
  }, [user, t, toastError]);

  useEffect(() => {
    fetchEmailConfig();
  }, [fetchEmailConfig]);

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};
    const fromEmailValidation = validateEmail(formData.fromEmailId);
    if (fromEmailValidation.error) {
      newErrors.fromEmailId = fromEmailValidation.error;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm() || !user) return;

    setSaving(true);
    const payload: Partial<EmailConfigPayload> = {
      fromEmailId: formData.fromEmailId,
      fromEmailPassword: formData.fromEmailPassword,
      userId: user.id,
    };

    if (user.tenantId) {
      payload.tenantId = user.tenantId;
    }

    try {
      await UserService.saveEmailConfig(payload as EmailConfigPayload);
      success(t('success.emailConfigSaved'));
      setInitialFormData(formData); // Update initial form data after successful save
      await fetchEmailConfig(); // Refetch and switch to display mode
    } catch (err) {
      toastError(
        err instanceof Error ? err.message : t('error.failedToSaveEmailConfig')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData); // Revert to initial form data
    if (existingConfig) {
      setViewMode('display');
    }
    setErrors({});
  };

  const handleEdit = () => {
    setViewMode('form');
  };

  const isSaveDisabled = useMemo(() => {
    const hasChanges =
      formData.fromEmailId !== initialFormData.fromEmailId ||
      formData.fromEmailPassword !== initialFormData.fromEmailPassword;

    return saving || !hasChanges || !formData.fromEmailId || !formData.fromEmailPassword;
  }, [saving, formData, initialFormData]);

  if (loading) {
    return   <UserCardSkeleton />    
  }

  if (error) {
    return (
      <ErrorCard
        title={t('error.emailConfigTitle')}
        message={error}
        buttonText={t('common.tryAgain')}
        onAction={fetchEmailConfig}
        Icon={Mail}
      />
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
        <CardTitle className="flex items-center space-x-2">
          <Mail className="h-5 w-5" />
          <span>{t('label.configuration')}</span>
        </CardTitle>
         <p className="text-sm text-muted-foreground mt-2">{t('label.emailFormInfo')}</p>
         </div>
        {viewMode === 'display' && existingConfig && existingConfig.fromEmailId ? (
          <Button variant="minimal" onClick={handleEdit}>
            <div className="flex items-center gap-1">
              <Pencil className="h-4 w-4 text-blue-500 transition-colors group-hover:text-purple-600" />
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-sm font-medium text-transparent transition-colors group-hover:from-blue-600 group-hover:to-purple-700">
                  {t('label.edit')}
              </span>
            </div>
          </Button>
        ) : (
          <div className="flex space-x-2">
            {existingConfig && (
              <Button variant="outline" onClick={handleCancel}>
                {t('label.cancel')}
              </Button>
            )}
            <Button onClick={handleSave} disabled={isSaveDisabled}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? t('confirm.saving') : t('confirm.saveChanges')}
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {viewMode === 'display' && existingConfig && existingConfig.fromEmailId ? (
          // Display mode - show only email
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t('label.email')}</Label>
              <p className="text-sm text-muted-foreground">
                {existingConfig.fromEmailId}
              </p>
            </div>
          </div>
        ) : (
          // Form mode - show email and password inputs
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="fromEmailId">{t('label.email')}</Label>
                <Input
                  id="fromEmailId"
                  type="email"
                  value={formData.fromEmailId}
                  onChange={(e) =>
                    handleInputChange('fromEmailId', e.target.value)
                  }
                  placeholder="primary@example.com"
                  className={cn(errors.fromEmailId && 'border-destructive')}
                />
                {errors.fromEmailId && (
                  <p className="mt-1 text-sm text-destructive">
                    {errors.fromEmailId}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="fromEmailPassword">{t('label.password')}</Label>
                <PasswordInput
                  id="fromEmailPassword"
                  value={formData.fromEmailPassword}
                  onChange={(e) =>
                    handleInputChange('fromEmailPassword', e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};