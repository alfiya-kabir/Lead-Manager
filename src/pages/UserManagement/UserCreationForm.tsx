import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Loader2, ChevronDown, ChevronUp, User, Shield, Globe } from "lucide-react";
import { Skeleton, UserCardSkeleton } from "@/components/ui/Skeleton";
import UserService from "@/services/user-service";
import { cn } from "@/lib/utils";
import { handleApiError } from "@/lib/api-client";
import { useToast } from "@/contexts/ToastContext";
import { formatLabel } from "@/utils/stringUtils";
import { PasswordInput } from "@/components/common/PasswordInput";
import { LanguageSelect } from "@/components/common/LanguageSelect";
import { CurrencySelect } from "@/components/common/CurrencySelect";
import { TimezoneSelect } from "@/components/common/TimezoneSelect";

interface Props {
  onUserCreated?: () => void;
  onCancel?: () => void;
  onResult?: (status: "success" | "error", message: string) => void;
  editUser?: any;
  userId?: string | null;
  isEditMode?: boolean;
}

interface DropdownOption {
  code: string;
  label: string;
}

const userSchema = (t: any, isEditMode: boolean) =>
  z.object({
    username: z
      .string()
      .min(1, t("validation.usernameRequired"))
      .min(3, t("validation.usernameLength"))
      .max(50, t("validation.usernameLength")),
    email: z
      .string()
      .min(1, t("validation.emailRequired"))
      .email(t("validation.emailInvalid")),
    password: isEditMode
      ? z.string().optional()
      : z
        .string()
        .min(1, t("validation.passwordRequired"))
        .min(8, t("validation.passwordMinLength")),
    firstName: z
      .string()
      .min(1, t("validation.firstNameRequired"))
      .max(50, t("validation.firstNameLength")),
    lastName: z
      .string()
      .min(1, t("validation.lastNameRequired"))
      .max(50, t("validation.lastNameLength")),
    userType: z.string().min(1, t("validation.typeRequired")),
    roleId: z.number().nullable(),
    tenantId: z.number().nullable(),
    tenantKey: z.string().optional(),
    language: z.string().min(1, t("validation.languageRequired")),
    timezone: z.string().min(1, t("validation.timezoneRequired")),
    currency: z.string().min(1, t("validation.currencyRequired")),
  })

export default function UserCreationForm({
  onUserCreated,
  onCancel,
  editUser,
  userId,
  isEditMode,
}: Props) {
  const { t } = useTranslation("forms");
  const { success, error } = useToast();

  const [userTypes, setUserTypes] = useState<DropdownOption[]>([]);
  const [roles, setRoles] = useState<DropdownOption[]>([]);
  const [tenants, setTenants] = useState<{ id: number; name: string }[]>([]);

  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [expandedSections, setExpandedSections] = useState({
    personalInfo: true,
    accessPermissions: false,
    regionalSettings: false,
  });

  const form = useForm<z.infer<ReturnType<typeof userSchema>>>({
    resolver: zodResolver(userSchema(t, !!isEditMode)),
    mode: 'onChange',
    defaultValues: {
      username: "",
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      userType: "",
      roleId: null,
      tenantId: null,
      tenantKey: "",
      language: "",
      timezone: "",
      currency: "",
    },
  });

  const {
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isValid },
  } = form;

  const userType = watch("userType");



  const isEditDataReady = useMemo(() => {
    if (!isEditMode) return true;

    // In edit mode, we need dropdowns loaded
    if (dropdownLoading) return false;

    // If we have editUser data, we're ready
    if (editUser) return true;

    // If we're fetching via userId, wait for formLoading to complete (on refresh scenario)
    if (userId) return !formLoading;

    return false;
  }, [isEditMode, editUser, dropdownLoading, userId]);

  // CRITICAL: Set userType first when editUser is loaded
  // This triggers the roles fetch, which is required for form population
  useEffect(() => {
    if (isEditMode && editUser && editUser.userType) {
      setValue("userType", editUser.userType);
    }
  }, [isEditMode, editUser, setValue]);


  // Helper function to reset form with user data
  const resetFormWithUserData = (user: any) => {
    let mappedRoleId = null;
    if (user.roleNames) {
      const matchingRole = roles.find(
        (role) => role.label === user.roleNames
      );
      mappedRoleId = matchingRole ? parseInt(matchingRole.code) : null;
    }

    const formData = {
      username: user.username || "",
      email: user.email || "",
      password: "",
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      userType: user.userType || "",
      roleId: mappedRoleId,
      tenantId: user.tenantId || null,
      tenantKey: user.tenantKey || "",
      language: user.language || "",
      timezone: user.timezone || "",
      currency: user.currency || "",
    };
    reset(formData);
  };
  // Load user data by ID if in edit mode but editUser is not provided (e.g., after page refresh)
  useEffect(() => {
    const loadUserData = async () => {
      if (!isEditMode || !userId || editUser) return; // Only fetch if in edit mode with an ID but no user data

      try {
        setFormLoading(true);
        const userData = await UserService.getUserById(Number(userId));

        let mappedRoleId = null;
        if (userData.roleNames) {
          const matchingRole = roles.find(
            (role) => role.label === userData.roleNames
          );
          mappedRoleId = matchingRole ? parseInt(matchingRole.code) : null;
        }
        resetFormWithUserData(userData)
      } catch (err) {
        error(t('user.error'), t('user.failedToLoadUser'));
      } finally {
        setFormLoading(false);
      }
    };

    loadUserData();
  }, [isEditMode, userId, editUser, roles, reset, t]);

  useEffect(() => {
    if (isEditMode && editUser && isEditDataReady && roles.length > 0) {
      let mappedRoleId = null;
      if (editUser.roleNames) {
        const matchingRole = roles.find(
          (role) => role.label === editUser.roleNames
        );
        mappedRoleId = matchingRole ? parseInt(matchingRole.code) : null;
      }
      resetFormWithUserData(editUser)
      // reset({
      //   username: editUser.username || "",
      //   email: editUser.email || "",
      //   password: "",
      //   firstName: editUser.firstName || "",
      //   lastName: editUser.lastName || "",
      //   userType: userTypeMapping[editUser.userType] || editUser.userType || "",
      //   roleId: mappedRoleId,
      //   tenantId: editUser.tenantId || null,
      //   tenantKey: editUser.tenantKey || "",
      //   language: editUser.language || "",
      //   timezone: editUser.timezone || "",
      //   currency: editUser.currency || "",
      // });

      // setLanguageSearch(editUser.language || "");
      // setTimezoneSearch(editUser.timezone || "");
      // setCurrencySearch(editUser.currency || "");
    }
  }, [isEditMode, editUser, roles, isEditDataReady, reset]);

  const loadDropdowns = useCallback(async () => {
    try {
      setDropdownLoading(true);
      const [userTypesData, tenantsData] = await Promise.all([
        UserService.getUserTypes(),
        UserService.getTenantsDropdown(),
      ]);
      setUserTypes(userTypesData);
      setTenants(tenantsData);

      if (tenantsData.length === 1 && !isEditMode) {
        const singleTenant = tenantsData[0];
        setValue("tenantKey", singleTenant.name);
        setValue("tenantId", singleTenant.id);
      }
    } catch (err) {
      error(t("error.failedToLoadDropdownData"));
    } finally {
      setDropdownLoading(false);
    }
  }, [isEditMode, setValue, error, t]);

  useEffect(() => {
    loadDropdowns();
  }, [loadDropdowns]);

  useEffect(() => {
    const fetchRoles = async () => {
      if (userType) {
        setDropdownLoading(true);
        try {
          const rolesData = await UserService.getRoles(userType);
          setRoles(rolesData);
          setValue("roleId", null);
        } catch (err) {
          error(t("error.failedToFetchRoles", "Failed to fetch roles"));
          setRoles([]);
        } finally {
          setDropdownLoading(false);
        }
      } else {
        setRoles([]);
      }
    };

    fetchRoles();
  }, [userType, setValue, error, t]);

  const handleTenantChange = (tenantName: string) => {
    const selectedTenant = tenants.find((t) => t.name === tenantName);
    if (selectedTenant) {
      setValue("tenantKey", selectedTenant.name, { shouldValidate: true });
      setValue("tenantId", selectedTenant.id, { shouldValidate: true });
    }
  };

  const onSubmit = async (data: z.infer<ReturnType<typeof userSchema>>) => {
    setFormLoading(true);
    try {
      const payload: any = { ...data };
      if (isEditMode) {
        delete payload.password;
      }

      if (data.userType !== "Subscriber user") {
        delete payload.tenantId;
        delete payload.tenantKey;
      }

      if (isEditMode && (editUser || userId)) {
        payload.id = editUser?.id || editUser?.username || Number(userId);
        await UserService.editUser(payload);
        success(t("common.success"), t("success.userUpdated"));
      } else {
        await UserService.registerUser(payload);
        success(t("common.success"), t("success.userCreated"));
      }

      onCancel?.();
      onUserCreated?.();
    } catch (err: any) {
      const message = handleApiError(err);
      error(
        isEditMode
          ? t("error.failedToUpdateUser")
          : t("error.failedToCreateUser"),
        message
      );
    } finally {
      setFormLoading(false);
    }
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const tenantFields = useMemo(() => {
    if (!["Subscriber user", "TENANT"].includes(userType)) return null;

    const isTenantKeyDisabled = isEditMode || tenants.length === 1;

    return (
      <>
        <div className="col-span-2">
          <h4 className="text-sm font-medium mb-2">{t('label.tenantInfo')}</h4>
        </div>

        <div className="md:col-span-2">
          <label className="text-sm font-medium mb-1 block">{t('label.tenantKey')}*</label>
          <Controller
            name="tenantKey"
            control={control}
            render={({ field }) => (
              isTenantKeyDisabled ? (
                <Input
                  {...field}
                  value={field.value || ""}
                  disabled
                  className="bg-muted cursor-not-allowed opacity-60"
                />
              ) : (
                <Select
                  value={field.value || ""}
                  onValueChange={handleTenantChange}
                >
                  <SelectTrigger className={cn(
                    errors.tenantKey && "border-destructive",
                    isTenantKeyDisabled && "bg-muted cursor-not-allowed opacity-60"
                  )}>
                    <SelectValue placeholder={dropdownLoading ? t('label.loading') : t('placeholder.selectTenant')} />
                  </SelectTrigger>
                  <SelectContent>
                    {tenants.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.name}>
                        {tenant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )
            )}
          />
          {errors.tenantKey && <p className="text-destructive text-sm mt-1">{errors.tenantKey.message}</p>}
        </div>
      </>
    );
  }, [userType, control, errors.tenantKey, handleTenantChange, t, tenants, dropdownLoading, isEditMode]);

  return (
    <div className="w-full">
      {isEditMode && !isEditDataReady && (
        <div className="space-y-4">
          {Array(2).fill(0).map((_, index) => (
            <UserCardSkeleton key={index} />
          ))}
        </div>
      )}

      {(!isEditMode || isEditDataReady) && (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card className="shadow-md dark:shadow-md-dark hover:shadow-md dark:hover:shadow-md-dark transition-all duration-300">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-xl font-bold">
                {isEditMode ? t("label.editUser") : t("label.createNewUser")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => toggleSection("personalInfo")}
                >
                  <div className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">{t("label.personalInfo")}</h3>
                  </div>
                  {expandedSections.personalInfo ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </div>
                {expandedSections.personalInfo && (
                  <div className="p-4 border-t bg-muted/20">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.username")}*
                        </label>
                        <Controller
                          name="username"
                          control={control}
                          render={({ field }) => (
                            <Input
                              {...field}
                              placeholder={t("placeholder.username")}
                              className={cn(errors.username && "border-destructive")}
                            />
                          )}
                        />
                        {errors.username && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.username.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.email")}*
                        </label>
                        <Controller
                          name="email"
                          control={control}
                          render={({ field }) => (
                            <Input
                              {...field}
                              placeholder={t("placeholder.email")}
                              className={cn(errors.email && "border-destructive")}
                            />
                          )}
                        />
                        {errors.email && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.email.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.firstName")}*
                        </label>
                        <Controller
                          name="firstName"
                          control={control}
                          render={({ field }) => (
                            <Input
                              {...field}
                              placeholder={t("placeholder.firstName")}
                              className={cn(
                                errors.firstName && "border-destructive"
                              )}
                            />
                          )}
                        />
                        {errors.firstName && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.firstName.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.lastName")}*
                        </label>
                        <Controller
                          name="lastName"
                          control={control}
                          render={({ field }) => (
                            <Input
                              {...field}
                              placeholder={t("placeholder.lastName")}
                              className={cn(
                                errors.lastName && "border-destructive"
                              )}
                            />
                          )}
                        />
                        {errors.lastName && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.lastName.message}
                          </p>
                        )}
                      </div>

                      <div >
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.password")}*
                        </label>
                        <Controller
                          name="password"
                          control={control}
                          render={({ field }) => (
                            <PasswordInput
                              {...field}
                              placeholder={isEditMode ? "••••••••" : t("placeholder.password")}
                              disabled={isEditMode}
                              className={cn(
                                errors.password && "border-destructive",
                                isEditMode &&
                                "bg-muted cursor-not-allowed opacity-60"
                              )}
                            />
                          )}
                        />
                        {errors.password && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.password.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => toggleSection("accessPermissions")}
                >
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">
                      {t("label.accessPermissions")}
                    </h3>
                  </div>
                  {expandedSections.accessPermissions ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </div>
                {expandedSections.accessPermissions && (
                  <div className="p-4 border-t bg-muted/20">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.userType")}*
                        </label>
                        <Controller
                          name="userType"
                          control={control}
                          render={({ field }) => (
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger
                                className={cn(
                                  errors.userType && "border-destructive",
                                )}
                              >
                                <SelectValue
                                  placeholder={
                                    dropdownLoading
                                      ? t("label.loading")
                                      : t("placeholder.selectType")
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {userTypes.map((ut) => (
                                  <SelectItem key={ut.code} value={ut.code}>
                                    {ut.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                        {errors.userType && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.userType.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.userRole")}*
                        </label>
                        <Controller
                          name="roleId"
                          control={control}
                          render={({ field }) => (
                            <Select
                              value={field.value?.toString() || ""}
                              onValueChange={(value) =>
                                field.onChange(value ? parseInt(value) : null)
                              }
                            >
                              <SelectTrigger
                                className={cn(
                                  errors.roleId && "border-destructive",
                                )}
                              >
                                <SelectValue
                                  placeholder={
                                    dropdownLoading
                                      ? t("label.loading")
                                      : t("placeholder.selectRole")
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {roles.map((role) => (
                                  <SelectItem key={role.code} value={role.code}>
                                    {formatLabel(role.label)}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                        {errors.roleId && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.roleId.message}
                          </p>
                        )}
                      </div>
                      {tenantFields}
                    </div>
                  </div>
                )}
              </div>

              <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => toggleSection("regionalSettings")}
                >
                  <div className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">
                      {t("label.regionalSettings")}
                    </h3>
                  </div>
                  {expandedSections.regionalSettings ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </div>
                {expandedSections.regionalSettings && (
                  <div className="p-4 border-t bg-muted/20">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.language")}*
                        </label>
                        <Controller
                          name="language"
                          control={control}
                          render={({ field }) => (
                            <LanguageSelect
                              value={field.value}
                              onChange={field.onChange}
                              disabled={isEditMode}
                              className={cn(
                                errors.language && "border-destructive",
                                isEditMode && "bg-muted cursor-not-allowed opacity-60"
                              )}
                            />
                          )}
                        />
                        {errors.language && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.language.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.currency")}*
                        </label>
                        <Controller
                          name="currency"
                          control={control}
                          render={({ field }) => (
                            <CurrencySelect
                              value={field.value}
                              onChange={field.onChange}
                              disabled={isEditMode}
                              className={cn(
                                errors.currency && "border-destructive",
                                isEditMode && "bg-muted cursor-not-allowed opacity-60"
                              )}
                            />
                          )}
                        />
                        {errors.currency && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.currency.message}
                          </p>
                        )}
                      </div>
                      <div >
                        <label className="text-sm font-medium mb-1 block">
                          {t("label.timezone")}*
                        </label>
                        <Controller
                          name="timezone"
                          control={control}
                          render={({ field }) => (
                            <TimezoneSelect
                              value={field.value}
                              onChange={field.onChange}
                              disabled={isEditMode}
                              className={cn(
                                errors.timezone && "border-destructive",
                                isEditMode && "bg-muted cursor-not-allowed opacity-60"
                              )}
                            />
                          )}
                        />
                        {errors.timezone && (
                          <p className="text-destructive text-sm mt-1">
                            {errors.timezone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onCancel?.()}
                  disabled={formLoading}
                  className="min-w-[80px] shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {t("label.cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={formLoading || !isValid}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center"
                >
                  {formLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {formLoading
                    ? t("label.saving")
                    : isEditMode
                      ? t("label.updateUser")
                      : t("label.createUser")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
