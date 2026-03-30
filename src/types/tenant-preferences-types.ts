export interface Widget {
    code: string;
    displayName: string;
}

export interface ListPreference {
    id?: number;
    fieldName: string;
    fieldId?: number;
    sortOrder: number;
}

export interface CardPreference {
    fieldName: string;
    sortOrder: number;
    fieldType: string;
}

export interface SourceTypePreference {
    code: string;
    displayName: string;
    sortOrder: number;
}

export interface SubscriberPreferences {
    id: number;
    tenantId: number;
    templateId: number;
    pageSize: number;
    sourceType: SourceTypePreference[];
    module: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
    listPreferences: ListPreference[];
    cardPreferences: CardPreference[];
}
