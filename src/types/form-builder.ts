export interface FormBuilderField {
  id: string | number;   // unique id for the draggable field instance
  label: string;
  placeholder?: string;
  type: string;
  required?: boolean;
  helpText?: string | null;
  isSelected: boolean;
  options?: { label: string; value: string }[];
  content?: string; // For Rich Text/Heading
  layout?: {
    width: '50%' | '100%';
  };
  readOnly?: boolean;
  hidden?: boolean;
  linkUrl?: string;
  configId?: string | number;   // reference to the field config id for fetching properties coming from API
  fieldsId?: string | number;   // database id for the field instance (only for existing fields)
  enableValidation?: boolean;
  minLength?: number;
  maxLength?: number;
  defaultValue?: string;
  properties?: FieldProperty[]; // Optional: stored properties from API in edit mode
}

export interface KeyValue {
  key: string;
  value: string;
}

// Form Details Edit GET API response structure
  export interface FormDetailsData {
    title: string;
    description: string;
    successMessage: string;
    formStyle: formStyle;
    fields: ApiField[];
    sortOrder: number;
  }
  export interface formStyle {
      backgroundColor: string;
      textPrimaryColor: string;
      textSecondaryColor: string;
      buttonBgColor: string;
  };
  export interface ApiField {
    fieldsId: string;
    type: string;
    properties?: FieldProperty[];
  }

export interface FieldConfig {
  id: string;
  type: string;
  name: string;
  iconKey: string;
  description: string;
  sortOrder: number;
}

export interface FieldCategory {
  categoryName: string;
  title: string;
  fields: FieldConfig[];
}

export interface FieldPropertyOption {
  key: string;
  displayName: string;
}

export interface FieldProperty {
  key: string;
  type: string; // 'text', 'boolean', 'tab', etc.
  label: string;
  value: any;
  options?: FieldPropertyOption[];
  sortOrder: number;
  dependsOn?: string;
  infoText?: string;
}

export interface FormSearchRequest {
  page?: number;
  size?: number;
  search?: string;
  status?: string;
  sortDir?: string;
}

export interface FormListItem {
  id: number;
  formUuid?: string;
  title: string;
  description: string;
  active: boolean;
  status: string;
  createdByName: string;
  managedByName: string;
  totalSubmissions: number;
  fieldsCount: number;
}

export interface FormCardData {
  activeCounts: number;
  totalCount: number;
  draftCounts: number;
  completionRate: number;
  totalSubmissions: number;
}

export interface FormListResponse {
  content: FormListItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
  cardData: FormCardData;
}

export interface DropdownValue {
  key: string;
  value: { label: string; value: string }[];
}

// REST API Configuration response structure
export interface RestApiConfig {
  url: string;
  payload: KeyValue[];
  dropdownValues: DropdownValue[];
  requiredFields: string[];
  hidden?: string[];
  readOnly?: string[];
}

export interface GetFileUrlResponse {
    htmlDownloadPath?: string;
    htmlFileName?: string;
}
