import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/Badge';
import type { Language } from '@/store/auth-store';
import { useLanguageStore } from '@/store';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

interface DataItem {
  fieldValue: string;
  uiLabels: Array<{
    uiLabel: string;
    languageCode: string;
  }>;
  sortOrder: number;
  active: boolean;
}

interface MetadataEditorProps {
  metadata: DataItem[];
  onChange: (metadata: DataItem[]) => void;
  isViewMode?: boolean;
  onError?: (error: string | null) => void;
  languages?: Language[];
  fieldNamesLanguages?: string[];
}

interface SortableMetadataItemProps {
  item: DataItem;
  index: number;
  languages: Language[];
  fieldNamesLanguages: string[];
  selectedLanguages: string[];
  onItemChange: (index: number, field: keyof Omit<DataItem, 'uiLabels'>, value: any) => void;
  onUILabelChange: (index: number, languageCode: string, value: string) => void;
  onRemoveItem: (index: number) => void;
  onLanguageChange: (index: number, langCode: string) => void;
  isViewMode?: boolean;
  displayLanguages: string[];
}

function SortableMetadataItem({
  item,
  index,
  languages,
  fieldNamesLanguages,
  selectedLanguages,
  onItemChange,
  onUILabelChange,
  onRemoveItem,
  onLanguageChange,
  isViewMode,
  displayLanguages,
}: SortableMetadataItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: index });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getCurrentUILabel = (uiLabels: typeof item.uiLabels, languageCode: string): string => {
    const labelObj = uiLabels.find(label => label.languageCode === languageCode);
    return labelObj?.uiLabel || '';
  };

  // Get the selected language for this row with fallback
  const selectedLang = selectedLanguages[index] || displayLanguages[0] || 'en';

  if (isViewMode) {
    return (
      <tr
        className="border border-gray-100 dark:border-gray-800"
        ref={setNodeRef}
        style={style}
      >
        <td className="p-3">
          <span className="text-sm">{item.fieldValue}</span>
        </td>
        {displayLanguages.length > 1 && (
          <td className="p-3 text-center">
            <div className="flex justify-center gap-1">
              {displayLanguages.map((langCode) => {
                const hasLabel = item.uiLabels.some(label =>
                  label.languageCode === langCode && label.uiLabel.trim()
                );
                return (
                  <div key={langCode} className="relative">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => onLanguageChange(index, langCode)}
                      className={cn(
                        'h-6 w-8 justify-center rounded-lg border-gray-300 px-0 py-0 text-xs hover:bg-blue-500 hover:text-white cursor-pointer',
                        selectedLang === langCode
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'text-gray-500 border-gray-300'
                      )}
                    >
                      {langCode.toUpperCase()}
                    </Button>
                    {hasLabel && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></span>
                    )}
                  </div>
                );
              })}
            </div>
          </td>
        )}
        <td className="p-3">
          <span className="text-sm">{getCurrentUILabel(item.uiLabels, selectedLang)}</span>
        </td>
        <td className="p-3">
          <Badge
            variant={item.active ? 'default' : 'secondary'}
            className={cn(
              'font-normal',
              item.active
                ? 'border-green-200 bg-green-100 text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400'
                : 'border-gray-200 bg-gray-100 text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
            )}
          >
            {item.active ? 'Active' : 'Inactive'}
          </Badge>
        </td>
      </tr>
    );
  }

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className="border border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900/50"
    >
      <td className="align-middle p-0 w-0">
        <div
          {...attributes}
          {...listeners}
          className="p-3 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-5 w-5 text-gray-400 hover:text-gray-600" />
        </div>
      </td>
      <td className="p-3">
        <Input
          value={item.fieldValue}
          onChange={(e) =>
            onItemChange(index, 'fieldValue', e.target.value)
          }
          placeholder="e.g., IND"
          disabled={isViewMode}
        />
      </td>
      {displayLanguages.length > 1 && (
        <td className="p-3 text-center">
          <div className="flex justify-center gap-1">
            {displayLanguages.map((langCode) => {
              const hasLabel = item.uiLabels.some(label =>
                label.languageCode === langCode && label.uiLabel.trim()
              );
              return (
                <div key={langCode} className="relative">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onLanguageChange(index, langCode)}
                    className={cn(
                      'h-6 w-8 justify-center rounded-lg border-gray-300 px-0 py-0 text-xs hover:bg-blue-500 hover:text-white',
                      selectedLang === langCode
                        ? 'bg-blue-500 text-white border-blue-500'
                        : 'text-gray-500 border-gray-300'
                    )}
                  >
                    {langCode.toUpperCase()}
                  </Button>
                  {hasLabel && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></span>
                  )}
                </div>
              );
            })}
          </div>
        </td>
      )}
      <td className="p-3">
        <Input
          value={getCurrentUILabel(item.uiLabels, selectedLang)}
          onChange={(e) =>
            onUILabelChange(index, selectedLang, e.target.value)
          }
          placeholder={`e.g., Individual (${(selectedLang || '').toUpperCase()})`}
          disabled={isViewMode}
        />
      </td>
      <td className="p-3">
        <Switch
          checked={item.active}
          onCheckedChange={(checked) =>
            onItemChange(index, 'active', checked)
          }
          disabled={isViewMode}
        />
      </td>
      <td className="p-3 text-center">
        {!isViewMode && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onRemoveItem(index)}
            className="mx-auto"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        )}
      </td>
    </tr>
  );
}

export default function MetadataEditor({
  metadata,
  onChange,
  isViewMode,
  onError,
  languages = [],
  fieldNamesLanguages = [],
}: MetadataEditorProps) {
  const [newItem, setNewItem] = useState<
    Omit<DataItem, 'id'> & { sortOrder: number | '' }
  >({
    fieldValue: '',
    uiLabels: [],
    sortOrder:
      metadata.length > 0
        ? Math.max(...metadata.map((i) => i.sortOrder)) + 1
        : 1,
    active: true,
  });

  const [error, _setError] = useState<string | null>(null);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const metadataLengthRef = useRef(metadata.length);

  const storeLanguage = useLanguageStore(state => state.language);
  const prevStoreLanguageRef = useRef(storeLanguage);

  const [newItemSelectedLanguage, setNewItemSelectedLanguage] = useState(
    storeLanguage || languages[0]?.code || 'en'
  );

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const setError = (err: string | null) => {
    _setError(err);
    if (onError) {
      onError(err);
    }
  };

  // Get languages to display
  const displayLanguages = fieldNamesLanguages.length > 0
    ? fieldNamesLanguages
    : languages.map(lang => lang.code);

  const defaultLanguage = displayLanguages[0] || storeLanguage || 'en';

  // Initialize selectedLanguages on mount or when metadata changes from empty to populated
  useEffect(() => {
    if (!isInitialized && metadata.length > 0) {
      const initialLanguages = metadata.map(() => defaultLanguage);
      setSelectedLanguages(initialLanguages);
      setIsInitialized(true);
    } else if (metadata.length === 0) {
      setSelectedLanguages([]);
      setIsInitialized(false);
    }
  }, [metadata.length, isInitialized, defaultLanguage]);

  // Update new item selected language when store language changes
  useEffect(() => {
    // Only update if store language actually changed (not just re-render)
    if (storeLanguage &&
      displayLanguages.includes(storeLanguage) &&
      prevStoreLanguageRef.current !== storeLanguage) {

      setNewItemSelectedLanguage(storeLanguage);
      setSelectedLanguages(prev => prev.map(() => storeLanguage));
      prevStoreLanguageRef.current = storeLanguage;
    }
  }, [storeLanguage, displayLanguages]);
  // Initialize new item with labels for all required languages
  useEffect(() => {
    if (fieldNamesLanguages.length > 0) {
      setNewItem(prev => {
        const existingLabels = new Map(prev.uiLabels.map(l => [l.languageCode, l]));
        const newLabels = fieldNamesLanguages.map(langCode => {
          return existingLabels.get(langCode) || { uiLabel: '', languageCode: langCode };
        });
        return { ...prev, uiLabels: newLabels };
      });
    }
  }, [fieldNamesLanguages]);

  // Smart synchronization of selectedLanguages with metadata length
  useEffect(() => {
    const currentLength = metadata.length;
    const prevLength = metadataLengthRef.current;

    if (currentLength > prevLength) {
      // Items were added - extend selectedLanguages
      setSelectedLanguages(prev => {
        const newLanguages = [...prev];
        const itemsToAdd = currentLength - prevLength;
        for (let i = 0; i < itemsToAdd; i++) {
          newLanguages.push(fieldNamesLanguages[0] || languages[0]?.code || 'en');
        }
        return newLanguages;
      });
    } else if (currentLength < prevLength) {
      // Items were removed - trim selectedLanguages
      setSelectedLanguages(prev => prev.slice(0, currentLength));
    }

    metadataLengthRef.current = currentLength;
  }, [metadata.length, fieldNamesLanguages, languages]);

  // Update selectedLanguages when fieldNamesLanguages changes (languages removed/added)
  useEffect(() => {
    if (displayLanguages.length === 0) return;

    setSelectedLanguages(prev =>
      prev.map(lang =>
        displayLanguages.includes(lang)
          ? lang
          : defaultLanguage
      )
    );
  }, [fieldNamesLanguages.join(','), defaultLanguage]);

  // Helper to get UI label for current language
  const getCurrentUILabel = (
    uiLabels: Array<{ uiLabel: string; languageCode: string }>,
    languageCode: string
  ): string => {
    const labelObj = uiLabels.find(label => label.languageCode === languageCode);
    return labelObj?.uiLabel || '';
  };

  // Helper to update UI label for current language
  const updateUILabel = (
    uiLabels: Array<{ uiLabel: string; languageCode: string }>,
    languageCode: string,
    value: string
  ): Array<{ uiLabel: string; languageCode: string }> => {
    const otherLabels = uiLabels.filter(label => label.languageCode !== languageCode);
    if (value.trim()) {
      return [...otherLabels, { uiLabel: value.trim(), languageCode }];
    } else {
      return otherLabels;
    }
  };

  const handleAddItem = () => {
    // Validate field value
    if (!newItem.fieldValue.trim()) {
      setError('Field Value cannot be empty.');
      return;
    }

    // Validate that all required languages have labels
    const missingLanguages = fieldNamesLanguages.filter(lang =>
      !newItem.uiLabels.some(label => label.languageCode === lang && label.uiLabel.trim())
    );

    if (missingLanguages.length > 0) {
      setError(`Labels required for languages: ${missingLanguages.map(lang => lang.toUpperCase()).join(', ')}`);
      return;
    }

    setError(null);
    const newSortOrder = metadata.length + 1;

    // Add new item
    onChange([
      ...metadata,
      {
        ...newItem,
        fieldValue: newItem.fieldValue.trim(),
        sortOrder: newSortOrder
      } as DataItem
    ]);

    // Reset new item form
    const resetLabels = fieldNamesLanguages.map(langCode => ({
      uiLabel: '',
      languageCode: langCode
    }));

    setNewItem({
      fieldValue: '',
      uiLabels: resetLabels,
      sortOrder: metadata.length + 2,
      active: true,
    });

    setNewItemSelectedLanguage(defaultLanguage);
  };

  const handleRemoveItem = (index: number) => {
    onChange(metadata.filter((_, i) => i !== index));
  };

  const handleItemChange = (
    index: number,
    field: keyof Omit<DataItem, 'uiLabels'>,
    value: any
  ) => {
    // Ignore sortOrder changes as it's managed by drag and drop
    if (field !== 'sortOrder') {
      const newMetadata = metadata.map((item, i) => {
        if (i === index) {
          return { ...item, [field]: value };
        }
        return item;
      });

      setError(null);
      onChange(newMetadata);
    }
  };

  const handleUILabelChange = (
    index: number,
    languageCode: string,
    value: string
  ) => {
    const newMetadata = metadata.map((item, i) => {
      if (i === index) {
        return {
          ...item,
          uiLabels: updateUILabel(item.uiLabels, languageCode, value)
        };
      }
      return item;
    });
    setError(null);
    onChange(newMetadata);
  };

  const handleNewItemChange = (
    field: keyof Omit<typeof newItem, 'uiLabels'>,
    value: any
  ) => {
    if (field !== 'sortOrder') {
      setError(null);
      setNewItem((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleNewUILabelChange = (languageCode: string, value: string) => {
    setError(null);
    setNewItem(prev => ({
      ...prev,
      uiLabels: updateUILabel(prev.uiLabels, languageCode, value)
    }));
  };

  const handleLanguageChange = (index: number, langCode: string) => {
    setSelectedLanguages(prev => {
      const newLangs = [...prev];
      newLangs[index] = langCode;
      return newLangs;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = active.id as number;
      const newIndex = over.id as number;

      // Reorder metadata
      const reorderedMetadata = arrayMove(metadata, oldIndex, newIndex);

      // Update sort order based on new position
      const updatedMetadata = reorderedMetadata.map((item, index) => ({
        ...item,
        sortOrder: index + 1,
      }));

      onChange(updatedMetadata);

      // Reorder selected languages to match
      setSelectedLanguages(prev => arrayMove(prev, oldIndex, newIndex));
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          {/* Table Header */}
          <thead>
            <tr className="border border-gray-100 dark:border-gray-800">
              {!isViewMode && (
                <th className="w-0 p-0"></th>
              )}
              <th className="min-w-[200px] p-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                Field Value
              </th>
              {displayLanguages.length > 1 && (
                <th className="w-[120px] p-3 text-center text-sm font-medium text-gray-700 dark:text-gray-300">
                  Languages
                </th>
              )}
              <th className="min-w-[200px] p-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                Label
              </th>
              <th className="w-[100px] p-3 text-center text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </th>
              {!isViewMode && (
                <th className="w-[60px] p-3 text-center text-sm font-medium text-gray-700 dark:text-gray-300">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          {/* Table Body - Existing Items with Drag and Drop */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={metadata.map((_, index) => index)}
              strategy={verticalListSortingStrategy}
            >
              <tbody>
                {metadata.map((item, index) => (
                  <SortableMetadataItem
                    key={`metadata-${index}`}
                    item={item}
                    index={index}
                    languages={languages}
                    fieldNamesLanguages={fieldNamesLanguages}
                    selectedLanguages={selectedLanguages}
                    onItemChange={handleItemChange}
                    onUILabelChange={handleUILabelChange}
                    onRemoveItem={handleRemoveItem}
                    onLanguageChange={handleLanguageChange}
                    isViewMode={isViewMode}
                    displayLanguages={displayLanguages}
                  />
                ))}
              </tbody>
            </SortableContext>
          </DndContext>

          {/* Add New Item Row */}
          {!isViewMode && (
            <tbody>
              <tr className="border-gray-180 border-t-2">
                <td className="p-0 w-0"></td>
                <td className="p-3">
                  <Input
                    placeholder="Field Value"
                    value={newItem.fieldValue}
                    onChange={(e) =>
                      handleNewItemChange('fieldValue', e.target.value)
                    }
                  />
                </td>
                {displayLanguages.length > 1 && (
                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-1">
                      {displayLanguages.map((langCode) => {
                        const hasLabel = newItem.uiLabels.some(label =>
                          label.languageCode === langCode && label.uiLabel.trim()
                        );
                        return (
                          <div key={`new-lang-${langCode}`} className="relative">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setNewItemSelectedLanguage(langCode)}
                              className={cn(
                                'h-6 w-8 justify-center rounded-lg border-gray-300 px-0 py-0 text-xs hover:bg-blue-500 hover:text-white',
                                newItemSelectedLanguage === langCode
                                  ? 'bg-blue-500 text-white border-blue-500'
                                  : 'text-gray-500 border-gray-300'
                              )}
                            >
                              {langCode.toUpperCase()}
                            </Button>
                            {hasLabel && (
                              <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </td>
                )}
                <td className="p-3">
                  <Input
                    placeholder={`Label (${newItemSelectedLanguage.toUpperCase()})`}
                    value={getCurrentUILabel(newItem.uiLabels, newItemSelectedLanguage)}
                    onChange={(e) =>
                      handleNewUILabelChange(newItemSelectedLanguage, e.target.value)
                    }
                  />
                </td>
                <td className="p-3">
                  <Switch
                    checked={newItem.active}
                    onCheckedChange={(checked) =>
                      handleNewItemChange('active', checked)
                    }
                  />
                </td>
                <td className="p-3 text-center">
                  <Button
                    onClick={handleAddItem}
                    size="icon"
                    disabled={!newItem.fieldValue.trim() || !newItem.uiLabels.some(label => label.uiLabel.trim())}
                    className="mx-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            </tbody>
          )}
        </table>
      </div>
      {!isViewMode && (
        <p className="mt-2 text-center text-xs italic text-gray-400">
          Click the '+' button to add an item. The full list is saved when you save the entire field.
        </p>
      )}

      {/* Error Message */}
      {error && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-center text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}