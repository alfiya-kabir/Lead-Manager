import React from 'react';
import { Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

export const NoPreferenceSetError = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('modules');

  return (
    <div className="pt-16 pb-16 px-4 max-w-4xl mx-auto">
      <div className="p-16 flex flex-col items-center justify-center text-center border-dashed border-2 rounded-[2rem] bg-gradient-to-b from-muted/20 to-transparent border-gray-300 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center text-primary mb-6">
          <Settings className="w-12 h-12 text-primary" />
        </div>
        <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-4">
          {t('preferences.noPreferenceSet')}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 tracking-wide max-w-md mb-8 leading-relaxed">
          {t('preferences.noPreferenceDescription')}
        </p>
        <Button
          onClick={() => navigate('/settings?tab=preferences')}
          className="bg-gradient-to-r from-blue-500 to-purple-600 
                   hover:from-blue-600 hover:to-purple-700 
                   text-white font-medium rounded-md 
                   px-8 py-3 shadow-md hover:shadow-lg transition-all duration-300"
        >
          {t('preferences.additionalConfigurations.button')}
        </Button>
      </div>
    </div>
  );
};
