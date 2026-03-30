export interface DynamicFieldInstance {
  fieldId: number;
  sortOrder: number;
  uiLabel: string;
  value: string;
}

export interface Contact {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  tags?: string | string[]; // Can be a comma-separated string or an array of tags
  address?: string; // Made optional as per API example
  notes?: string;
  sourceType?: string;
  userType?: string;
  templateId?: number;
  active?: boolean;
  dynamicFieldJson?: DynamicFieldInstance[];
  leadCount?: number; // Optional property to track the number of leads associated with this contact
  userId?: number;
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  updatedBy: number;
}

export interface ContactSearchParams {
  page?: number;
  size?: number;
  search?: string;
  sortDir?: 'asc' | 'desc';
  active?: boolean;
  archived?: boolean;
  tag?: string;
}

export interface CardData {
  activeCount: number;
  inactiveCount: number;
  totalCount: number;
  partnerCount: number;
  customerCount: number;
  prospectCount: number;
}

export interface ContactsResponse {
  success: boolean;
  message: string;
  data: {
    content: Contact[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
    hasNext: boolean;
    hasPrevious: boolean;
    cardData: CardData;
  };
  timestamp: string;
}

// Bulk upload steps
export type bulkUploadStep =
  | 'initial'
  | 'uploading'
  | 'polling'
  | 'validationResult'
  | 'saving';

export interface Record {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  tags: string;
  sourceType: string;
  userType: string;
  rowId: number;
  isRejected: boolean;
  rejectedReason: string;
  [key: string]: any;
  isContactExist: boolean
}

export interface ValidationResponse {
  content: Record[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  cardData?: {
    totalAccepted: number;
    totalRejected: number;
  };
  metadata: {
    batchNumber: string;
  };
}

export interface BulkUploadViewResponse {
  success: boolean;
  data: {
    staticFields: { [key: string]: string };
    dynamicFields: { [key: string]: string | boolean };
  };
  timestamp: string;
}

