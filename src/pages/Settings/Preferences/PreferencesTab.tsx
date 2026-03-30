import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { TemplateService } from '@/services/template-service';
import type { ActiveTemplate } from '@/types/template-types';
import { LeadsService } from '@/services/leads-service';
import type { SourceTypeOption, SubscriberPreferenceRequest } from '@/types/lead-types';
import { SimpleSelect } from '@/components/ui/Select';
import { useAuthStore } from '@/store';
import {
    Tabs,
    TabsContent,
} from '@/components/ui/Tabs';
import {
    Layout,
    MoreHorizontal,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/contexts/ToastContext';
import { TenantPreferencesService } from '@/services/tenant-preferences-service';
import type { Widget } from '@/types/tenant-preferences-types';
import { UserCardSkeleton } from '@/components/ui/Skeleton';
import { WidgetConfiguration } from './components/WidgetConfiguration';
import { SourceTypeConfiguration } from './components/SourceTypeConfiguration';
import { TableConfiguration } from './components/TableConfiguration';



interface PreferencesTabProps {
    tenantId?: string | number | null;
    onSaveSuccess?: () => void;
    viewMode?: boolean;
    redirectPath?: string;
}

export const PreferencesTab: React.FC<PreferencesTabProps> = ({ tenantId: propTenantId, onSaveSuccess, viewMode = false, redirectPath }) => {
    const { t } = useTranslation(['modules', 'forms']);
    const navigate = useNavigate();
    const [activeSubTab, setActiveSubTab] = useState('leadManagement');
    const [templates, setTemplates] = useState<ActiveTemplate[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<string>('');
    const [loadingTemplates, setLoadingTemplates] = useState(false);
    const [availableWidgets, setAvailableWidgets] = useState<Widget[]>([]);
    const [selectedWidgets, setSelectedWidgets] = useState<string[]>([]);
    const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
    const [pageSize, setPageSize] = useState<string>('10');
    const [sourceTypes, setSourceTypes] = useState<SourceTypeOption[]>([]);
    const [selectedSourceTypes, setSelectedSourceTypes] = useState<string[]>([]);
    const [loadingSourceTypes, setLoadingSourceTypes] = useState(false);
    const [availableColumns, setAvailableColumns] = useState<{ id: string; label: string; fieldId?: number }[]>([]);
    const [loadingHeaders, setLoadingHeaders] = useState(false);
    const [preferenceId, setPreferenceId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false); // Initialize to false
    const [saving, setSaving] = useState(false);
    const { success, error: toastError } = useToast();

    const [isDirty, setIsDirty] = useState(false);
    const initialPrefsRef = useRef<any>(null);
    const isFirstLoadRef = useRef(true);
    const tabsRef = useRef<HTMLDivElement>(null);

    const authTenantId = useAuthStore.getState().user?.tenantId;
    const tenantId = propTenantId || authTenantId;

    const PREFERENCES_CONFIG = {
        tabs: [
            { id: 'leadManagement', label: 'Lead Management', icon: Layout }
        ],
    };

    const handleWidgetToggle = (widgetCode: string) => {
        if (viewMode) return;
        setSelectedWidgets(prev => {
            if (prev.includes(widgetCode)) {
                return prev.filter(code => code !== widgetCode);
            } else {
                if (prev.length >= 5) {
                    return prev;
                }
                return [...prev, widgetCode];
            }
        });
        setIsDirty(true);
    };

    const handleSetSelectedWidgets = (updater: React.SetStateAction<string[]>) => {
        if (viewMode) return;
        setSelectedWidgets(updater);
        setIsDirty(true);
    };

    const handleSetSelectedColumns = (updater: React.SetStateAction<string[]>) => {
        if (viewMode) return;
        setSelectedColumns(updater);
        setIsDirty(true);
    };

    const handleSetPageSize = (value: string) => {
        if (viewMode) return;
        setPageSize(value);
        setIsDirty(true);
    };

    const handleSetSelectedSourceTypes = (value: string[]) => {
        if (viewMode) return;
        setSelectedSourceTypes(value);
        setIsDirty(true);
    };

    const handleSave = async () => {
        try {
            if (!tenantId) {
                toastError(t('common.error'), t('messages.tenantIdNotFound'));
                return;
            }
            setSaving(true);

            const payload: SubscriberPreferenceRequest = {
                tenantId: Number(tenantId),
                templateId: Number(selectedTemplate),
                pageSize: Number(pageSize),
                sourceType: selectedSourceTypes.map((code, index) => {
                    const source = sourceTypes.find(s => s.code === code);
                    return {
                        code: code,
                        displayName: source?.displayName || code,
                        sortOrder: index + 1
                    };
                }),
                module: "Lead",
                listPreferences: selectedColumns.map((colId, index) => {
                    const col = availableColumns.find(c => c.id === colId);
                    return {
                        fieldName: col?.label || colId,
                        fieldId: col?.fieldId,
                        sortOrder: index + 1
                    };
                }),
                cardPreferences: selectedWidgets.map((code, index) => {
                    const widget = availableWidgets.find(w => w.code === code);
                    return {
                        fieldName: widget?.displayName || code,
                        sortOrder: index + 1,
                        fieldType: "card"
                    };
                })
            };

            if (preferenceId) {
                await LeadsService.updateSubscriberPreferences(preferenceId, payload);
                success(t('common.success'), t('messages.preferencesUpdated'));
                // Scroll to the tabs section after update
                tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                await LeadsService.saveSubscriberPreferences(payload);
                success(t('common.success'), t('messages.preferencesSaved'));
                // Navigate to lead listing page after successful creation
                navigate('/lead');
            }
            setIsDirty(false);
            if (onSaveSuccess) {
                onSaveSuccess();
            }
        } catch (error: any) {
            console.error("Failed to save preferences", error);
            toastError(t('common.error'), error.message || t('messages.preferencesSaveFailed'));
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => {
        if (activeSubTab === 'leadManagement' && tenantId) {
            setLoading(true);

            const fetchData = async () => {
                try {
                    setLoadingTemplates(true);
                    setLoadingSourceTypes(true);

                    // Helper to safely fetch preferences without failing the whole Promise.all
                    const safeGetPreferences = async () => {
                        try {
                            return await TenantPreferencesService.getPreferences(Number(tenantId));
                        } catch (error) {
                            console.warn("Failed to fetch preferences, using defaults", error);
                            return { success: false, data: null };
                        }
                    };

                    const [templatesData, sourceTypesData, widgetsData, preferencesData] = await Promise.all([
                        TemplateService.getActiveTemplates(Number(tenantId)),
                        LeadsService.getSourceTypes(),
                        TenantPreferencesService.getWidgets(),
                        safeGetPreferences()
                    ]);

                    setTemplates(templatesData || []);
                    const validSourceTypes = Array.isArray(sourceTypesData) ? sourceTypesData : [];
                    setSourceTypes(validSourceTypes);


                    if (widgetsData.success) {
                        setAvailableWidgets(widgetsData.data);
                    }

                    if (preferencesData.success && preferencesData.data) {
                        const prefs = preferencesData.data;
                        initialPrefsRef.current = prefs;
                        setPreferenceId(prefs.id);

                        if (prefs.templateId) {
                            setSelectedTemplate(String(prefs.templateId));
                        }

                        if (prefs.pageSize) {
                            setPageSize(String(prefs.pageSize));
                        }

                        if (prefs.sourceType) {
                            setSelectedSourceTypes(prefs.sourceType.map(st => st.code));
                        }

                        if (prefs.cardPreferences) {
                            // Map cardPreference fieldName back to widget code
                            const savedWidgetCodes = prefs.cardPreferences.map(cp => {
                                const widget = widgetsData.data.find(w => w.displayName === cp.fieldName || w.code === cp.fieldName);
                                return widget ? widget.code : cp.fieldName;
                            });
                            setSelectedWidgets(savedWidgetCodes);
                        }
                    }
                } catch (error) {
                    console.error("Failed to fetch data", error);
                } finally {
                    setLoadingTemplates(false);
                    setLoadingSourceTypes(false);
                    // We reset isDirty here because setting the above triggers it
                    setTimeout(() => setIsDirty(false), 100);

                    // Only hide loading if we're still on the leadManagement tab
                    if (activeSubTab === 'leadManagement') {
                        setLoading(false);
                    }
                }
            };

            fetchData();
        } else {
            // If we're not on leadManagement tab, make sure loading is false
            setLoading(false);
        }
    }, [activeSubTab, tenantId]);

    useEffect(() => {
        const fetchHeaders = async () => {
            if (selectedTemplate) {
                try {
                    setLoadingHeaders(true);

                    const headers = await TemplateService.getTemplateHeaders(Number(selectedTemplate));
                    const formattedColumns = headers.map(h => ({
                        id: h.fieldId != null ? `${h.fieldName}|${h.fieldId}` : h.fieldName,
                        label: h.fieldName,
                        fieldId: h.fieldId
                    }));
                    setAvailableColumns(formattedColumns);

                    // Check if we have initial preferences for columns to apply
                    if (initialPrefsRef.current && initialPrefsRef.current.templateId === Number(selectedTemplate)) {
                        const savedPrefs = initialPrefsRef.current.listPreferences;

                        const savedColumnIds = savedPrefs.map((pref: any) => {
                            return pref.fieldId != null ? `${pref.fieldName}|${pref.fieldId}` : pref.fieldName;
                        });

                        setSelectedColumns(savedColumnIds);
                        // Clear the ref so we don't apply it again on manual switches
                        if (!isFirstLoadRef.current) {
                            // initialPrefsRef.current = null;
                        }
                    } else {
                        setSelectedColumns([]);
                        setPageSize('10');
                    }

                    setIsDirty(false);
                } catch (error) {
                    console.error("Failed to fetch template headers", error);
                    toastError(t('common.error'), t('messages.loadColumnsFailed'));
                } finally {
                    setLoadingHeaders(false);
                    isFirstLoadRef.current = false;
                }
            } else {
                setAvailableColumns([]);
                setSelectedColumns([]);
                setPageSize('10');
                setIsDirty(false);
            }
        };
        fetchHeaders();
    }, [selectedTemplate]);

    const subTabs = PREFERENCES_CONFIG.tabs;

    if (loading && activeSubTab === 'leadManagement') {
        return (
            <div className="space-y-4">
                {Array(3).fill(0).map((_, index) => (
                    <UserCardSkeleton key={index} />
                ))}
            </div>
        );
    }

    return (
        <div className="relative">
            <div className="space-y-4">
                <Card className="mt-4 shadow-md dark:shadow-md-dark hover:shadow-md dark:hover:shadow-md-dark transition-shadow duration-300 transform origin-center animate-in fade-in-90 zoom-in-95 w-full">
                    {!viewMode && <CardHeader className="pb-3 border-b">
                        <CardTitle className="text-xl font-semibold">
                            {t('preferences.heading')}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            {t('preferences.subHeading')}
                        </p>
                    </CardHeader>}
                    <CardContent className="pt-6">
                        <Tabs value={activeSubTab} onValueChange={setActiveSubTab} className="space-y-6" ref={tabsRef}>
                            <div className="border-b border-gray-200 dark:border-gray-700">
                                <nav className="flex gap-6" aria-label="Tabs">
                                    {subTabs.map(tab => {
                                        const isActive = activeSubTab === tab.id;
                                        return (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveSubTab(tab.id)}
                                                className={cn(
                                                    "py-3 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                                                    isActive
                                                        ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                                                        : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                                                )}
                                            >
                                                {t(`preferences.tabs.${tab.id}`)}
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>

                            <TabsContent value="leadManagement" className="space-y-4 outline-none">

                                <WidgetConfiguration
                                    availableWidgets={availableWidgets}
                                    selectedWidgets={selectedWidgets}
                                    handleWidgetToggle={handleWidgetToggle}
                                    setSelectedWidgets={handleSetSelectedWidgets}
                                />

                                <TableConfiguration
                                    selectedColumns={selectedColumns}
                                    setSelectedColumns={handleSetSelectedColumns}
                                    pageSize={pageSize}
                                    setPageSize={handleSetPageSize}
                                    availableColumns={availableColumns}
                                    loadingHeaders={loadingHeaders}
                                    templates={templates}
                                    selectedTemplate={selectedTemplate}
                                    onTemplateChange={setSelectedTemplate}
                                    loadingTemplates={loadingTemplates}
                                />

                                <SourceTypeConfiguration
                                    sourceTypes={sourceTypes}
                                    selectedSourceTypes={selectedSourceTypes}
                                    setSelectedSourceTypes={handleSetSelectedSourceTypes}
                                    loadingSourceTypes={loadingSourceTypes}
                                />

                                {!viewMode && <div className="flex justify-end pt-4 border-t mt-6">
                                    <Button onClick={handleSave} loading={saving}>
                                        {preferenceId
                                            ? t('actions.update')
                                            : t('actions.saveChanges')}
                                    </Button>
                                </div>
                                }
                            </TabsContent>

                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};