import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FolderTree, Edit, Plus, Upload } from 'lucide-react';
import { useReferenceData } from '@/contexts/ReferenceDataContext';
import { Button } from '@/components';
import DataItemCreationForm from './DataItemCreationForm';

/**
 * Data Editor - Reference Data Item Management
 * Hierarchical data editing with tree view interface
 */
export const DataEditor: React.FC = () => {
  const { t } = useTranslation();
  const { categories, loadCategories } = useReferenceData();
  const [isAddingItem, setIsAddingItem] = useState(false);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleAddItem = () => {
    setIsAddingItem(true);
  };

  const handleItemCreated = () => {
    setIsAddingItem(false);
    // TODO: Refresh data list
  };

  const handleCancelCreate = () => {
    setIsAddingItem(false);
  };

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
            {t('portal.dataEditor.title', 'Reference Data Editor')}
            </h1>
            {!isAddingItem && (
                <div className="flex items-center space-x-3">
                <button 
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                >
                    <Upload className="h-4 w-4 mr-2" />
                    {t('portal.dataEditor.import', 'Import Data')}
                </button>
                <Button
                    onClick={handleAddItem}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 
                               hover:from-blue-600 hover:to-purple-700 
                               text-white font-medium rounded-md 
                               px-6 py-3 shadow-md hover:shadow-lg"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    {t('portal.dataEditor.addItem', 'Create Item')}
                </Button>
                </div>
            )}
        </div>

      {!isAddingItem ? (
        <div className="bg-white rounded-lg shadow border border-gray-200 p-12 text-center">
          <FolderTree className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Hierarchical Data Editor
          </h2>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Interactive tree-view editor for managing reference data items with drag-and-drop support, 
            parent-child relationships, and bulk operations will be implemented here.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="p-4 bg-blue-50 rounded-lg">
              <FolderTree className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-medium text-gray-900">Tree View Interface</h3>
              <p className="text-sm text-gray-600">Visual hierarchy with expand/collapse</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <Edit className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-medium text-gray-900">Drag & Drop</h3>
              <p className="text-sm text-gray-600">Reorganize items with drag and drop</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <Plus className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <h3 className="font-medium text-gray-900">Bulk Operations</h3>
              <p className="text-sm text-gray-600">Create, edit, delete multiple items</p>
            </div>
          </div>
        </div>
      ) : (
        <DataItemCreationForm
          categories={categories}
          onItemCreated={handleItemCreated}
          onCancel={handleCancelCreate}
        />
      )}
    </div>
  );
};

export default DataEditor;
