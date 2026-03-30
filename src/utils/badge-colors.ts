// Badge color mappings for consistent UI across the application
export const USER_TYPE_COLORS: { [key: string]: string } = {
  'CUSTOMER': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  'PROSPECTS': 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
  'PARTNER': 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
  'OTHERS': 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
};

export const STATUS_COLORS: { [key: string]: string } = {
  active: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
  inactive: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800',
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
  deleted: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  archived: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',

  // New statuses
  new: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
  contacted: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
  converted: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  published: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
  draft: 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

// Color palette for dynamic tags (when specific color mapping isn't available)
export const DYNAMIC_COLOR_PALETTE = [
  'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
  'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800',
  'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800',
  'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900/20 dark:text-pink-400 dark:border-pink-800',
  'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
  'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
  'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/20 dark:text-teal-400 dark:border-teal-800',
  'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800',
];

// Function to get color hash for dynamic values
export const getColorForValue = (value: string, palette = DYNAMIC_COLOR_PALETTE): string => {
  if (!value) return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-400 dark:text-gray-300 dark:border-gray-700';
  
  // Check for specific user type mappings first
  const specificColor = USER_TYPE_COLORS[value.toUpperCase()];
  if (specificColor) {
    return specificColor;
  }
  
  // Check for status mappings
  const statusColor = STATUS_COLORS[value.toLowerCase()];
  if (statusColor) {
    return statusColor;
  }
  
  // Use hash-based color from palette for other values
  const hash = value
    .split('')
    .reduce((acc, char) => char.charCodeAt(0) + acc, 0);
  return palette[hash % palette.length];
};

// Function to get user type specific color
export const getUserTypeColor = (userType: string): string => {
  return USER_TYPE_COLORS[userType.toUpperCase()] || 
         getColorForValue(userType);
};

// Function to get status specific color
export const getStatusColor = (status: string): string => {
  return STATUS_COLORS[status.toLowerCase()] || 
         getColorForValue(status);
};