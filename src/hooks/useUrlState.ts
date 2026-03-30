import { useSearchParams } from 'react-router-dom';

export type UrlAction = 'create' | 'edit' | 'view' | 'copy' | null;

interface UseUrlStateReturn<T = any> {
  action: UrlAction;
  id: string | null;
  item: T | null;
  isCreating: boolean;
  isEditing: boolean;
  isViewing: boolean;
  isFormOpen: boolean;
  setAction: (action: UrlAction, id?: string | number) => void;
  clearAction: () => void;
  findItem: (items: T[], idField?: string) => T | null;
}

/**
 * Custom hook for managing URL state for forms and views
 * This hook provides a consistent way to handle URL parameters like action and id
 * across different management modules.
 */
export const useUrlState = <T = any>(
  items: T[] = [],
  idField: string = 'id'
): UseUrlStateReturn<T> => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const action = searchParams.get('action') as UrlAction;
  const id = searchParams.get('id');

  const isCreating = action === 'create';
  const isEditing = action === 'edit' && id !== null;
  const isViewing = action === 'view' && id !== null;
  const isCopying = action === 'copy' && id !== null;
  const isFormOpen = isCreating || isEditing || isViewing || isCopying;

  const setAction = (action: UrlAction, id?: string | number) => {
    const newSearchParams = new URLSearchParams(searchParams);
    
    if (action === null) {
      newSearchParams.delete('action');
      newSearchParams.delete('id');
    } else {
      newSearchParams.set('action', action);
      if (id !== undefined) {
        newSearchParams.set('id', id.toString());
      } else {
        newSearchParams.delete('id');
      }
    }
    
    setSearchParams(newSearchParams, { replace: true });
  };

  const clearAction = () => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('action');
    newSearchParams.delete('id');
    setSearchParams(newSearchParams, { replace: true });
  };

  const findItem = (itemsToSearch: T[] = items, field: string = idField): T | null => {
    if (!id) return null;
    
    const foundItem = itemsToSearch.find(item => 
      item && (item as any)[field]?.toString() === id
    );
    
    return foundItem || null;
  };

  const item = findItem(items, idField);

  return {
    action,
    id,
    item,
    isCreating,
    isEditing,
    isViewing,
    isFormOpen,
    setAction,
    clearAction,
    findItem
  };
};