import React from 'react';
import type { ActionButtonsProps } from '@/types/lead-types';
import { ActionMenu } from './ActionsMenu';

export const ActionButtons: React.FC<ActionButtonsProps> = (props) => {
  return <ActionMenu {...props} />;
};