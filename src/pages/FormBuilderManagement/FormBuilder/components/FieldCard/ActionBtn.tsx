import React from 'react';
import { cn } from '@/lib/utils';
import { Copy, Trash2 } from 'lucide-react';

export const ACTION_BUTTONS = [
  { icon: Copy, title: 'Duplicate', color: 'text-yellow-500 hover:text-yellow-600', action: 'duplicate' },
  { icon: Trash2, title: 'Delete', color: 'text-red-400 hover:text-red-600', action: 'delete' },
];

interface ActionBtnProps {
    icon: React.ComponentType<{ size: number }>;
    title: string;
    color: string;
    onClick?: (e: React.MouseEvent) => void;
}
  
export const ActionBtn = ({ icon: Icon, title, color, onClick }: ActionBtnProps) => (
    <button 
      className={cn(
        "w-7 h-7 flex items-center justify-center bg-background border border-border rounded hover:border-primary/20 hover:bg-primary/10 transition-all shadow-sm",
        color
      )}
      title={title}
      onClick={onClick}
    >
      <Icon size={14} />
    </button>
);
