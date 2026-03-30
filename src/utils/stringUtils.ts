import { getCountries, getCountryCallingCode } from 'react-phone-number-input';
import en from 'react-phone-number-input/locale/en';

export function clipText(text: string, maxLength: number = 20): string {
  if (!text) return '';
  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
}

export function capitalizeFirstLetter(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatLabel(text: string) {
  return text
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export const toCamelCase = (str: string): string => {
  if (!str) return '';
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
      index === 0 ? word.toLowerCase() : word.toUpperCase()
    )
    .replace(/\s+/g, '')
    .replace(/[^a-zA-Z0-9]/g, '');
};

/**
 * Generates labels with country calling codes for react-phone-number-input
 * Example: "India (+91)"
 */
export const getCountryLabels = () => {
  const customLabels: Record<string, string> = {};
  getCountries().forEach((country) => {
    const countryName = (en as any)[country];
    const callingCode = getCountryCallingCode(country);
    if (countryName) {
      customLabels[country] = `${countryName} (+${callingCode})`;
    }
  });
  return customLabels;
};
