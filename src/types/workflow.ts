export interface WorkflowListItem {
    id: string;
    name: string;
    description: string;
    status: 'ACTIVE' | 'DRAFT' | 'INACTIVE' | 'ARCHIVED';
    createdByName: string;
    managedByName: string;
    nodesCount: number;
    category: string;
    createdAt: string;
    applications: string;
    createdBy: string;
}

export interface WorkflowCardData {
    totalCount: number;
    activeCounts: number;
    draftCounts: number;
    completionRate: number;
}

export interface WorkflowListResponse {
    content: WorkflowListItem[];
    totalElements: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
    cardData: WorkflowCardData;
}
