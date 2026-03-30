import { useState, useEffect, useCallback } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { PhoneField } from "@/components/ui/PhoneField"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/Select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Loader2, Search, Building, Globe, CreditCard, User, ChevronDown, ChevronUp } from "lucide-react"
import { StatusBadge } from "@/components/ui/StatusBadge"
import { Skeleton, UserCardSkeleton } from "@/components/ui/Skeleton"
import UserService from "@/services/user-service"
import TenantService from "@/services/tenant-service"
import { useDebounce } from "@/hooks/useDebounce"
import { cn } from "@/lib/utils"
import { useToast } from '@/contexts/ToastContext'
import { Textarea, Tooltip } from "@/components"
import { validateTenantKey, validatePhone } from "@/utils/validations"
import type { TenantResponse } from "@/types/tenant-types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs"
import { PreferencesTab } from "@/pages/Settings/Preferences/PreferencesTab"
import { useSearchParams } from 'react-router-dom';
import { LanguageSelect } from "@/components/common/LanguageSelect";
import { CurrencySelect } from "@/components/common/CurrencySelect";
import { TimezoneSelect } from "@/components/common/TimezoneSelect";


// Helper function to extract changed values based on dirty fields
const getChangedValues = (data: any, dirtyFields: any): any => {
  const changedValues: any = {};
  for (const key in dirtyFields) {
    if (Object.prototype.hasOwnProperty.call(dirtyFields, key)) {
      // dirtyFields[key] can be true for primitive or an object for nested form values
      if (typeof dirtyFields[key] === 'object' && dirtyFields[key] !== null && !Array.isArray(dirtyFields[key])) {
        const nestedChanges = getChangedValues(data[key], dirtyFields[key]);
        if (Object.keys(nestedChanges).length > 0) {
          changedValues[key] = nestedChanges;
        }
      } else if (dirtyFields[key] === true) {
        changedValues[key] = data[key];
      }
    }
  }
  return changedValues;
};

interface Props {
  onTenantCreated?: () => void  // Callback when tenant is created/updated
  onRefreshList?: () => void    // Callback to refresh the tenant listing API
  onCancel?: () => void         // Callback when user cancels the form
  editTenant?: any              // Tenant data for edit mode
  tenantId?: string | null      // Tenant ID for edit mode
  isEditMode?: boolean          // Flag to indicate edit mode
}

interface DropdownOption {
  code: string
  label: string
  symbol?: string
}

// Define the tenant schema function with translations
const tenantSchema = (t: any, isEditMode: boolean) => z.object({
  tenantKey: z.string().min(1, t('validation.tenantKeyRequired')).superRefine((val, ctx) => {
    if (isEditMode) return; // Skip validation in edit mode as it's disabled
    const error = validateTenantKey(val);
    if (error) ctx.addIssue({ code: 'custom', message: error });
  }),
  name: z.string().min(1, t('validation.nameRequired')),
  description: z.string().optional(),
  industryTemplateId: z.coerce.number().optional(),
  languageDefault: z.string().optional(),
  timezone: z.string().optional(),
  currencyCode: z.string().optional(),
  currencySymbol: z.string().optional(),
  currencyDecimalPlaces: z.coerce.number().optional(),
  dateFormat: z.string().optional(),
  timeFormat: z.string().optional(),
  numberFormat: z.string().optional(),
  subscriptionTier: z.string().min(1, t('validation.subscriptionTierRequired')),
  maxUsers: z.number().optional(),
  maxLeads: z.number().optional(),
  adminUser: z.object({
    username: z.string().min(1, t('validation.usernameRequired')),
    email: z.string().min(1, t('validation.emailRequired')).email(t('validation.emailInvalid')),
    firstName: z.string().min(1, t('validation.firstNameRequired')),
    lastName: z.string().min(1, t('validation.lastNameRequired')),
    phone: z.string().optional().superRefine((val, ctx) => {
      if (val && val.trim()) {
        const { error } = validatePhone(val);
        if (error) ctx.addIssue({ code: 'custom', message: error });
      }
    }),
  })
});

type TenantFormFields = z.infer<ReturnType<typeof tenantSchema>>;

export default function TenantCreationForm({ onTenantCreated, onRefreshList, onCancel, editTenant, tenantId, isEditMode }: Props) {
  const { t } = useTranslation('forms')
  const { success, error: toastError } = useToast()
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentTenantId, setCurrentTenantId] = useState<string | null>(tenantId || null);

  const isEffectivelyEditMode = !!currentTenantId;

  // Always start with 'details' tab for new tenant creation
  // For edit mode, use URL param or default to 'details'
  const initialTab = isEffectivelyEditMode ? (searchParams.get('tab') || 'details') : 'details';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync active tab to URL whenever it changes
  useEffect(() => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.set('tab', activeTab);
      return newParams;
    });
  }, [activeTab, setSearchParams]);


  // Create the schema with the current translation function and edit mode
  const currentSchema = tenantSchema(t, isEffectivelyEditMode);

  const form = useForm({
    resolver: zodResolver(currentSchema),
    mode: 'onChange',
    defaultValues: {
      tenantKey: "",
      name: "",
      description: "",
      industryTemplateId: 0,
      languageDefault: "",
      timezone: "",
      currencyCode: "",
      currencySymbol: "",
      currencyDecimalPlaces: 2,
      dateFormat: "",
      timeFormat: "",
      numberFormat: "",
      subscriptionTier: "",
      maxUsers: undefined,
      maxLeads: undefined,
      adminUser: {
        username: "",
        email: "",
        firstName: "",
        lastName: "",
        phone: ""
      }
    }
  });

  const {
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, dirtyFields, isValid },
  } = form;


  const [formLoading, setFormLoading] = useState(false)

  // Collapsible sections state
  const [expandedSections, setExpandedSections] = useState({
    tenantInfo: true,
    regionalSettings: false,
    subscriptionDetails: false,
    adminUser: false
  })

  // Regional settings data
  const [subscriptionPlans, setSubscriptionPlans] = useState<string[]>([])
  const [loadingSubscriptionPlans, setLoadingSubscriptionPlans] = useState(false)
  const [templates, setTemplates] = useState<{ id: number; name: string }[]>([])
  const [loadingTemplates, setLoadingTemplates] = useState(false)
  const [fetchedTenant, setFetchedTenant] = useState<TenantResponse | null>(null); // State to hold fetched tenant data (if needed on refresh)

  const [isLoading, setIsLoading] = useState(false) // Changed to be based on data loading state

  // Helper function to reset form with tenant data
  const resetFormWithTenantData = useCallback((tenant: any) => {
    reset({
      tenantKey: tenant.tenantKey || "",
      name: tenant.organizationName || "",
      description: tenant.description || "",
      industryTemplateId: tenant.industryTemplateId || 0,
      languageDefault: tenant.primaryLanguage || "",
      timezone: tenant.timezone || "",
      currencyCode: tenant.currency || "",
      currencySymbol: tenant.currencySymbol || "",
      currencyDecimalPlaces: tenant.currencyDecimalPlaces || 2,
      dateFormat: tenant.dateFormat || "",
      timeFormat: tenant.timeFormat || "",
      numberFormat: tenant.numberFormat || "",
      subscriptionTier: tenant.subscriptionPlan || "",
      maxUsers: tenant.maxUsers ?? undefined,
      maxLeads: tenant.maxLeads ?? undefined,
      adminUser: {
        username: tenant.adminName || "",
        email: tenant.adminEmail || "",
        firstName: tenant.adminFirstName || "",
        lastName: tenant.adminLastName || "",
        phone: tenant.phoneNumber || ""
      }
    });

    if (tenant.subscriptionPlan) {
      setSubscriptionPlans([tenant.subscriptionPlan])
    }
  }, [reset]);

  // Load tenant data by ID if in edit mode but editTenant is not provided (e.g., after page refresh)
  useEffect(() => {
    const loadTenantData = async () => {
      if (!isEditMode || !tenantId || editTenant) return; // Only fetch if in edit mode with an ID but no tenant data

      try {
        setIsLoading(true);
        const tenantData = await TenantService.getTenantById(Number(tenantId));
        setFetchedTenant(tenantData);
        resetFormWithTenantData(tenantData);
      } catch (error) {
        toastError('Error', 'Failed to load tenant data');
      } finally {
        setIsLoading(false);
      }
    };

    loadTenantData();
  }, [isEditMode, tenantId, editTenant, resetFormWithTenantData, toastError]);

  const displayTenant = editTenant || fetchedTenant;

  // Pre-populate dropdowns in edit mode by injecting saved values
  useEffect(() => {
    if (isEditMode && editTenant) {
      resetFormWithTenantData(editTenant);
    }
  }, [isEditMode, editTenant, resetFormWithTenantData])


  // Fetch subscription plans: only when section is expanded, and avoid prepopulation API calls
  useEffect(() => {
    if (!expandedSections.subscriptionDetails) return;

    const fetchSubscriptionPlans = async () => {
      try {
        setLoadingSubscriptionPlans(true);
        const plans = await TenantService.getSubscriptionPlans();
        setSubscriptionPlans(plans);
      } catch (err) {
        toastError("Error", t('error.failedToLoadSubscriptionPlans'));
      } finally {
        setLoadingSubscriptionPlans(false);
      }
    };

    fetchSubscriptionPlans();
  }, [expandedSections.subscriptionDetails, toastError, t]);

  // Fetch templates
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoadingTemplates(true)
        const data = await TenantService.getTemplatesForDropdown(editTenant?.id)
        setTemplates(data)
      } catch (err) {
      } finally {
        setLoadingTemplates(false)
      }
    }

    fetchTemplates()
  }, [editTenant?.id, toastError])

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  const onSubmit = useCallback(async (data: TenantFormFields) => {
    setFormLoading(true);
    try {
      if (isEffectivelyEditMode && displayTenant) {
        const changedData = getChangedValues(data, dirtyFields);

        if (Object.keys(changedData).length === 0) {
          success(t('common.noChanges'), t('success.noChangesDetected'));
          if (onCancel) onCancel();
          return;
        }

        if (changedData.industryTemplateId === 0) {
          delete changedData.industryTemplateId;
        }

        await TenantService.updateTenant(displayTenant.id, changedData);
        success(t('common.success'), t('success.tenantUpdated'));
        if (onTenantCreated) onTenantCreated();
        if (onCancel) onCancel();

      } else {
        const payload: any = { ...data };
        if (payload.industryTemplateId === 0) {
          delete payload.industryTemplateId;
        }
        const newTenant = await TenantService.createTenant(payload);
        success(t('common.success'), t('success.tenantCreated'));

        // Refresh the tenant listing API so new data is visible when user goes back to list
        if (onRefreshList) onRefreshList();

        // Set the new tenant ID to enable the preferences tab
        setCurrentTenantId(String(newTenant.id));
        // Navigate to preferences tab after successful creation
        setActiveTab('preferences');
        setSearchParams({ tab: 'preferences' });
      }

    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || `An error occurred while ${isEffectivelyEditMode ? 'updating' : 'creating'} the tenant`;
      toastError(isEffectivelyEditMode ? t('error.failedToUpdateTenant') : t('error.failedToCreateTenant'), errorMessage);
    } finally {
      setFormLoading(false);
    }
  }, [isEffectivelyEditMode, displayTenant, onCancel, onTenantCreated, onRefreshList, success, toastError, t, dirtyFields, setActiveTab, setCurrentTenantId, setSearchParams]);


  // Load tenant data for edit mode
  useEffect(() => {
    const loadTenantData = async () => {
      if (!isEditMode) return

      try {
        setIsLoading(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000))
      } catch (error) {
      } finally {
        setIsLoading(false)
      }
    }

    loadTenantData()
  }, [isEditMode])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-40" />
          </div>
        </div>
        <UserCardSkeleton className="w-full" />
        <UserCardSkeleton className="w-full" />
      </div>
    )
  }
  return (
    <div className="w-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="details">
            {isEffectivelyEditMode ? t('label.editTenant', 'Edit Subscriber') : t('label.createTenant', 'Create Subscriber')}
          </TabsTrigger>
          <TabsTrigger value="preferences" disabled={!isEffectivelyEditMode}>Preferences</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Card className="shadow-md dark:shadow-md-dark hover:shadow-md dark:hover:shadow-md-dark transition-all duration-300">
              <CardHeader className="pb-3 border-b">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-bold">
                      {t('label.tenantDetails', 'Subscriber Details')}
                    </CardTitle>
                    {isEffectivelyEditMode && displayTenant && (
                      <div className="flex gap-2">
                        <StatusBadge status={displayTenant.status} type="status" />
                        <Tooltip content={t('label.provisioningStatus')} side="top" className="px-2 py-1 text-xs text-center">
                          <StatusBadge status={displayTenant.provisioningStatus} type="provisioning" />
                        </Tooltip>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t('tenant.formDescription', 'View and manage subscriber organization details.')}
                  </p>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">

                {/* Tenant Information Section */}
                <div className="border border-gray-100 dark:border-gray-800 rounded-lg ">
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleSection('tenantInfo')}
                  >
                    <div className="flex items-center gap-2 ">
                      <Building className="h-5 w-5 text-primary" />
                      <h3 className="font-medium">{t('label.tenantBasicInfo', 'Subscriber Information')}</h3>
                    </div>
                    {expandedSections.tenantInfo ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                  {expandedSections.tenantInfo && (
                    <div className="p-4 border-t bg-muted/20">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.tenantKey')}<span className="ml-1 text-red-500">*</span></label>
                          <Controller
                            name="tenantKey"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                placeholder={t('placeholder.tenantKey')}
                                className={cn(errors.tenantKey && "border-red-500")}
                                disabled={isEffectivelyEditMode}
                                readOnly={isEffectivelyEditMode}
                              />
                            )}
                          />
                          {errors.tenantKey && (
                            <p className="text-red-500 text-xs mt-1">{errors.tenantKey.message}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.name')}<span className="ml-1 text-red-500">*</span></label>
                          <Controller
                            name="name"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                placeholder={t('placeholder.tenantName')}
                                className={cn(errors.name && "border-red-500")}
                                disabled={false}
                              />
                            )}
                          />
                          {errors.name && (
                            <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                          )}
                        </div>
                        {/* <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.template')}</label>
                          <Controller
                            name="industryTemplateId"
                            control={control}
                            render={({ field }) => (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => field.onChange(Number(value))}
                              >
                                <SelectTrigger disabled={loadingTemplates}>
                                  <SelectValue placeholder={t('placeholder.selectIndustryTemplate')} />
                                </SelectTrigger>
                                <SelectContent>
                                  {loadingTemplates ? (
                                    <div className="p-4 text-center">
                                      <Skeleton className="w-full h-4" />
                                    </div>
                                  ) : (
                                    templates.map((template) => (
                                      <SelectItem key={template.id} value={template.id.toString()}>
                                        {template.name}
                                      </SelectItem>
                                    ))
                                  )}
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div> */}
                        <div className="md:col-span-2">
                          <label className="text-sm font-medium mb-1 block">{t('label.description')}</label>
                          <Controller
                            name="description"
                            control={control}
                            render={({ field }) => (
                              <Textarea
                                {...field}
                                placeholder={t('placeholder.tenantDescription')}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Regional Settings Section */}
                <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleSection('regionalSettings')}
                  >
                    <div className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-primary" />
                      <h3 className="font-medium">{t('label.regionalSettings')}</h3>
                    </div>
                    {expandedSections.regionalSettings ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                  {expandedSections.regionalSettings && (
                    <div className="p-4 border-t bg-muted/20">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Language */}
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.language')}</label>
                          <Controller
                            name="languageDefault"
                            control={control}
                            render={({ field }) => (
                              <LanguageSelect
                                value={field.value || ""}
                                onChange={field.onChange}
                              />
                            )}
                          />
                        </div>

                        {/* Timezone */}
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.timezone')}</label>
                          <Controller
                            name="timezone"
                            control={control}
                            render={({ field }) => (
                              <TimezoneSelect
                                value={field.value || ""}
                                onChange={field.onChange}
                              />
                            )}
                          />
                        </div>

                        {/* Currency */}
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.currency')}</label>
                          <Controller
                            name="currencyCode"
                            control={control}
                            render={({ field }) => (
                              <CurrencySelect
                                value={field.value || ""}
                                onChange={field.onChange}
                                onSelect={(curr) => {
                                  if (curr.symbol) {
                                    setValue("currencySymbol", curr.symbol);
                                  }
                                }}
                              />
                            )}
                          />
                        </div>

                        {/* Date Format */}
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.dateFormat')}</label>
                          <Controller
                            name="dateFormat"
                            control={control}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('placeholder.selectDateFormat')} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                                  <SelectItem value="DD-MM-YYYY">DD-MM-YYYY</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div>

                        {/* Time Format */}
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.timeFormat')}</label>
                          <Controller
                            name="timeFormat"
                            control={control}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger>
                                  <SelectValue placeholder={t('placeholder.selectTimeFormat')} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="12h">12 Hour (AM/PM)</SelectItem>
                                  <SelectItem value="24h">24 Hour</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Subscription Details Section */}
                <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleSection('subscriptionDetails')}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-primary" />
                      <h3 className="font-medium">{t('label.subscriptionDetails')}</h3>
                    </div>
                    {expandedSections.subscriptionDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                  {expandedSections.subscriptionDetails && (
                    <div className="p-4 border-t bg-muted/20">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.subscriptionTier')}<span className="ml-1 text-red-500">*</span></label>
                          <Controller
                            name="subscriptionTier"
                            control={control}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger className={cn(errors.subscriptionTier && "border-red-500")}>
                                  <SelectValue placeholder={t('placeholder.selectTier')} />
                                </SelectTrigger>
                                <SelectContent>
                                  {loadingSubscriptionPlans && (
                                    <div className="p-4 text-center">
                                      <Skeleton className="w-full h-4" />
                                    </div>
                                  )}
                                  {!loadingSubscriptionPlans && subscriptionPlans.map((plan) => (
                                    <SelectItem key={plan} value={plan}>
                                      {plan.charAt(0) + plan.slice(1).toLowerCase()}
                                    </SelectItem>
                                  ))}
                                  {!loadingSubscriptionPlans && field.value && !subscriptionPlans.includes(field.value) && (
                                    <SelectItem value={field.value}>
                                      {field.value}
                                    </SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                            )}
                          />
                          {errors.subscriptionTier && (
                            <p className="text-red-500 text-xs mt-1">{errors.subscriptionTier.message}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.maxUsers')}</label>
                          <Controller
                            name="maxUsers"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="number"
                                placeholder={t('placeholder.maximumUsers')}
                                value={field.value === 0 ? "" : field.value ?? ""}
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value, 10) : 0)}
                                onWheel={(e) => e.currentTarget.blur()}
                              />
                            )}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.maxLeads')}</label>
                          <Controller
                            name="maxLeads"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="number"
                                placeholder={t('placeholder.maximumLeads')}
                                value={field.value === 0 ? "" : field.value ?? ""}
                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value, 10) : 0)}
                                onWheel={(e) => e.currentTarget.blur()}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Admin User Information Section */}
                <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleSection('adminUser')}
                  >
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5 text-primary" />
                      <h3 className="font-medium">{t('label.adminUserInfo')}</h3>
                    </div>
                    {expandedSections.adminUser ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                  {expandedSections.adminUser && (
                    <div className="p-4 border-t bg-muted/20">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.username')}<span className="ml-1 text-red-500">*</span></label>
                          <Controller
                            name="adminUser.username"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                placeholder={t('placeholder.username')}
                                className={cn(errors.adminUser?.username && "border-red-500")}
                              />
                            )}
                          />
                          {errors.adminUser?.username && (
                            <p className="text-red-500 text-xs mt-1">{errors.adminUser.username.message}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.email')}<span className="ml-1 text-red-500">*</span></label>
                          <Controller
                            name="adminUser.email"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="email"
                                placeholder={t('placeholder.email')}
                                className={cn(errors.adminUser?.email && "border-red-500")}
                              />
                            )}
                          />
                          {errors.adminUser?.email && (
                            <p className="text-red-500 text-xs mt-1">{errors.adminUser.email.message}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.firstName')}<span className="ml-1 text-red-500">*</span></label>
                          <Controller
                            name="adminUser.firstName"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                placeholder={t('placeholder.firstName')}
                                className={cn(errors.adminUser?.firstName && "border-red-500")}
                              />
                            )}
                          />
                          {errors.adminUser?.firstName && (
                            <p className="text-red-500 text-xs mt-1">{errors.adminUser.firstName.message}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.lastName')}<span className="ml-1 text-red-500">*</span></label>
                          <Controller
                            name="adminUser.lastName"
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                placeholder={t('placeholder.lastName')}
                                className={cn(errors.adminUser?.lastName && "border-red-500")}
                              />
                            )}
                          />
                          {errors.adminUser?.lastName && (
                            <p className="text-red-500 text-xs mt-1">{errors.adminUser.lastName.message}</p>
                          )}
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">{t('label.phone')}</label>
                          <Controller
                            name="adminUser.phone"
                            control={control}
                            render={({ field }) => (
                              <PhoneField
                                value={field.value}
                                onChange={field.onChange}
                                placeholder={t('placeholder.phone')}
                                error={errors.adminUser?.phone?.message as string}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={formLoading}
                    className="min-w-[80px] shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    {t('label.cancel')}
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={formLoading || !isValid}
                  >
                    {formLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {isEffectivelyEditMode ? t('label.updateTenant') : t('label.createTenant')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </TabsContent>
        <TabsContent value="preferences">
          <PreferencesTab tenantId={currentTenantId} onSaveSuccess={onTenantCreated} redirectPath="/tenants" />
        </TabsContent>
      </Tabs>
    </div>
  )
}