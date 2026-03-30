import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming cn utility is available for classnames

interface PreferenceCardProps {
    title: string;
    description?: string;
    icon: React.ElementType;
    status?: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
    collapsible?: boolean;
    disabled?: boolean; // Add disabled prop
}

export const PreferenceCard: React.FC<PreferenceCardProps> = ({
    title,
    description,
    icon: Icon,
    status = 'Active',
    children,
    defaultOpen = false,
    collapsible = true,
    disabled = false, // Default to false
}) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    useEffect(() => {
        if (disabled) {
            setIsOpen(false); // Close the card if it becomes disabled
        }
    }, [disabled]);

    const handleToggle = () => {
        if (collapsible && !disabled) { // Prevent toggling if disabled
            setIsOpen(!isOpen);
        }
    };

    return (
        <div className={cn(
            "border border-gray-100 dark:border-gray-800 rounded-lg mb-4",
            disabled && "opacity-50 cursor-not-allowed" // Apply disabled styles
        )}>
            <div
                className={cn(
                    "flex items-center justify-between p-4",
                    collapsible && !disabled && 'cursor-pointer hover:bg-muted/50 transition-colors', // Apply hover only if not disabled
                    disabled && 'pointer-events-none' // Prevent pointer events when disabled
                )}
                onClick={handleToggle}
            >
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                        <Icon className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-medium text-base">{title}</h3>
                        {description && <p className="text-xs text-muted-foreground">{description}</p>}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                        {status}
                    </span>
                    {collapsible && (
                        isOpen ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                </div>
            </div>
            {isOpen && (
                <div className="border-t bg-muted/20 p-4 animate-in fade-in slide-in-from-top-1 duration-200">
                    <div>
                        {children}
                    </div>
                </div>
            )}
        </div>
    );
};
