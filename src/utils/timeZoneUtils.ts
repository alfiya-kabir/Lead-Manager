import { useAuthStore } from '@/store/auth-store';

/**
 * Formats a date string based on the user's preferred date format.
 * Falls back to 'YYYY-MM-DD' if no format is provided or found in the store.
 */
export const formatDate = (
  dateStr?: string,
  format?: string
) => {
  if (!dateStr) return '-';

  // Use provided format, or fallback to user store format, or defaults
  const userStore = useAuthStore.getState();
  const effectiveFormat = format || userStore.user?.dateFormat || 'DD/MM/YYYY';

  // Extract date part only (prevents timezone and time-string issues)
  // Splits at either 'T' (ISO format) or ' ' (space separator)
  const [datePart] = dateStr.split(/[T\s]/);
  const [year, month, day] = datePart.split('-');

  if (!year || !month || !day) return dateStr;

  switch (effectiveFormat) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;

    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;

    case 'DD-MM-YYYY':
      return `${day}-${month}-${year}`;

    case 'YYYY-MM-DD':
    default:
      return `${year}-${month}-${day}`;
  }
};

/**
 * Formats a time string or full ISO string based on the user's preferred time format.
 * Falls back to 'HH:mm' if no format is provided or found in the store.
 */
export const formatTime = (
  dateStr?: string,
  format?: string
) => {
  if (!dateStr) return '-';

  const userStore = useAuthStore.getState();
  const effectiveFormat = format || userStore.user?.timeFormat || 'HH:mm';

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;

  const pad = (num: number) => num.toString().padStart(2, '0');

  switch (effectiveFormat) {
    case '12':
    case 'hh:mm A':
      return `${pad(hours12)}:${pad(minutes)} ${ampm}`;
    case '24':
    case 'HH:mm':
    default:
      return `${pad(hours)}:${pad(minutes)}`;
  }
};

/**
 * Formats a date-time string combining both date and time preferences.
 */
export const formatDateTime = (
  dateStr?: string,
  dateFormat?: string,
  timeFormat?: string
) => {
  if (!dateStr) return '-';
  
  const date = formatDate(dateStr, dateFormat);
  const time = formatTime(dateStr, timeFormat);
  
  if (date === '-' || time === '-') return '-';
  return `${date} ${time}`;
};
