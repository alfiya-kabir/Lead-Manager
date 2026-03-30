import React from 'react';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import { cn } from '@/lib/utils';
import { TriangleAlert } from 'lucide-react';
import type { formStyle } from '@/types/form-builder';

interface TermsFieldProps {
  id: string | number;
  label?: string;
  linkUrl?: string;
  formStyles?: formStyle;
}

const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const TermsField: React.FC<TermsFieldProps> = ({
  id,
  label,
  linkUrl,
  formStyles
}) => {
  const isUrlProvided = !!linkUrl && linkUrl.trim() !== '';
  const isUrlValid = isUrlProvided ? isValidUrl(linkUrl) : true;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Checkbox id={`terms-${id}`} className="mt-0" />
        <Label 
          htmlFor={`terms-${id}`} 
          className="text-sm font-normal cursor-pointer"
          style={{ color: formStyles?.textPrimaryColor }}
        >
          {label || "I agree to the Terms and Conditions"}
        </Label>
      </div>

      {isUrlProvided && (
        <div className="pl-6">
          {isUrlValid ? (
            <a 
              href={linkUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline"
            >
              View Terms & Conditions
            </a>
          ) : (
            <div className="flex items-center gap-1.5 text-[10px] text-destructive italic font-medium">
              <TriangleAlert size={12} />
              <span>Invalid URL provided</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
