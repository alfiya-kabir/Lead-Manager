import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Input,
  Button,
  Label
} from '@/components/ui';

interface IFrameEmbedTabProps {
  formId: number | undefined;
  tenantId: string;
}

export const IFrameEmbedTab: React.FC<IFrameEmbedTabProps> = ({ formId, tenantId }) => {
  const { t } = useTranslation('modules');
  const [width, setWidth] = useState('100%');
  const [height, setHeight] = useState('600');
  const [autoResize, setAutoResize] = useState(true);
  const [showBorder, setShowBorder] = useState(false);
  const [enableScrolling, setEnableScrolling] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const iframeCode = `<!-- Lead Manager iFrame Embed -->
<iframe
    src="https://forms.leadmanager.com/iframe/${formId}?tenant=${tenantId}"
    width="${width}"
    height="${height}"
    frameborder="${showBorder ? '1' : '0'}"
    scrolling="${enableScrolling ? 'yes' : 'no'}"
    style="border: none; max-width: 100%;"
    title="Contact Us Form"
    allow="geolocation; microphone; camera">
</iframe>`;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Info Box */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-r-md p-4">
        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">🖼️ iFrame Embed</h4>
        <p className="text-sm text-blue-700 dark:text-blue-300">
          iFrame embedding provides complete isolation from your website's styles and scripts.
          Best for maximum compatibility and security.
        </p>
      </div>

      {/* Configuration */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-foreground">Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="block text-sm text-foreground mb-2">Width</Label>
            <Select value={width} onValueChange={setWidth}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select width" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="100%">100% (Responsive)</SelectItem>
                <SelectItem value="600px">600px (Fixed)</SelectItem>
                <SelectItem value="800px">800px (Fixed)</SelectItem>
                <SelectItem value="1000px">1000px (Fixed)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="block text-sm text-foreground mb-2">Height</Label>
            <Select value={height} onValueChange={setHeight}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select height" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="600">Auto (Dynamic Resize)</SelectItem>
                <SelectItem value="400">400px (Fixed)</SelectItem>
                <SelectItem value="600">600px (Fixed)</SelectItem>
                <SelectItem value="800">800px (Fixed)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* iFrame Options */}
      {/* <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground">iFrame Options</h3>
        {[
          { label: 'Auto-Resize Height', desc: 'Automatically adjust iframe height based on form content', state: autoResize, setState: setAutoResize },
          { label: 'Scrolling', desc: 'Enable scrolling if form content exceeds height', state: enableScrolling, setState: setEnableScrolling },
          { label: 'Show Border', desc: 'Display iframe border (not recommended)', state: showBorder, setState: setShowBorder },
        ].map((option, index) => (
          <div key={index} className="flex items-center justify-between p-4 bg-muted rounded-md">
            <div>
              <p className="font-medium text-foreground">{option.label}</p>
              <p className="text-sm text-muted-foreground">{option.desc}</p>
            </div>
            <Switch
              checked={option.state}
              onCheckedChange={option.setState}
            />
          </div>
        ))}
      </div> */}

      {/* Generated Code */}
      <div className="space-y-4">

        {/* Header Row */}
        <div className="flex justify-between items-center mb-1">

          {/* Show title only when code is visible */}
          <div className="text-sm font-medium text-foreground">
            {showCode && "Generated iFrame Embed Code"}
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowCode(!showCode)}
              variant="outline"
              size="sm"
              className="border-purple-600 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20"
            >
              {showCode ? '🙈 Hide Code' : '⚡ Generate Code'}
            </Button>

            {showCode && (
              <Button
                onClick={() => handleCopyCode(iframeCode)}
                variant="secondary"
                size="sm"
                className={
                  copied
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-800 text-white hover:bg-gray-900"
                }
              >
                {copied ? '✅ Copied!' : '📋 Copy iFrame Code'}
              </Button>
            )}
          </div>
        </div>

        {/* Code Section */}
        {showCode && (
          <div className="space-y-4">
            <div className="space-y-2">

              <div className="bg-gray-900 text-gray-300 rounded-lg p-4 font-mono text-sm overflow-x-auto border border-input">
                <pre className="whitespace-pre-wrap">{iframeCode}</pre>
              </div>

              {/* Hint */}
              <p className="text-xs text-muted-foreground mt-2">
                👉 Copy this iFrame code and paste it inside the{" "}
                <code className="bg-muted px-1 rounded">&lt;body&gt;</code>{" "}
                section of your website where you want the form to appear.
              </p>

            </div>
          </div>
        )}

      </div>

      {/* Preview */}
      {/* <div>
        <h3 className="text-sm font-medium text-foreground mb-3">Live Preview</h3>
        <div className="border-2 border-dashed border-border rounded-md p-6 text-center">
          <div className="max-w-2xl mx-auto bg-background border border-border rounded-md p-6 shadow-sm">
            <h4 className="font-semibold text-foreground mb-2">Example: Your website with embedded iframe</h4>
            <div className="bg-muted p-4 rounded-md text-left">
              <h3 className="text-lg font-medium text-foreground mb-3">Contact Us Form</h3>
              <p className="text-muted-foreground text-sm mb-4">This form is embedded via iFrame</p>
              <div className="space-y-4">
                <div>
                  <Label className="mb-1 block">Full Name *</Label>
                  <Input
                    type="text"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Email *</Label>
                  <Input
                    type="email"
                    placeholder="your.email@example.com"
                  />
                </div>
                <Button type='submit' className="mt-2 w-full">
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div> */}
    </div>
  );
};
