import React, { useState } from 'react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

interface CopyButtonProps {
  textToCopy: string;
  label?: string;
  successLabel?: string;
  className?: string;
  variant?: 'secondary' | 'ghost' | 'outline' | 'default';
  size?: 'sm' | 'default' | 'icon';
}

const CopyButton: React.FC<CopyButtonProps> = ({
  textToCopy,
  label = 'Copy',
  successLabel = 'Copied!',
  className,
  variant = 'secondary',
  size = 'sm',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  return (
    <Button
      onClick={handleCopy}
      variant={variant}
      size={size}
      className={cn(
        className,
        copied && variant === 'secondary'
          ? 'bg-green-600 text-white hover:bg-green-700'
          : ''
      )}
    >
      {copied ? `✅ ${successLabel}` : `📋 ${label}`}
    </Button>
  );
};

export default CopyButton;
