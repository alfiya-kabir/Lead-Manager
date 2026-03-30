import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';

interface JavaScriptEmbedTabProps {
  formId: number | undefined;
  tenantId: string;
}

export const JavaScriptEmbedTab: React.FC<JavaScriptEmbedTabProps> = ({ formId, tenantId }) => {
  const { t } = useTranslation('modules');
  const [selectedEmbedType, setSelectedEmbedType] = useState<'inline' | 'popup' | 'slide-in'>('inline');
  const [width, setWidth] = useState('100%');
  const [triggerEvent, setTriggerEvent] = useState('On Page Load');
  const [buttonName, setButtonName] = useState('Open Form');
  const [showCode, setShowCode] = useState(false);

  const embedTypes = [
    { id: 'inline', icon: '📄', title: t('formBuilder.deployment.javascriptEmbed.inline'), desc: t('formBuilder.deployment.javascriptEmbed.inlineDesc') },
    { id: 'popup', icon: '🪟', title: t('formBuilder.deployment.javascriptEmbed.popup'), desc: t('formBuilder.deployment.javascriptEmbed.popupDesc') },
    { id: 'slide-in', icon: '📱', title: t('formBuilder.deployment.javascriptEmbed.slideIn'), desc: t('formBuilder.deployment.javascriptEmbed.slideInDesc') },
  ];

  const scriptTag = `<script src="https://forms.leadmanager.com/embed.js"
        data-form-id="${formId}"
        data-tenant-id="${tenantId}"
        data-mode="${selectedEmbedType}"
        data-width="${width}"
        ${(selectedEmbedType === 'popup' || selectedEmbedType === 'slide-in') ? `data-trigger="${triggerEvent}"` : ''}
        ${(selectedEmbedType === 'popup' || selectedEmbedType === 'slide-in') && triggerEvent === 'On Button Click' ? `data-button-text="${buttonName}"` : ''}
        async></script>`;

  const containerDiv = `<div id="leadmanager-form-${formId}"></div>`;

  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedDiv, setCopiedDiv] = useState(false);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(scriptTag);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleCopyDiv = () => {
    navigator.clipboard.writeText(containerDiv);
    setCopiedDiv(true);
    setTimeout(() => setCopiedDiv(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Embed Options */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">{t('formBuilder.deployment.javascriptEmbed.embedType')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {embedTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedEmbedType(type.id as any)}
              className={`p-5 border rounded-lg text-center transition-all ${selectedEmbedType === type.id
                ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20'
                : 'border-input hover:border-purple-300'
                }`}
            >
              <div className="text-3xl mb-3">{type.icon}</div>
              <h4 className="font-semibold text-foreground mb-1">{type.title}</h4>
              <p className="text-sm text-muted-foreground">{type.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Configuration */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-foreground">{t('formBuilder.deployment.javascriptEmbed.configuration')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-foreground mb-2">{t('formBuilder.deployment.javascriptEmbed.width')}</label>
            <Select value={width} onValueChange={setWidth}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('formBuilder.deployment.javascriptEmbed.width')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="100%">{t('formBuilder.deployment.javascriptEmbed.responsive')}</SelectItem>
                <SelectItem value="600px">{t('formBuilder.deployment.javascriptEmbed.fixed600')}</SelectItem>
                <SelectItem value="800px">{t('formBuilder.deployment.javascriptEmbed.fixed800')}</SelectItem>
                <SelectItem value="Custom">{t('formBuilder.deployment.javascriptEmbed.custom')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm text-foreground mb-2">{t('formBuilder.deployment.javascriptEmbed.triggerEvent')}</label>
            <Select
              value={triggerEvent}
              onValueChange={setTriggerEvent}
              disabled={selectedEmbedType === 'inline'}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('formBuilder.deployment.javascriptEmbed.triggerEvent')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="On Page Load">{t('formBuilder.deployment.javascriptEmbed.onPageLoad')}</SelectItem>
                <SelectItem value="On Button Click">{t('formBuilder.deployment.javascriptEmbed.onButtonClick')}</SelectItem>
                <SelectItem value="On Scroll (50%)">{t('formBuilder.deployment.javascriptEmbed.onScroll')}</SelectItem>
                <SelectItem value="After Delay (5s)">{t('formBuilder.deployment.javascriptEmbed.afterDelay')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {(selectedEmbedType === 'popup' || selectedEmbedType === 'slide-in') && triggerEvent === 'On Button Click' && (
            <div className="md:col-span-2">
              <Label htmlFor="button-name" className="block text-sm font-medium text-foreground mb-2">
                {t('formBuilder.deployment.javascriptEmbed.buttonName')}
              </Label>
              <Input
                id="button-name"
                value={buttonName}
                onChange={(e) => setButtonName(e.target.value)}
                placeholder={t('formBuilder.deployment.javascriptEmbed.buttonTextPlaceholder')}
                className="max-w-md"
              />
            </div>
          )}
        </div>
      </div>

      {/* Generated Code */}
      <div className="space-y-4">

        {/* Header Row */}
        <div className="flex justify-between items-center mb-1">

          {/* Show header text only when code is visible */}
          <div className="text-sm font-medium text-foreground">
            {showCode && t('formBuilder.deployment.javascriptEmbed.generatedCode')}
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowCode(!showCode)}
              variant="outline"
              size="sm"
              className="border-purple-600 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20"
            >
              {showCode ? t('formBuilder.deployment.javascriptEmbed.hideCode') : t('formBuilder.deployment.javascriptEmbed.generateCode')}
            </Button>

            {showCode && (
              <Button
                onClick={handleCopyScript}
                variant="secondary"
                size="sm"
                className={
                  copiedScript
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-800 text-white hover:bg-gray-900"
                }
              >
                {copiedScript ? t('formBuilder.deployment.javascriptEmbed.copied') : t('formBuilder.deployment.javascriptEmbed.copyScript')}
              </Button>
            )}
          </div>
        </div>

        {/* Code Section */}
        {showCode && (
          <div className="space-y-2">

            {/* Script Block */}
            <div className="space-y-2">
              <div className="bg-gray-900 text-gray-300 rounded-lg p-4 font-mono text-sm overflow-x-auto border border-input">
                <pre className="whitespace-pre-wrap">{scriptTag}</pre>
              </div>

              {/* Hint */}
              <p className="text-xs text-muted-foreground">
                👉 {t('formBuilder.deployment.javascriptEmbed.scriptNote')}{" "}
                <code className="bg-muted px-1 rounded">&lt;head&gt;</code>{" "}
                {t('formBuilder.deployment.javascriptEmbed.containerNote')}
              </p>
            </div>

            {/* Container Section */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div className="text-sm font-medium text-foreground">
                  {t('formBuilder.deployment.javascriptEmbed.containerSection')}
                </div>

                <Button
                  onClick={handleCopyDiv}
                  variant="secondary"
                  size="sm"
                  className={
                    copiedDiv
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-gray-800 text-white hover:bg-gray-900"
                  }
                >
                  {copiedDiv ? t('formBuilder.deployment.javascriptEmbed.copied') : t('formBuilder.deployment.javascriptEmbed.copyDiv')}
                </Button>
              </div>

              <div className="bg-gray-900 text-gray-300 rounded-lg p-4 font-mono text-sm overflow-x-auto border border-input">
                <pre className="whitespace-pre-wrap">{containerDiv}</pre>
              </div>

              {/* Hint */}
              <p className="text-xs text-muted-foreground">
                👉 {t('formBuilder.deployment.javascriptEmbed.scriptNote')}{" "}
                <code className="bg-muted px-1 rounded">&lt;body&gt;</code>{" "}
                {t('formBuilder.deployment.javascriptEmbed.containerNote')}
              </p>
            </div>

          </div>
        )}
      </div>


    </div>
  );
};
