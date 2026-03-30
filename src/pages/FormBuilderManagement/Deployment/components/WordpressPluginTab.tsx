import React from 'react';
import { Button } from '@/components/ui';

export const WordpressPluginTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-r-md p-4">
        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">🔌 WordPress Plugin</h4>
        <p className="text-sm text-blue-700 dark:text-blue-300">
          Install our WordPress plugin to easily integrate with Contact Form 7,
          Gravity Forms, WPForms, and Ninja Forms.
        </p>
      </div>

      <div>
        <h3 className="text-sm font-medium text-foreground mb-3">Installation Steps</h3>
        <ol className="list-decimal list-inside space-y-2 text-foreground">
          <li>Download the Lead Manager WordPress plugin</li>
          <li>Upload to your WordPress site (Plugins → Add New → Upload)</li>
          <li>Activate the plugin</li>
          <li>Navigate to Lead Manager Settings</li>
          <li>Enter your API Key and configure form mappings</li>
        </ol>
      </div>

      <div className="text-center pt-8">
        <Button variant="default" size="lg">
          📥 Download WordPress Plugin
        </Button>
        <p className="text-muted-foreground text-sm mt-3">Version 1.2.3 • Compatible with WordPress 5.0+</p>
      </div>
    </div>
  );
};
