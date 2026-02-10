import React, { useState, useEffect, useRef } from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Divider,
  Alert
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { getCategoriesByLevelAdmin, getChildrenAdmin } from '../MenuCategory/categoryApi';

interface MenuCategory {
  id: number;
  name: string;
  level: number;
  isActive: boolean;
  parentId?: number;
  children?: MenuCategory[];
}

interface CategoryDropdownProps {
  value: number | null;
  onChange: (categoryId: number | null) => void;
  error?: string;
  disabled?: boolean;
}

const CategoryDropdownForGrid: React.FC<CategoryDropdownProps> = ({
  value,
  onChange,
  error,
  disabled
}) => {
  // State for hierarchical selection
  const [level1Categories, setLevel1Categories] = useState<MenuCategory[]>([]);
  const [level2Categories, setLevel2Categories] = useState<MenuCategory[]>([]);
  const [level3Categories, setLevel3Categories] = useState<MenuCategory[]>([]);
  
  const [selectedLevel1, setSelectedLevel1] = useState<number | null>(null);
  const [selectedLevel2, setSelectedLevel2] = useState<number | null>(null);
  const [selectedLevel3, setSelectedLevel3] = useState<number | null>(null);
  
  // Search states for each dropdown
  const [searchLevel1, setSearchLevel1] = useState('');
  const [searchLevel2, setSearchLevel2] = useState('');
  const [searchLevel3, setSearchLevel3] = useState('');
  
  const [loading, setLoading] = useState({
    level1: false,
    level2: false,
    level3: false
  });

  const isEditInitialized = useRef(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [allCategories, setAllCategories] = useState<MenuCategory[]>([]);

  // Load all data on mount
  useEffect(() => {
    const initData = async () => {
      try {
        // Load categories for all 3 levels
        const [level1Res, level2Res, level3Res] = await Promise.all([
          getCategoriesByLevelAdmin(1),
          getCategoriesByLevelAdmin(2),
          getCategoriesByLevelAdmin(3)
        ]);
        
        const level1Cats = level1Res.data.filter((cat: MenuCategory) => cat.isActive !== false);
        const level2Cats = level2Res.data.filter((cat: MenuCategory) => cat.isActive !== false);
        const level3Cats = level3Res.data.filter((cat: MenuCategory) => cat.isActive !== false);
        
        setLevel1Categories(level1Cats);
        
        // Combine all categories for searching
        const allCats = [...level1Cats, ...level2Cats, ...level3Cats];
        setAllCategories(allCats);
        
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    };
    
    initData();
  }, []);

  // Initialize edit mode when value changes
  useEffect(() => {
    if (!value) {
      isEditInitialized.current = false;
      resetSelections();
      return;
    }

    if (isEditInitialized.current) {
      return;
    }

    if (allCategories.length === 0) {
      return;
    }

    initializeEditMode(value);
  }, [value, allCategories]);

  const initializeEditMode = async (categoryId: number) => {
    setIsInitializing(true);
    isEditInitialized.current = true;
    
    try {
      // Find the category in all categories
      const category = allCategories.find(cat => cat.id === categoryId);
      
      if (!category) {
        console.warn('Category not found:', categoryId);
        setIsInitializing(false);
        return;
      }
      
      if (category.level === 1) {
        // It's a level 1 category
        setSelectedLevel1(categoryId);
        await loadLevel2Categories(categoryId);
      } 
      else if (category.level === 2) {
        // Find its parent (level 1)
        const parentCategory = findParentCategory(categoryId, category.parentId);
        
        if (parentCategory) {
          setSelectedLevel1(parentCategory.id);
          await loadLevel2Categories(parentCategory.id);
          
          // Wait for level 2 to load, then select the category
          setTimeout(() => {
            setSelectedLevel2(categoryId);
            loadLevel3Categories(categoryId);
          }, 100);
        }
      }
      else if (category.level === 3) {
        // Find its grandparent (level 1) and parent (level 2)
        const result = findLevel3Hierarchy(categoryId, category.parentId);
        
        if (result) {
          const { grandparentId, parentId } = result;
          setSelectedLevel1(grandparentId);
          await loadLevel2Categories(grandparentId);
          
          setTimeout(async () => {
            setSelectedLevel2(parentId);
            await loadLevel3Categories(parentId);
            
            setTimeout(() => {
              setSelectedLevel3(categoryId);
            }, 100);
          }, 100);
        }
      }
      
    } catch (error) {
      console.error('Error in edit mode:', error);
    } finally {
      setTimeout(() => {
        setIsInitializing(false);
      }, 300);
    }
  };

  // Helper function to find parent category
  const findParentCategory = (categoryId: number, parentId?: number): MenuCategory | undefined => {
    if (parentId) {
      return allCategories.find(cat => cat.id === parentId);
    }
    
    // Fallback: try to find parent by checking if any category has this as child
    return allCategories.find(cat => 
      cat.children?.some(child => child.id === categoryId)
    );
  };

  // Helper function to find hierarchy for level 3 category
  const findLevel3Hierarchy = (categoryId: number, parentId?: number): { grandparentId: number, parentId: number } | null => {
    let parentCategory: MenuCategory | undefined;
    let grandparentCategory: MenuCategory | undefined;
    
    // First find parent (level 2)
    if (parentId) {
      parentCategory = allCategories.find(cat => cat.id === parentId && cat.level === 2);
    }
    
    // If not found by parentId, search manually
    if (!parentCategory) {
      parentCategory = allCategories.find(cat => 
        cat.level === 2 && 
        cat.children?.some(child => child.id === categoryId)
      );
    }
    
    if (parentCategory) {
      // Find grandparent (level 1)
      if (parentCategory.parentId) {
        grandparentCategory = allCategories.find(cat => 
          cat.id === parentCategory!.parentId && cat.level === 1
        );
      }
      
      // If not found by parentId, search manually
      if (!grandparentCategory) {
        grandparentCategory = allCategories.find(cat => 
          cat.level === 1 && 
          cat.children?.some(child => child.id === parentCategory!.id)
        );
      }
      
      if (grandparentCategory) {
        return {
          grandparentId: grandparentCategory.id,
          parentId: parentCategory.id
        };
      }
    }
    
    return null;
  };

  const resetSelections = () => {
    setSelectedLevel1(null);
    setSelectedLevel2(null);
    setSelectedLevel3(null);
    setLevel2Categories([]);
    setLevel3Categories([]);
  };

  const loadLevel2Categories = async (parentId: number) => {
    setLoading(prev => ({ ...prev, level2: true }));
    try {
      const response = await getChildrenAdmin(parentId);
      const categories = response.data.filter((cat: MenuCategory) => cat.isActive !== false);
      setLevel2Categories(categories);
      setSearchLevel2('');
    } catch (error) {
      console.error('Failed to load level 2 categories:', error);
      setLevel2Categories([]);
    } finally {
      setLoading(prev => ({ ...prev, level2: false }));
    }
  };

  const loadLevel3Categories = async (parentId: number) => {
    setLoading(prev => ({ ...prev, level3: true }));
    try {
      const response = await getChildrenAdmin(parentId);
      const categories = response.data.filter((cat: MenuCategory) => cat.isActive !== false);
      setLevel3Categories(categories);
      setSearchLevel3('');
    } catch (error) {
      console.error('Failed to load level 3 categories:', error);
      setLevel3Categories([]);
    } finally {
      setLoading(prev => ({ ...prev, level3: false }));
    }
  };

  const handleLevel1Change = async (value: number | null) => {
    if (isInitializing) return;
    
    setSelectedLevel1(value);
    setSelectedLevel2(null);
    setSelectedLevel3(null);
    setSearchLevel1('');
    setSearchLevel2('');
    setSearchLevel3('');

    if (value !== null) {
      await loadLevel2Categories(value);
    }
  };

  const handleLevel2Change = async (value: number | null) => {
    if (isInitializing) return;
    
    setSelectedLevel2(value);
    setSelectedLevel3(null);
    setSearchLevel2('');
    setSearchLevel3('');

    if (value !== null) {
      await loadLevel3Categories(value);
    }
  };

  const handleLevel3Change = (value: number | null) => {
    if (isInitializing) return;
    
    setSelectedLevel3(value);
    setSearchLevel3('');
  };

  // Helper function to get category name by ID
  const getCategoryName = (id: number | null, categories: MenuCategory[]): string => {
    if (!id) return '';
    const category = categories.find(c => c.id === id);
    return category?.name || '';
  };

  // Function to render dropdown with search filter inside
  const renderDropdownWithSearch = (
    level: number,
    selectedValue: number | null,
    categories: MenuCategory[],
    searchValue: string,
    setSearchValue: (value: string) => void,
    onChange: (value: number | null) => void,
    placeholder: string,
    isDisabled: boolean,
    isLoading: boolean
  ) => {
    // Filter categories based on search
    const filteredCategories = categories.filter(category =>
      category.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    return (
      <FormControl 
        fullWidth 
        error={!!error && level === 1 && !selectedValue}
        disabled={isDisabled || isLoading || isInitializing}
        sx={{ flex: 1 }}
      >
        <InputLabel shrink>{placeholder}</InputLabel>
        <Select
          value={selectedValue || ''}
          onChange={(e) => {
            const value = e.target.value;
            onChange(value === '' ? null : Number(value));
          }}
          label={placeholder}
          displayEmpty
          size="small"
          MenuProps={{
            PaperProps: {
              sx: {
                maxHeight: 400
              }
            }
          }}
          renderValue={(selected) => {
            if (!selected) {
              return <em>Select {placeholder.toLowerCase()}</em>;
            }
            const name = getCategoryName(Number(selected), categories);
            return name || `ID: ${selected}`;
          }}
        >
          {/* Search Bar inside dropdown */}
          <Box sx={{ p: 1, position: 'sticky', top: 0, bgcolor: 'white', zIndex: 1 }}>
            <TextField
              fullWidth
              placeholder={`Search ${placeholder.toLowerCase()}...`}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              size="small"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: searchValue && (
                  <InputAdornment position="end">
                    <ClearIcon 
                      fontSize="small" 
                      sx={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSearchValue('');
                      }}
                    />
                  </InputAdornment>
                )
              }}
            />
          </Box>
          <Divider />
          
          {/* "Select" option */}
          <MenuItem
            value=""
            onClick={() => {
              onChange(null);
              setSearchValue('');
            }}
          >
            <em>
              {categories.length === 0 && level === 2 ? 'No sub categories' :
               categories.length === 0 && level === 3 ? 'No child categories' :
               'Select'}
            </em>
          </MenuItem>
          
          {/* Filtered Categories */}
          {filteredCategories.length === 0 ? (
            <MenuItem disabled>
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', width: '100%' }}>
                {searchValue ? `No results found for "${searchValue}"` : 'No categories available'}
              </Typography>
            </MenuItem>
          ) : (
            filteredCategories.map((category) => (
              <MenuItem 
                key={category.id} 
                value={category.id}
                selected={category.id === selectedValue}
              >
                {category.name} {category.id === selectedValue && ' ✓'}
              </MenuItem>
            ))
          )}
          
          {/* Search results summary */}
          {searchValue && filteredCategories.length > 0 && (
            <>
              <Divider />
              <Box sx={{ p: 1, textAlign: 'center', bgcolor: 'action.hover' }}>
                <Typography variant="caption" color="text.secondary">
                  Showing {filteredCategories.length} of {categories.length} items
                </Typography>
              </Box>
            </>
          )}
        </Select>
        {isLoading && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
            Loading...
          </Typography>
        )}
      </FormControl>
    );
  };

  return (
    <Box>
      <Typography 
        variant="subtitle2" 
        sx={{ mb: 1, color: error ? 'error.main' : 'text.primary' }}
      >
        Product hierarchy *
        {isInitializing && (
          <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
            (Initializing...)
          </Typography>
        )}
      </Typography>
      
      {isInitializing && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Loading category data...
        </Alert>
      )}
      
      <Box display="flex" gap={2} alignItems="flex-start">
        {/* Level 1 Dropdown with Search */}
        {renderDropdownWithSearch(
          1,
          selectedLevel1,
          level1Categories,
          searchLevel1,
          setSearchLevel1,
          handleLevel1Change,
          "Product Category",
          disabled || false,
          loading.level1
        )}

        {/* Level 2 Dropdown with Search */}
        {renderDropdownWithSearch(
          2,
          selectedLevel2,
          level2Categories,
          searchLevel2,
          setSearchLevel2,
          handleLevel2Change,
          "Product Sub Category",
          disabled || !selectedLevel1,
          loading.level2
        )}

        {/* Level 3 Dropdown with Search */}
        {renderDropdownWithSearch(
          3,
          selectedLevel3,
          level3Categories,
          searchLevel3,
          setSearchLevel3,
          handleLevel3Change,
          "Product",
          disabled || !selectedLevel2,
          loading.level3
        )}
      </Box>

      {error && (
        <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
          {error}
        </Typography>
      )}

      {/* Selection Summary */}
      {(selectedLevel1 || selectedLevel2 || selectedLevel3) && (
        <Box sx={{ mt: 1, p: 1, bgcolor: 'success.light', borderRadius: 1 }}>
          <Typography variant="caption" fontWeight="medium" color="white">
            Currently Selected: 
            {selectedLevel1 && ` ${getCategoryName(selectedLevel1, level1Categories)}`}
            {selectedLevel2 && ` → ${getCategoryName(selectedLevel2, level2Categories)}`}
            {selectedLevel3 && ` → ${getCategoryName(selectedLevel3, level3Categories)}`}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default CategoryDropdownForGrid;