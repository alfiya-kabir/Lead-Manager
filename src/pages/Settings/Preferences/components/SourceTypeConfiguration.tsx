import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Check } from 'lucide-react';
import { MultiSelect } from '@/components/ui/MultiSelect';
import { Label } from '@/components/ui/Label'; // Although Label is imported, SimpleSelect uses its own internal label
import { PreferenceCard } from './PreferenceCard';
import type { SourceTypeOption } from '@/types/lead-types';
import { cn } from '@/lib/utils'; // Assuming cn is available

interface SourceTypeConfigurationProps {
    sourceTypes: SourceTypeOption[];
    selectedSourceTypes: string[];
    setSelectedSourceTypes: (value: string[]) => void;
    loadingSourceTypes: boolean;
}

export const SourceTypeConfiguration: React.FC<SourceTypeConfigurationProps> = ({
    sourceTypes,
    selectedSourceTypes,
    setSelectedSourceTypes,
    loadingSourceTypes,
}) => {
    const { t } = useTranslation(['modules', 'forms']);

    const validSourceTypes = Array.isArray(sourceTypes) ? sourceTypes : [];

    return (
        <PreferenceCard
            title={t('preferences.sourceTypeConfiguration', { defaultValue: 'Lead Source Type Configuration' })}
            description="Configure which lead source types are available for selection." // Description from original code
            icon={Globe}
            status={loadingSourceTypes ? 'Loading...' : `${selectedSourceTypes.length} Selected`}
            defaultOpen={false}
            collapsible={true}
        >
            <div className="space-y-2 w-1/2"> {/* This div was max-w-md, now just space-y-2 */}
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300" required>
                    {t('preferences.sourceTypes', { defaultValue: 'Available Source Types' })}
                </Label>
                <MultiSelect
                    placeholder={loadingSourceTypes ? "Loading source types..." : t('preferences.selectSourceTypesPlaceholder', { defaultValue: 'Select source types' })}
                    options={validSourceTypes.map(st => ({ value: st.code, label: st.displayName }))}
                    value={selectedSourceTypes}
                    onChange={setSelectedSourceTypes}
                    disabled={loadingSourceTypes}
                />
            </div>
            {selectedSourceTypes.length > 0 && (
                <div className="mt-4">
                    <h4 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">Selected Source Types</h4>
                    <div className="flex flex-wrap gap-2">
                        {selectedSourceTypes.map(code => {
                            const sourceType = validSourceTypes.find(s => s.code === code);
                            return (
                                <span
                                    key={code}
                                    className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                                >
                                    <Check className="h-3 w-3 mr-1.5 text-primary" />
                                    {sourceType?.displayName || code}
                                </span>
                            );
                        })}
                    </div>
                </div>
            )}
        </PreferenceCard>
    );
};
