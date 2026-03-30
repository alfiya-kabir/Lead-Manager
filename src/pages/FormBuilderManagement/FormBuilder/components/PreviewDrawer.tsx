import React, { useMemo } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerBody,
} from '@/components/ui/Drawer';
import { generateFormHTML } from '../utils/formGenerator';
import type { FormBuilderField, formStyle } from '@/types/form-builder';
import { useAuthStore } from '@/store';

interface PreviewDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  fields: FormBuilderField[];
  metadata: {
    title: string;
    description: string;
    thankYouMessage: string;
  };
  styles: formStyle
}

export const PreviewDrawer: React.FC<PreviewDrawerProps> = ({
  isOpen,
  onOpenChange,
  fields,
  metadata,
  styles,

}) => {
  
  // Generate HTML only when the drawer is open or dependencies change
  const htmlContent = useMemo(() => {
    if (!isOpen) return '';
    return generateFormHTML(
      fields,
      metadata.title,
      metadata.description,
      {
        ...styles,
        buttonBgColor: styles.buttonBgColor || '#000000'
      },
      metadata.thankYouMessage,
    );
  }, [isOpen, fields, metadata, styles]);

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerContent side="right" className=" p-0 overflow-hidden w-full min-w-[80vw] bg-gray-100 dark:bg-gray-900">
        <DrawerHeader className="px-6 py-4 flex flex-row items-center justify-between">
          <DrawerTitle>Form Preview</DrawerTitle>
        </DrawerHeader>
        <DrawerBody className="p-5 overflow-hidden ">
          {isOpen && (
            <iframe 
              srcDoc={htmlContent} 
              title="Form Preview"
              className="w-full h-full border-none"
            />
          )}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};
