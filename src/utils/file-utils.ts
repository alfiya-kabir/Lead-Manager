import { useState, useEffect } from 'react';
import LeadsService from '@/services/leads-service';

type ToastFunction = (message: string, ...rest: any[]) => void;

interface DownloadData {
  fileName: string;
  downloadPath: string;
}

interface ApiResponse {
  data?: DownloadData;
  fileName?: string;
  downloadPath?: string;
  message?: string;
}

type ApiDownloadFunction = (...args: any[]) => Promise<ApiResponse>;

// Separated loading states for template and data downloads as both can occur simultaneously
// Global loading state to track template downloads
const templateDownloadState = {
  isLoading: false,
  subscribers: [] as Array<(isLoading: boolean) => void>
};

// Global loading state to track data downloads (leads, contacts, etc.)
const dataDownloadState = {
  isLoading: false,
  subscribers: [] as Array<(isLoading: boolean) => void>
};

// Function to subscribe to template download loading state changes
export const subscribeToTemplateDownloadState = (callback: (isLoading: boolean) => void) => {
  templateDownloadState.subscribers.push(callback);
  // Return unsubscribe function
  return () => {
    templateDownloadState.subscribers = templateDownloadState.subscribers.filter(sub => sub !== callback);
  };
};

// Function to subscribe to data download loading state changes
export const subscribeToDataDownloadState = (callback: (isLoading: boolean) => void) => {
  dataDownloadState.subscribers.push(callback);
  // Return unsubscribe function
  return () => {
    dataDownloadState.subscribers = dataDownloadState.subscribers.filter(sub => sub !== callback);
  };
};

// Function to get current template download loading state
export const getTemplateDownloadState = (): boolean => {
  return templateDownloadState.isLoading;
};

// Function to get current data download loading state
export const getDataDownloadState = (): boolean => {
  return dataDownloadState.isLoading;
};

// Function to update template download loading state and notify subscribers
const setTemplateDownloadState = (isLoading: boolean) => {
  templateDownloadState.isLoading = isLoading;
  templateDownloadState.subscribers.forEach(callback => callback(isLoading));
};

// Function to update data download loading state and notify subscribers
const setDataDownloadState = (isLoading: boolean) => {
  dataDownloadState.isLoading = isLoading;
  dataDownloadState.subscribers.forEach(callback => callback(isLoading));
};

// React hook to use template download loading state
export const useTemplateDownloadState = (): boolean => {
  const [isLoading, setIsLoading] = useState(templateDownloadState.isLoading);

  useEffect(() => {
    const unsubscribe = subscribeToTemplateDownloadState(setIsLoading);
    return unsubscribe;
  }, []);

  return isLoading;
};

// React hook to use data download loading state
export const useDataDownloadState = (): boolean => {
  const [isLoading, setIsLoading] = useState(dataDownloadState.isLoading);

  useEffect(() => {
    const unsubscribe = subscribeToDataDownloadState(setIsLoading);
    return unsubscribe;
  }, []);

  return isLoading;
};

export const handleDownload = async (
  apiFunction: ApiDownloadFunction,
  apiParams: any[],
  showSuccess: ToastFunction,
  showError: ToastFunction,
  successMessage = 'Template downloaded successfully.',
  errorMessage = 'Failed to download template.',
  useDataDownloadState = false // Flag to determine which loading state to use
) => {
  try {
    if (useDataDownloadState) {
      setDataDownloadState(true);
    } else {
      setTemplateDownloadState(true);
    }

    const response = await apiFunction(...apiParams);
    const downloadData = response.data || response;

    if (!downloadData.fileName || !downloadData.downloadPath) {
      showError(response.message || errorMessage);
      return;
    }
    // Fetch the actual file as blob with proper auth
    const fileUrl = `${window.location.origin}/${downloadData.downloadPath}`;

    const fileResponse = await fetch(fileUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
      },
    });

    if (!fileResponse.ok) {
      throw new Error(`Failed to download file: ${fileResponse.statusText}`);
    }

    // Convert to blob and download
    const blob = await fileResponse.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = downloadData.fileName;
    document.body.appendChild(link);
    link.click();

    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    showSuccess(successMessage);
  } catch (error) {
    showError(error instanceof Error ? error.message : errorMessage);
  } finally {
    if (useDataDownloadState) {
      setDataDownloadState(false);
    } else {
      setTemplateDownloadState(false);
    }
  }
};

export const handleDownloadTemplate = async (
  apiFunction: ApiDownloadFunction,
  apiParams: any[],
  showSuccess: ToastFunction,
  showError: ToastFunction,
) => {
  try {
    setTemplateDownloadState(true);
    await handleDownload(
      apiFunction,
      apiParams,
      showSuccess,
      showError,
    );
  } finally {
    setTemplateDownloadState(false);
  }
};
