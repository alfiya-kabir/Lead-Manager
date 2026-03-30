
export interface EmailConfig {
  id: number;
  fromEmailId: string;
  alternativeEmailId?: string;
  userId: number;
  tenantId?: number;
  status: string;
  createdBy: number;
  updatedBy: number;
  createdAt: string;
  updatedAt: string;
  fromEmailIdPassword?: string;
}

export interface EmailConfigPayload {
  fromEmailId: string;
  fromEmailPassword?: string;
  alternativeEmailId?: string;
  alternativeEmailPassword?: string;
  userId?: number;
  tenantId?: number;
}