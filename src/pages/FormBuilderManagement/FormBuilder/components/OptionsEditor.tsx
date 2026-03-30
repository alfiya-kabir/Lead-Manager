import React, { useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Option {
  label: string;
  value: string;
}

interface OptionsEditorProps {
  options: Option[];
  onChange: (options: Option[]) => void;
}

export const OptionsEditor: React.FC<OptionsEditorProps> = ({ options = [], onChange }) => {
  useEffect(() => {
    if (options.length === 0) {
      onChange([{ label: 'Option 1', value: 'Option 1' }]);
    }
  }, [options.length, onChange]);

  const handleAdd = () => {
    const nextIndex = options.length + 1;
    onChange([...options, { label: `Option ${nextIndex}`, value: `Option ${nextIndex}` }]);
  };

  const updateOption = (index: number, labelValue: string) => {
    const newOptions = [...options];
    newOptions[index] = { 
      label: labelValue, 
      value: labelValue // Automatically sync value with label for simplicity unless explicitly specified
    };
    onChange(newOptions);
  };

  const deleteOption = (index: number) => {
    if (options.length <= 1) {
      updateOption(0, '');
      return;
    }
    onChange(options.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Manage Options</span>
      </div>
      
      <div className="space-y-3">
        {options.map((option, index) => (
          <div key={index} className="flex gap-2 group items-center">
            <div className="flex-1">
              <Input 
                placeholder={`Option ${index + 1}`} 
                value={option.label} 
                onChange={(e) => updateOption(index, e.target.value)}
                className="h-9 text-sm bg-background"
              />
            </div>
            
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => deleteOption(index)}
              className={cn(
                "h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0 transition-opacity",
                options.length > 1 ? "opacity-100" : "opacity-0 pointer-events-none group-hover:opacity-50"
              )}
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}

        <Button 
          variant="outline"
          onClick={handleAdd} 
          className="w-full h-9 text-xs gap-2 border-dashed border-primary/40 hover:border-primary/60 hover:bg-primary/5 text-primary"
        >
          <Plus size={14} /> Add Option
        </Button>
      </div>
    </div>
  );
};
