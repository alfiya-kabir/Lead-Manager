import React from 'react';
import {
    Users,
    CreditCard,
    Layout
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

interface WidgetCardProps {
    widget: {
        code: string;
        displayName?: string;
        fieldName?: string;
        value?: string | number;
    };
    variant?: 'default' | 'large';
    t: any;
}

const WIDGET_STYLES: { [key: string]: { icon: React.ElementType, iconBg: string, iconColor: string } } = {
    TOTAL_LEADS: { icon: Users, iconBg: 'bg-violet-50 dark:bg-violet-900/20', iconColor: 'text-violet-600' },
    NEW_LEADS: { icon: Users, iconBg: 'bg-green-50 dark:bg-green-900/20', iconColor: 'text-green-600' },
    NEW_LEADS_TODAY: { icon: Users, iconBg: 'bg-indigo-50 dark:bg-indigo-900/20', iconColor: 'text-indigo-600' },
    NEW_LEADS_THIS_WEEK: { icon: Users, iconBg: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-600' },
    NEW_LEADS_THIS_MONTH: { icon: Users, iconBg: 'bg-orange-50 dark:bg-orange-900/20', iconColor: 'text-orange-600' },
    NEW_LEADS_THIS_YEAR: { icon: Users, iconBg: 'bg-yellow-50 dark:bg-yellow-900/20', iconColor: 'text-yellow-600' },
    ACTIVE_LEADS: { icon: Users, iconBg: 'bg-sky-50 dark:bg-sky-900/20', iconColor: 'text-sky-600' },
    CLOSED_LEADS: { icon: Users, iconBg: 'bg-red-50 dark:bg-red-900/20', iconColor: 'text-red-600' },
    WON_LEADS: { icon: Users, iconBg: 'bg-emerald-50 dark:bg-emerald-900/20', iconColor: 'text-emerald-600' },
    LOST_LEADS: { icon: Users, iconBg: 'bg-cyan-50 dark:bg-cyan-900/20', iconColor: 'text-cyan-600' },
    IN_PROGRESS_LEADS: { icon: Users, iconBg: 'bg-pink-50 dark:bg-pink-900/20', iconColor: 'text-pink-600' },
    FOLLOW_UP_LEADS: { icon: Users, iconBg: 'bg-violet-50 dark:bg-violet-900/20', iconColor: 'text-violet-600' },
    CONVERTED_LEADS: { icon: Users, iconBg: 'bg-green-50 dark:bg-green-900/20', iconColor: 'text-green-600' },
    UNQUALIFIED_LEADS: { icon: Users, iconBg: 'bg-indigo-50 dark:bg-indigo-900/20', iconColor: 'text-indigo-600' },
    TOTAL_CONTACTS: { icon: Users, iconBg: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-600' },
    NEW_CONTACTS: { icon: Users, iconBg: 'bg-orange-50 dark:bg-orange-900/20', iconColor: 'text-orange-600' },
    TOTAL_OPPORTUNITIES: { icon: CreditCard, iconBg: 'bg-emerald-50 dark:bg-emerald-900/20', iconColor: 'text-emerald-600' },
    WON_OPPORTUNITIES: { icon: CreditCard, iconBg: 'bg-cyan-50 dark:bg-cyan-900/20', iconColor: 'text-cyan-600' },
    LOST_OPPORTUNITIES: { icon: CreditCard, iconBg: 'bg-pink-50 dark:bg-pink-900/20', iconColor: 'text-pink-600' },
    TOTAL_REVENUE: { icon: CreditCard, iconBg: 'bg-violet-50 dark:bg-violet-900/20', iconColor: 'text-violet-600' },
    REVENUE_TODAY: { icon: CreditCard, iconBg: 'bg-green-50 dark:bg-green-900/20', iconColor: 'text-green-600' },
    REVENUE_THIS_WEEK: { icon: CreditCard, iconBg: 'bg-indigo-50 dark:bg-indigo-900/20', iconColor: 'text-indigo-600' },
    REVENUE_THIS_MONTH: { icon: CreditCard, iconBg: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-600' },
    DEFAULT: { icon: Layout, iconBg: 'bg-gray-50 dark:bg-gray-900/20', iconColor: 'text-gray-600' },
};

export const WidgetCard: React.FC<WidgetCardProps> = ({ widget, variant = 'default', t }) => {
    const style = WIDGET_STYLES[widget.code] || WIDGET_STYLES.DEFAULT;
    const Icon = style.icon;
    const name = widget.displayName || widget.fieldName || '';

    if (variant === 'large') {
        return (
            <Card className="p-4 shadow-md relative group">
                <div className="flex items-center gap-4">
                    <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}>
                        <Icon className={`h-6 w-6 ${style.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="text-sm text-muted-foreground">
                            {t(name)}
                        </div>
                        <div className="text-2xl font-bold text-foreground">
                            {widget.value ?? '--'}
                        </div>
                    </div>
                </div>
            </Card>
        );
    }

    return (
        <Card
            className="shadow-sm relative group"
        >
            <CardContent className="p-3 flex items-center gap-3">
                <div className={`p-1.5 rounded-lg ${style.iconBg}`}>
                    <Icon className={`h-4 w-4 ${style.iconColor}`} />
                </div>
                <div>
                    <p className="text-xs font-medium text-muted-foreground">
                        {t(name)}
                    </p>
                    <h3 className="text-xl font-bold">{widget.value ?? '--'}</h3>
                </div>
            </CardContent>
        </Card>
    );
};
