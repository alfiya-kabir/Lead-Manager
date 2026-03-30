import React, { useState } from 'react';
import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, FileText, Loader2, Settings } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { FormField } from '@/types/forms';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/Separator';
import InfoBanner from '../common/InfoBanner';

interface DynamicFormContentProps {
    isLoading: boolean;
    basicFields: FormField[];
    additionalFields: FormField[];
    isTemplate: boolean;
    renderFields: (fields: FormField[]) => React.ReactNode;
    viewOnly: boolean;
    isSubmitting: boolean;
    isEditMode: boolean;
    isDirty: boolean;
    isValid: boolean;
    onCancel: () => void;
    submitButtonText?: string;
    submitButtonTranslationKey?: string;
    hideSectionTitles?: boolean;
    followUpForm?: React.ReactNode;
    initialCollapsedSections?: string[];
    stickyActions?: boolean;
}

export const DynamicFormContent: React.FC<DynamicFormContentProps> = ({
    isLoading,
    basicFields,
    additionalFields,
    isTemplate,
    renderFields,
    viewOnly,
    isSubmitting,
    isEditMode,
    isDirty,
    isValid,
    onCancel,
    submitButtonText,
    submitButtonTranslationKey,
    hideSectionTitles = false,
    followUpForm,
    initialCollapsedSections = [],
    stickyActions = false
}) => {
    const { t } = useTranslation('forms');

    // UI State for expanding/collapsing sections is managed internally here
    // to keep the parent DynamicForm focused purely on data/validation logic.
    const [isBasicOpen, setIsBasicOpen] = useState(!initialCollapsedSections.includes('BASIC_INFO'));
    const [isAdditionalOpen, setIsAdditionalOpen] = useState(!initialCollapsedSections.includes('ADDITIONAL_INFO'));

    return (
        <>
            {isLoading ? (
                <div className="flex justify-center items-center h-40">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            ) : (
                <>
                    {/* Section 1: Basic Information fields (Name, Email, etc.) */}
                    {basicFields.length > 0 && (
                        <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                            {!hideSectionTitles && (
                                <div
                                    className="flex justify-between items-center p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => setIsBasicOpen(!isBasicOpen)}
                                >
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-primary" />
                                        <h3 className="font-medium">{t('label.basicInformation')}</h3>
                                    </div>
                                    {isBasicOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                                </div>
                            )}
                            {isBasicOpen && (
                                <div className={cn("p-4 bg-muted/20", !hideSectionTitles && "border-t")}>
                                    {isTemplate &&
                                        // <p className="text-xs italic text-muted-foreground mb-2">{t('label.basicFieldsNonEditable')}</p>}
                                        <InfoBanner message={t('label.basicFieldsNonEditable')} badgeText={t('label.template')} />}
                                    <div className=" grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                                        {renderFields(basicFields)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Section 2: Additional Information (Dynamic & Custom fields) */}
                    {additionalFields.length > 0 && (
                        <div className="border border-gray-100 dark:border-gray-800 rounded-lg">
                            {!hideSectionTitles && (
                                <div
                                    className="flex justify-between items-center p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => setIsAdditionalOpen(!isAdditionalOpen)}
                                >
                                    <div className="flex items-center gap-2">
                                        <Settings className="h-5 w-5 text-primary" />
                                        <h3 className="font-medium">{t('label.additionalInformation')}</h3>
                                    </div>
                                    {isAdditionalOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                                </div>
                            )}
                            {isAdditionalOpen && (
                                <div className={cn("p-4 bg-muted/20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4", !hideSectionTitles && "border-t")}>
                                    {renderFields(additionalFields)}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Follow-up Form Section - Show if provided */}
                    {followUpForm && (
                        <>
                            <Separator className="my-6" />
                            {followUpForm}
                        </>
                    )}
                </>
            )}

            {/* Action Buttons */}
            {!viewOnly && (
                <div className={cn(
                    "flex justify-end gap-3 pt-6",
                    stickyActions && "sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-4 border-t mt-4 z-10"
                )}>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="px-6"
                    >
                        {t('label.cancel')}
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting || (isEditMode && !isDirty) || !isValid}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 inline-flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        {isSubmitting ? t('label.saving') : (submitButtonTranslationKey ? t(submitButtonTranslationKey) : (submitButtonText || t('label.submit')))}
                    </Button>
                </div>
            )}
        </>
    );
};
