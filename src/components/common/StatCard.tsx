/**
 * StatCard Component
 *
 * A reusable component that displays a single statistic card with an icon,
 * title, and value. Designed for consistent display of key metrics across
 * different sections of the application.
 *
 * This component was created to eliminate code duplication of stat card
 * patterns found across multiple components in the application.
 *
 * Usage:
 * - title: The label for the statistic (e.g., "Total Contacts")
 * - value: The numeric or string value to display
 * - icon: A Lucide icon to visually represent the stat
 * - iconBg: Background styling class for the icon container
 * - iconColor: Text color class for the icon
 */
import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { type LucideIcon } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, iconBg, iconColor }) => {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-4">
        <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm text-gray-400">{title}</div>
          <div className="text-2xl font-bold text-foreground">{value}</div>
        </div>
      </div>
    </Card>
  );
};

export default StatCard;