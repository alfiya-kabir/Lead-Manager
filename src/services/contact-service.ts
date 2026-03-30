import { apiClient } from '@/lib/api-client';
import type { BulkUploadViewResponse, Contact, ContactSearchParams, ContactsResponse, ValidationResponse } from '@/types/contact-types';

const CONTACT_BASE_PATH = '/api/v1/contacts';

export default class ContactService {

  static async getContacts(params: ContactSearchParams = {}): Promise<ContactsResponse['data']> {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });

    const url = `${CONTACT_BASE_PATH}/list?${searchParams.toString()}`;

    const response = await apiClient.get<ContactsResponse['data']>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch contacts');
    }
    return response.data;
  }

  static async getContactFormTemplate(): Promise<any> {
    const url = `${CONTACT_BASE_PATH}/template`;
    const response = await apiClient.get<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch contact form template');
    }
    return response.data.data;
  }

  static async saveContactFormTemplate(payload: { dynamicFields: any[] }): Promise<any> {
    const url = `${CONTACT_BASE_PATH}/template`;
    const response = await apiClient.post<any>(url, payload);
    if (!response.success) {
      throw new Error(response.message || 'Failed to save contact form template');
    }
    return response.data;
  }


  static async updateContactFormTemplate(id: number, payload: any): Promise<any> {
    const url = `${CONTACT_BASE_PATH}/template/${id}`;
    const response = await apiClient.put<any>(url, payload);
    if (!response.success) {
      throw new Error(response.message || 'Failed to update contact form template');
    }
    return response.data;
  }

  static async deleteContactFormTemplate(id: number): Promise<any> {
    const url = `${CONTACT_BASE_PATH}/template/${id}`;
    const response = await apiClient.delete<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete contact form template');
    }
    return response.data;
  }

  static async previewContactFormTemplate(payload: { dynamicFields: any[] }): Promise<any> {
    const url = `${CONTACT_BASE_PATH}/template/preview`;
    const response = await apiClient.post<any>(url, payload);
    if (!response.success) {
      throw new Error(response.message || 'Failed to preview contact form template');
    }
    return response.data;
  }

static async getContactById(id: number): Promise<Contact> {
  const url = `${CONTACT_BASE_PATH}/${id}`;
  const response = await apiClient.get<Contact>(url);
  if (!response.success) {
    throw new Error(response.message || 'Failed to fetch contact');
  }
  return response.data;
}

static async createContact(contactData: Omit<Contact, 'id' | 'active' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>): Promise<Contact> {
  const url = `${CONTACT_BASE_PATH}/create`;
  const response = await apiClient.post<Contact>(url, contactData);
  if (!response.success) {
    throw new Error(response.message || 'Failed to create contact');
  }
  return response.data;
}

static async updateContact(id: number, contactData: Omit<Contact, 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>): Promise<Contact> {
  const url = `${CONTACT_BASE_PATH}/update/${id}`;
  const response = await apiClient.put<Contact>(url, contactData);
  if (!response.success) {
    throw new Error(response.message || 'Failed to update contact');
  }
  return response.data;
}

static async deleteContact(id: number): Promise<any> {
  const url = `${CONTACT_BASE_PATH}/${id}`;
  const response = await apiClient.delete<any>(url);
  if (!response.success) {
    throw new Error(response.message || 'Failed to delete contact');
  }
  return response.data;
}

  static async downloadTemplate(fileType: 'EXCEL' | 'CSV') {
    const url = `${CONTACT_BASE_PATH}/template/download/${fileType}`;
    const response = await apiClient.get<any>(url);

    if (!response.success) {
      throw new Error(
        response.message || 'Failed to download contact template',
      );
    }

    return response;
  }

  static async startBulkUpload(file: File) {
    const fileExtension = file.name.split('.').pop()?.toUpperCase();
    let fileType: 'EXCEL' | 'CSV' = 'EXCEL'; // default
    if (fileExtension === 'CSV') {
      fileType = 'CSV';
    } else if (fileExtension === 'XLSX') {
      fileType = 'EXCEL';
    }

    const url = `${CONTACT_BASE_PATH}/bulk-upload/${fileType}/false`;
    const formData = new FormData();
    formData.append('file', file, file.name);

    const response = await apiClient.post(url, formData);
    return response;
  }

  static async getBulkUploadStatus(batchNumber: string) {
    const url = `${CONTACT_BASE_PATH}/bulk-upload/status/${batchNumber}`;
    const response = await apiClient.get<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bulk upload status');
    }
    return response.data;
  }

  static async getBulkUploadReport(
    batchNumber: string,
    pageNumber: number,
    pageSize: number,
    status?: 'accepted' | 'rejected',
  ): Promise<ValidationResponse> {
    const searchParams = new URLSearchParams({
      pageNumber: String(pageNumber),
      pageSize: String(pageSize),
    });
    if (status) {
      searchParams.append('status', status);
    }
    const url = `${CONTACT_BASE_PATH}/bulk-upload/report/${
      batchNumber
    }?${searchParams.toString()}`;
    const response = await apiClient.get<ValidationResponse>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bulk upload report');
    }
    return response.data;
  }

  // static async saveValidatedContacts(batchNumber: string, fileType: 'EXCEL' | 'CSV') {
  //     const url = `${CONTACT_BASE_PATH}/bulk-upload/${fileType}/true?batchNumber=${batchNumber}`;
  //     const response = await apiClient.post(url);
  //     return response.data;
  // }

  static async confirmBulkUpload(
    batchNumber: string,
    fileType: 'EXCEL' | 'CSV',
  ) {
    const url = `${CONTACT_BASE_PATH}/bulk-upload/${fileType}/true?batchNumber=${batchNumber}`;
    const response = await apiClient.post(url);
    return response;
  }

  static async cancelBulkUpload(
    batchNumber: string,
    fileType: 'EXCEL' | 'CSV',
  ) {
    const url = `${CONTACT_BASE_PATH}/bulk-upload/cancel/${batchNumber}`;
    const response = await apiClient.delete(url);
    return response.data;
  }

  static async getContactViewById(id: number): Promise<any> {
    const url = `${CONTACT_BASE_PATH}/view/${id}`;
    const response = await apiClient.get<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch contact view');
    }
    return response.data;
  }

  static async getBulkUploadView(id: number): Promise<BulkUploadViewResponse> {
    const url = `${CONTACT_BASE_PATH}/bulk-upload/view/${id}`;
    const response = await apiClient.get<any>(url);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch bulk upload view');
    }
    return response.data;
  }

  static async getExistingContact(email: string, phoneNumber: string): Promise<any> {
    const url = `${CONTACT_BASE_PATH}/get/existing`;
    const response = await apiClient.post<any>(url, {
      email,
      phoneNumber
    });
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch existing contact');
    }
    return response.data;
  }
}