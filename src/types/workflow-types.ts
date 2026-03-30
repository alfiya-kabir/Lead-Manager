export interface WorkflowTrigger {
  id: number;
  name: string;
  key: string;
  description: string;
  isPropertyEnable: boolean;
}

export interface PaginatedData<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
}

export interface WorkflowAction {
  id: number;
  name: string;
  key: string;
  description: string;
  isPropertyEnable: boolean;
}

export interface BackendUIMetadata {
  nodes: any[];
  edges: any[];
  name?: string;
}

export interface BackendWorkflow {
  id: number;
  name: string;
  description: string;
  status: string;
  version: number;
  trigger: any;
  steps: any[];
  uiMetadata: BackendUIMetadata;
  [key: string]: any;
}
