import { useState, useEffect, useCallback } from "react";
import MetadataEditor from '@/components/common/MetadataEditor';
import CollapsibleCard from '@/components/ui/CollapsibleCard';

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Loader2, ArrowLeft } from "lucide-react";
import GradientArrowLeft from "@/components/ui/GradientArrowLeft";
import { cn } from "@/lib/utils";
import { useToast } from '@/contexts/ToastContext';
import { useAuthStore } from '@/store';
import TenantReferenceDataService from '@/services/tenant-reference-data-service';
import type { CreateReferenceDataRequest, TenantReferenceCategory } from '@/types/reference-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components';

interface Props {
  categories: TenantReferenceCategory[];
  onItemCreated: () => void;
  onCancel: () => void;
}

interface DataItemFormData {
  itemKey: string;
  name: string;
  description: string;
  parentId?: number;
  sortOrder: number;
  active: boolean;
  metadata: any[];
}

const initialFormState: DataItemFormData = {
  itemKey: '',
  name: '',
  description: '',
  parentId: undefined,
  sortOrder: 0,
  active: true,
  metadata: []
};

export default function DataItemCreationForm({ categories, onItemCreated, onCancel }: Props) {
  const [formLoading, setFormLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<DataItemFormData> & { category?: string }>({});
  const [form, setForm] = useState<DataItemFormData>(initialFormState);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const { success, error } = useToast();
  const user = useAuthStore(state => state.user);
  

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<DataItemFormData> & { category?: string } = {};
    if (!selectedCategory) newErrors.category = "Category is required";
    if (!form.itemKey.trim()) newErrors.itemKey = "Item key is required";
    if (!form.name.trim()) newErrors.name = "Item name is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form, selectedCategory]);

  const handleChange = useCallback((field: keyof DataItemFormData, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  }, [errors]);

  const handleCategoryChange = (value: string) => {
      setSelectedCategory(value);
      if (errors.category) {
          setErrors(prev => ({...prev, category: undefined}));
      }
  }

  const handleSubmit = useCallback(async () => {
    if (!validateForm() || !user) return;

    setFormLoading(true);
    try {
      const payload: CreateReferenceDataRequest = { ...form };
      if (user.tenantId) {
        TenantReferenceDataService.setTenantId(user.tenantId);
      }
      await TenantReferenceDataService.createReferenceData(selectedCategory, payload);
      success("Success", "Data item created successfully ✅");
      onItemCreated();
    } catch (err: any) {
      error("Failed to Create Item", err.message || "An error occurred");
    } finally {
      setFormLoading(false);
    }
  }, [form, validateForm, onItemCreated, success, error, user, selectedCategory]);

  return (
    <div className="w-full">
      <div className="flex justify-end">
        <Button
          variant="ghost"
          onClick={onCancel}
          className="group p-0 h-auto hover:bg-transparent"
        >
          <div className="flex items-center gap-1">
            <GradientArrowLeft className="h-6 w-6" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
              Back
            </span>
          </div>
        </Button>
      </div>

      <div className="overflow-hidden transition-all duration-500 ease-in-out max-h-[2000px] opacity-100 mt-4">
        <Card className="shadow-md dark:shadow-md-dark hover:shadow-md dark:hover:shadow-md-dark transition-all duration-300 transform origin-center animate-in fade-in-90 zoom-in-95 w-full">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-xl font-semibold">
              Add New Data Item
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div>
                <label className="text-sm font-medium mb-1 block">Category *</label>
                <Select onValueChange={handleCategoryChange} value={selectedCategory}>
                    <SelectTrigger className={cn(errors.category && "border-destructive")}>
                        <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map((category) => (
                            <SelectItem key={category.id} value={category.categoryKey}>
                                {category.displayName || category.categoryName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.category && <p className="text-destructive text-sm mt-1">{errors.category}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Item Key *</label>
                <Input
                  placeholder="Enter item key (e.g., ITEM_1)"
                  value={form.itemKey}
                  onChange={(e) => handleChange("itemKey", e.target.value.toUpperCase())}
                  className={cn(errors.itemKey && "border-destructive")}
                />
                {errors.itemKey && <p className="text-destructive text-sm mt-1">{errors.itemKey}</p>}
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Item Name *</label>
                <Input
                  placeholder="Enter item name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className={cn(errors.name && "border-destructive")}
                />
                {errors.name && <p className="text-destructive text-sm mt-1">{errors.name}</p>}
              </div>
            </div>
            
            <div>
                <label className="text-sm font-medium mb-1 block">Parent Item ID</label>
                <Input
                  placeholder="Enter parent item ID (for hierarchical)"
                  value={form.parentId || ''}
                  onChange={(e) => handleChange("parentId", e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Description</label>
              <textarea
                placeholder="Enter item description (optional)"
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                className="w-full min-h-[80px] px-3 py-2 border border-input bg-gray-50 dark:bg-gray-900 text-sm ring-offset-background placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 rounded-md resize-none"
              />
            </div>

            <div className="flex items-center space-x-3">
              <div className="relative">
                <input
                  type="checkbox"
                  id="active"
                  checked={form.active}
                  onChange={(e) => handleChange("active", e.target.checked)}
                  className="sr-only"
                />
                <label
                  htmlFor="active"
                  className={cn(
                    "flex items-center justify-center w-12 h-6 rounded-full cursor-pointer transition-colors",
                    form.active ? "bg-blue-500" : "bg-gray-300"
                  )}
                >
                  <span
                    className={cn(
                      "w-5 h-5 bg-white rounded-full shadow-md transform transition-transform",
                      form.active ? "translate-x-3" : "-translate-x-3"
                    )}
                  />
                </label>
              </div>
              <label htmlFor="active" className="text-sm font-medium cursor-pointer">
                Active
              </label>
            </div>

            <CollapsibleCard title="Metadata">
              <MetadataEditor
                metadata={form.metadata}
                onChange={(newMetadata : any) => handleChange("metadata", newMetadata)}
              />
            </CollapsibleCard>

            <div className="flex justify-end gap-3 pt-6">
              <Button
                variant="outline"
                onClick={onCancel}
                disabled={formLoading}
                className="px-6"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={formLoading}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 inline-flex items-center justify-center"
              >
                {formLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {formLoading ? "Saving..." : "Create Item"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}