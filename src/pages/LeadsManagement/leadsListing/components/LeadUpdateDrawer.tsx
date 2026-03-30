import React, { useState, useEffect } from 'react';
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerFooter,
} from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { UserSearchableSelect } from '@/components/common/UserSearchableSelect';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { useLeadStore } from '@/store';
import { useTranslation } from 'react-i18next';
import { User, Activity, Loader2, AlertCircle } from 'lucide-react';
import LeadsService from '@/services/leads-service';
import { useToast } from '@/contexts/ToastContext';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface LeadUpdateDrawerProps {
    onSuccess?: () => void;
}

export const LeadUpdateDrawer: React.FC<LeadUpdateDrawerProps> = ({ onSuccess }) => {
    const { t } = useTranslation('modules');
    const { t: ft } = useTranslation('forms');
    const { success: toastSuccess } = useToast();
    const [error, setError] = useState<string | null>(null);

    const {
        isUpdateDrawerOpen,
        selectedLeadIdForUpdate,
        closeUpdateDrawer,
        statuses,
        leadUsers,
        fetchStatuses,
        fetchLeadUsers
    } = useLeadStore();

    const [selectedStatus, setSelectedStatus] = useState<string>('');
    const [selectedAssignee, setSelectedAssignee] = useState<string>('');
    const [isFetching, setIsFetching] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        if (isUpdateDrawerOpen && selectedLeadIdForUpdate) {
            setError(null);
            fetchData();
        }
    }, [isUpdateDrawerOpen, selectedLeadIdForUpdate]);

    const fetchData = async () => {
        if (!selectedLeadIdForUpdate) return;

        setIsFetching(true);
        try {
            // Parallel fetch: current lead data, statuses, and users
            await Promise.all([
                fetchStatuses(),
                fetchLeadUsers(true),
                LeadsService.getAssignedUserAndStatus(selectedLeadIdForUpdate).then(response => {
                    if (response.success && response.data) {
                        setSelectedStatus(response.data.status?.code || '');
                        setSelectedAssignee(response.data.user?.id ? String(response.data.user.id) : '');
                    } else if (response.message) {
                        setError(response.message);
                    }
                })
            ]);
        } catch (error) {
            setError(typeof error === 'string' ? error : (error instanceof Error ? error.message : t('common.error')));
        } finally {
            setIsFetching(false);
        }
    };

    const handleSave = async () => {
        if (!selectedLeadIdForUpdate) return;

        setIsUpdating(true);
        setError(null);
        try {
            const payload: { status?: string; assignedTo?: number } = {
                status: selectedStatus,
                assignedTo: selectedAssignee ? Number(selectedAssignee) : undefined
            };

            const response = await LeadsService.assignLead(selectedLeadIdForUpdate, payload);

            if (response.success) {
                toastSuccess(t('leads.updateSuccess'));
                if (onSuccess) onSuccess();
                closeUpdateDrawer();
            } else {
                setError(response.message || t('leads.updateError'));
            }
        } catch (error) {
            setError(typeof error === 'string' ? error : (error instanceof Error ? error.message : t('leads.updateError')));
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <Drawer open={isUpdateDrawerOpen} onOpenChange={(open) => !open && closeUpdateDrawer()}>
            <DrawerContent className="h-full w-full max-w-md ml-auto rounded-none">
                <DrawerHeader className="p-4 border-b">
                    <DrawerTitle className="text-lg font-semibold">
                        {t('leads.updateLeadStatusAssigneeTitle')}
                    </DrawerTitle>
                </DrawerHeader>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {error && (
                        <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-4 duration-300">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>{t('common.error')}</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}
                    {isFetching ? (
                        <div className="flex flex-col items-center justify-center p-12 space-y-4">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            <p className="text-sm text-muted-foreground">{t('common.loading')}</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    {ft('label.assignedTo')}
                                </label>
                                <UserSearchableSelect
                                    value={selectedAssignee}
                                    onChange={setSelectedAssignee}
                                    userOptions={leadUsers.map(u => ({ id: u.id, username: u.username }))}
                                    placeholder={ft('placeholder.selectUser')}
                                    className="w-full"
                                    showAllOption={false}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Activity className="h-4 w-4" />
                                    {ft('label.status')}
                                </label>
                                <SearchableSelect
                                    options={[
                                        ...(statuses?.map((status) => ({
                                            value: status.key,
                                            label: status.displayName,
                                        })) ?? []),
                                    ]}
                                    value={selectedStatus}
                                    onChange={setSelectedStatus}
                                    placeholder={ft('placeholder.selectStatus')}
                                    className="w-full"
                                />
                            </div>
                        </div>
                    )}
                </div>

                <DrawerFooter className="p-4 border-t flex flex-row gap-3">
                    <Button
                        variant="outline"
                        onClick={closeUpdateDrawer}
                        className="flex-1"
                        disabled={isUpdating}
                    >
                        {t('common.cancel')}
                    </Button>
                    <Button
                        onClick={handleSave}
                        className="flex-1"
                        disabled={isUpdating || isFetching || (!selectedStatus && !selectedAssignee)}
                        loading={isUpdating}
                    >
                        {t('common.update')}
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
};
