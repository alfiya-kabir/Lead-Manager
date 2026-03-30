import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { User, Shield, Globe, ChevronUp, ChevronDown, Save, Search, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Label } from '@/components/ui/Label';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Skeleton, UserCardSkeleton } from '@/components/ui/Skeleton';
import { ErrorCard } from '@/components/common/ErrorCard';
import UserService from '@/services/user-service';
import type { UserProfile } from '@/types/user-types';
import { useToast } from '@/contexts/ToastContext';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';
import { formatLabel } from '@/utils/stringUtils';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/auth-store';

interface DropdownOption {
  code: string;
  label: string;
}

interface ValidationErrors {
  firstName?: string;
  lastName?: string;
  username?: string;
}

export const ProfileTab: React.FC = () => {
  const [initialProfile, setInitialProfile] = useState<UserProfile | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const { success, error: toastError } = useToast();
  const { t } = useTranslation('forms')

  // Search and dropdown state
  const [languageSearch, setLanguageSearch] = useState('');
  const [currencySearch, setCurrencySearch] = useState('');
  const [timezoneSearch, setTimezoneSearch] = useState('');
  const [languageOptions, setLanguageOptions] = useState<DropdownOption[]>([]);
  const [currencyOptions, setCurrencyOptions] = useState<DropdownOption[]>([]);
  const [timezoneOptions, setTimezoneOptions] = useState<DropdownOption[]>([]);
  const [userTypes, setUserTypes] = useState<DropdownOption[]>([]);
  const [roles, setRoles] = useState<DropdownOption[]>([]);
  const [loadingLanguage, setLoadingLanguage] = useState(false);
  const [loadingCurrency, setLoadingCurrency] = useState(false);
  const [loadingTimezone, setLoadingTimezone] = useState(false);
  const [loadingUserTypes, setLoadingUserTypes] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);

  const debouncedLangSearch = useDebounce(languageSearch, 500);
  const debouncedCurrencySearch = useDebounce(currencySearch, 500);
  const debouncedTimezoneSearch = useDebounce(timezoneSearch, 500);

  const [expandedSections, setExpandedSections] = useState({
    personalInfo: true,
    accessPermissions: true,
    regionalSettings: true,
  });

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await UserService.getUserProfile();
      setProfile(userProfile);
      setInitialProfile(userProfile);
      
      // Update auth store to reflect profile changes (like username)
      const { user, setUser } = useAuthStore.getState();
      if (user && user.id === userProfile.id) {
        setUser({
          ...user,
          username: userProfile.username
        });
      }
      // Set initial dropdown options so the value is displayed
      if (userProfile.language) setLanguageOptions([{ code: userProfile.language, label: userProfile.language }]);
      if (userProfile.currency) setCurrencyOptions([{ code: userProfile.currency, label: userProfile.currency }]);
      if (userProfile.timezone) setTimezoneOptions([{ code: userProfile.timezone, label: userProfile.timezone }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('error.failedToFetchProfile'));
    } finally {
      setLoading(false);
    }
  };

  const fetchUserTypes = async () => {
    setLoadingUserTypes(true);
    try {
      const types = await UserService.getUserTypes();
      setUserTypes(types);
    } catch (err) {
      console.error('Failed to fetch user types', err);
    } finally {
      setLoadingUserTypes(false);
    }
  };

  const fetchRoles = async (type: string) => {
    if (!type) {
      setRoles([]);
      return;
    }
    setLoadingRoles(true);
    try {
      const rolesData = await UserService.getRoles(type);
      setRoles(rolesData);
    } catch (err) {
      console.error('Failed to fetch roles', err);
      setRoles([]);
    } finally {
      setLoadingRoles(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchUserTypes();
  }, []);

  useEffect(() => {
    if (profile?.userType) {
      fetchRoles(profile.userType);
    }
  }, [profile?.userType]);

  // Effects for searching dropdowns
  useEffect(() => {
    if (!debouncedLangSearch) return;
    const fetchLanguages = async () => {
      setLoadingLanguage(true);
      try {
        const data = await UserService.searchLanguages(debouncedLangSearch);
        setLanguageOptions(data);
      } catch (err) {
      } finally {
        setLoadingLanguage(false);
      }
    };
    fetchLanguages();
  }, [debouncedLangSearch]);

  useEffect(() => {
    if (!debouncedCurrencySearch) return;
    const fetchCurrencies = async () => {
      setLoadingCurrency(true);
      try {
        const data = await UserService.searchCurrencies(debouncedCurrencySearch);
        setCurrencyOptions(data.map(c => ({ code: c.code, label: `${c.label} (${c.code})` })));
      } catch (err) {
      } finally {
        setLoadingCurrency(false);
      }
    };
    fetchCurrencies();
  }, [debouncedCurrencySearch]);

  useEffect(() => {
    if (!debouncedTimezoneSearch) return;
    const fetchTimezones = async () => {
      setLoadingTimezone(true);
      try {
        const data = await UserService.searchTimezones(debouncedTimezoneSearch);
        setTimezoneOptions(data);
      } catch (err) {
      } finally {
        setLoadingTimezone(false);
      }
    };
    fetchTimezones();
  }, [debouncedTimezoneSearch]);

  const handleProfileChange = (field: keyof UserProfile, value: string | number) => {
    setProfile(prev => {
      if (!prev) return null;
      // If userType changes, we'll need to fetch new roles, but the useEffect handles that
      return { ...prev, [field]: value };
    });
    if (errors[field as keyof ValidationErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const hasChanges = useMemo(() => {
    if (!initialProfile || !profile) return false;
    return JSON.stringify(initialProfile) !== JSON.stringify(profile);
  }, [initialProfile, profile]);

  const validateProfile = useCallback(() => {
    if (!profile) return false;
    const newErrors: ValidationErrors = {};
    if (!profile.firstName.trim()) newErrors.firstName = t('validation.firstNameRequired');
    if (!profile.lastName.trim()) newErrors.lastName = t('validation.lastNameRequired');
    if (!profile.username.trim()) newErrors.username = t('validation.usernameRequired');

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [profile]);

  const handleSaveChanges = async () => {
    if (!profile || !initialProfile || !hasChanges || !validateProfile()) return;

    setSaving(true);
    const payload: { id: number;[key: string]: any } = { id: profile.id };

    (Object.keys(profile) as Array<keyof UserProfile>).forEach(key => {
      if (profile[key] !== initialProfile[key]) {
        if (key === 'roleNames') {
          // Find the roleId for the selected role name
          const selectedRole = roles.find(r => r.label === profile.roleNames);
          if (selectedRole) {
            payload['roleId'] = parseInt(selectedRole.code);
          }
        } else {
          payload[key] = profile[key];
        }
      }
    });

    try {
      await UserService.editUser(payload);
      success(t('success.profileUpdated'));
      // Re-fetch profile from API to ensure data consistency
      await fetchProfile();
    } catch (err) {
      toastError(err instanceof Error ? err.message : t('error.profileNotUpdated'));
      handleCancelChanges(); // Revert changes on API failure
    } finally {
      setSaving(false);
    }
  };

  const handleCancelChanges = () => {
    if (initialProfile) {
      setProfile(initialProfile);
      setErrors({}); // Clear validation errors
      // Reset search terms and options to reflect initial profile values
      setLanguageSearch(initialProfile.language || '');
      setCurrencySearch(initialProfile.currency || '');
      setTimezoneSearch(initialProfile.timezone || '');
      setLanguageOptions(initialProfile.language ? [{ code: initialProfile.language, label: initialProfile.language }] : []);
      setCurrencyOptions(initialProfile.currency ? [{ code: initialProfile.currency, label: initialProfile.currency }] : []);
      setTimezoneOptions(initialProfile.timezone ? [{ code: initialProfile.timezone, label: initialProfile.timezone }] : []);
    }
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {Array(2).fill(0).map((_, index) => (
          <UserCardSkeleton key={index} />
        ))}
      </div>)
  }

  if (error) {
    return (
      <ErrorCard
        title={t('error.profileConfigTitle')}
        message={error}
        buttonText={t('common.tryAgain')}
        onAction={fetchProfile}
        Icon={User}
      />
    );
  }

  if (!profile) {
    return null;
  }

  const isTenantUser = profile.userType?.toLowerCase().includes('tenant');

  return (
    <Card>
      {/* <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center space-x-2">
          <User className="w-5 h-5" />
          <span>{t('label.profileInfo')}</span>
        </CardTitle>
        {hasChanges && (
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleCancelChanges} disabled={saving}>
              {t('label.cancel')}
            </Button>
            <Button onClick={handleSaveChanges} disabled={saving}>
              {saving ? <Skeleton className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              {saving ? t('confirm.saving') : t('confirm.saveChanges')}
            </Button>
          </div>
        )}
      </CardHeader> */}
      <CardContent className="space-y-4 pt-6">
        {/* Personal Information Section */}
        <div className="border rounded-lg">
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
            onClick={() => toggleSection('personalInfo')}
          >
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              <h3 className="font-medium">{t('label.personalInfo')}</h3>
            </div>
            {expandedSections.personalInfo ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
          {expandedSections.personalInfo && (
            <div className="p-4 border-t bg-muted/20 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">{t('label.firstName')}</Label>
                  <Input
                    id="firstName"
                    value={profile.firstName}
                    onChange={(e) => handleProfileChange('firstName', e.target.value)}
                    className={cn(errors.firstName && "border-destructive")}
                  />
                  {errors.firstName && <p className="text-destructive text-sm mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <Label htmlFor="lastName">{t('label.lastName')}</Label>
                  <Input
                    id="lastName"
                    value={profile.lastName}
                    onChange={(e) => handleProfileChange('lastName', e.target.value)}
                    className={cn(errors.lastName && "border-destructive")}
                  />
                  {errors.lastName && <p className="text-destructive text-sm mt-1">{errors.lastName}</p>}
                </div>
                <div>
                  <Label htmlFor="email">{t('label.email')}</Label>
                  <Input
                    id="email"
                    type="email"
                    disabled
                    value={profile.email}
                    onChange={(e) => handleProfileChange('email', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="username">{t('label.username')}</Label>
                  <Input
                    id="username"
                    value={profile.username}
                    onChange={(e) => handleProfileChange('username', e.target.value)}
                    className={cn(errors.username && "border-destructive")}
                  />
                  {errors.username && <p className="text-destructive text-sm mt-1">{errors.username}</p>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Access & Permissions Section */}
        <div className="border rounded-lg">
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
            onClick={() => toggleSection('accessPermissions')}
          >
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <h3 className="font-medium">{t('label.accessPermissions')}</h3>
            </div>
            {expandedSections.accessPermissions ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
          {expandedSections.accessPermissions && (
            <div className="p-4 border-t bg-muted/20 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="userType">{t('label.userType')}</Label>
                  <Select value={profile.userType} onValueChange={(value) => handleProfileChange('userType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('placeholder.selectType')} />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingUserTypes ? <div className="p-4 text-center"><Loader2 className="h-4 w-4 animate-spin mx-auto" /></div> :
                        userTypes.map((ut) => <SelectItem key={ut.code} value={ut.code}>{ut.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="userRole">{t('label.userRole')}</Label>
                  <Select value={profile.roleNames} onValueChange={(value) => handleProfileChange('roleNames', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('placeholder.selectRole')} />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingRoles ? <div className="p-4 text-center"><Loader2 className="h-4 w-4 animate-spin mx-auto" /></div> :
                        roles.map((role) => <SelectItem key={role.code} value={role.label}>{formatLabel(role.label)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {isTenantUser && (
                  <div>
                    <Label htmlFor="tenantKey">{t('label.tenantKey')}</Label>
                    <Input id="tenantKey" value={profile.tenantKey} readOnly className="bg-muted/60 cursor-not-allowed" />
                  </div>
                )}
                <div>
                  <Label htmlFor="status">{t('label.status')}</Label>
                  <Input id="status" value={profile.status} readOnly className="bg-muted/60 cursor-not-allowed" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Regional Settings Section */}
        <div className="border rounded-lg">
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50"
            onClick={() => toggleSection('regionalSettings')}
          >
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <h3 className="font-medium">{t('label.regionalSettings')}</h3>
            </div>
            {expandedSections.regionalSettings ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
          {expandedSections.regionalSettings && (
            <div className="p-4 border-t bg-muted/20 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="language">{t('label.language')}</Label>
                  <Select value={profile.language} onValueChange={(value) => handleProfileChange('language', value)} disabled>
                    <SelectTrigger className="bg-muted/60 cursor-not-allowed">
                      <SelectValue placeholder={t('placeholder.selectLanguage')} />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="p-2 sticky top-0 bg-background z-10 border-b">
                        <Input
                          placeholder={t('placeholder.searchLanguage')}
                          value={languageSearch}
                          onChange={(e) => setLanguageSearch(e.target.value)}
                          className="pl-8 h-9 text-sm"
                        />
                        <Search className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
                      </div>
                      {loadingLanguage ? <div className="p-4 text-center"><Skeleton className="w-full h-4" /></div> :
                        languageOptions.map((lang) => <SelectItem key={lang.code} value={lang.code}>{lang.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="currency">{t('label.currency')}</Label>
                  <Select value={profile.currency} onValueChange={(value) => handleProfileChange('currency', value)} disabled>
                    <SelectTrigger className="bg-muted/60 cursor-not-allowed">
                      <SelectValue placeholder={t('placeholder.selectCurrency')} />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="p-2 sticky top-0 bg-background z-10 border-b">
                        <Input
                          placeholder={t('placeholder.searchCurrency')}
                          value={currencySearch}
                          onChange={(e) => setCurrencySearch(e.target.value)}
                          className="pl-8 h-9 text-sm"
                        />
                        <Search className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
                      </div>
                      {loadingCurrency ? <div className="p-4 text-center"><Skeleton className="w-full h-4" /></div> :
                        currencyOptions.map((curr) => <SelectItem key={curr.code} value={curr.code}>{curr.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="timezone">{t('label.timezone')}</Label>
                  <Select value={profile.timezone} onValueChange={(value) => handleProfileChange('timezone', value)} disabled>
                    <SelectTrigger className="bg-muted/60 cursor-not-allowed">
                      <SelectValue placeholder={t('placeholder.selectTimezone')} />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="p-2 sticky top-0 bg-background z-10 border-b">
                        <Input
                          placeholder={t('placeholder.searchTimezone')}
                          value={timezoneSearch}
                          onChange={(e) => setTimezoneSearch(e.target.value)}
                          className="pl-8 h-9 text-sm"
                        />
                        <Search className="absolute left-4 top-4 h-4 w-4 text-muted-foreground" />
                      </div>
                      {loadingTimezone ? <div className="p-4 text-center"><Skeleton className="w-full h-4" /></div> :
                        timezoneOptions.map((tz) => <SelectItem key={tz.code} value={tz.code}>{tz.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons - matching UserCreationForm style */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancelChanges}
            disabled={saving || !hasChanges}
            className="min-w-[80px] shadow-sm hover:shadow-md transition-all duration-300"
          >
            {t('label.cancel')}
          </Button>
          <Button
            type="button"
            onClick={handleSaveChanges}
            disabled={saving || !hasChanges}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center"
          >
            {saving && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {saving
              ? t('confirm.saving')
              : t('label.updateUser')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
