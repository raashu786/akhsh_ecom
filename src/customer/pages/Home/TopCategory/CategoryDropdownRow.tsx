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
  Divider
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { getCategoriesByLevelAdmin, getChildrenAdmin, getTree } from '../../../../admin/pages/MenuCategory/categoryApi';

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

interface TreeNode {
  id: number;
  name: string;
  level: number;
  children?: TreeNode[];
}

const findPath = (
  nodes: TreeNode[],
  targetId: number,
  path: number[] = []
): number[] | null => {
  for (const node of nodes) {
    const newPath = [...path, node.id];
    if (node.id === targetId) return newPath;

    if (node.children?.length) {
      const result = findPath(node.children, targetId, newPath);
      if (result) return result;
    }
  }
  return null;
};

const CategoryDropdownRow: React.FC<CategoryDropdownProps> = ({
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
  const [treeData, setTreeData] = useState<TreeNode[]>([]);

  // Load level 1 categories on mount
  useEffect(() => {
    const initData = async () => {
      try {
        // Load tree data first
        const res = await getTree();
        setTreeData(res.data);
        //console.log('Tree data loaded:', res.data);
        
        // Load level 1 categories
        await loadLevel1Categories();
      } catch (error) {
        //console.error('Failed to initialize:', error);
      }
    };
    
    initData();
  }, []);

  // SIMPLIFIED: Initialize edit mode when value changes
  useEffect(() => {
    //console.log('Value changed to:', value, 'Edit initialized?', isEditInitialized.current);
    
    if (!value || isEditInitialized.current) {
      //console.log('Skipping edit mode initialization');
      return;
    }

    const initializeEditMode = async () => {
     // console.log('Starting edit mode initialization for ID:', value);
      setIsInitializing(true);
      
      try {
        // Wait for tree data to be available
        if (treeData.length === 0) {
         // console.log('Waiting for tree data...');
          return;
        }

        // Find the path in the tree
       // console.log('Looking for ID', value, 'in tree data:', treeData);
        const path = findPath(treeData, value);
       // console.log('Found path:', path);

        if (!path || path.length === 0) {
        //  console.warn('No path found for ID:', value);
          return;
        }

        // Extract IDs from path (path might have 1, 2, or 3 levels)
        const level1Id = path[0];
        const level2Id = path.length > 1 ? path[1] : null;
        const level3Id = path.length > 2 ? path[2] : null;

      //  console.log('Path IDs:', { level1Id, level2Id, level3Id });

        // Set level 1
        setSelectedLevel1(level1Id);
       // console.log('Set selectedLevel1 to:', level1Id);

        // Load level 2 if needed
        if (level2Id) {
          await loadLevel2Categories(level1Id);
          setSelectedLevel2(level2Id);
       //   console.log('Set selectedLevel2 to:', level2Id);
          
          // Load level 3 if needed
          if (level3Id) {
            await loadLevel3Categories(level2Id);
            setSelectedLevel3(level3Id);
        //    console.log('Set selectedLevel3 to:', level3Id);
          }
        }

        isEditInitialized.current = true;
      //  console.log('Edit mode initialization complete');
        
      } catch (error) {
       // console.error('Error in edit mode initialization:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeEditMode();
  }, [value, treeData]); // Add treeData as dependency

  // When selectedLevel1 changes, load level 2 categories
  useEffect(() => {
    if (selectedLevel1 !== null && !isInitializing) {
    //  console.log('selectedLevel1 changed, loading level 2 for:', selectedLevel1);
      loadLevel2Categories(selectedLevel1);
    }
  }, [selectedLevel1]);

  // When selectedLevel2 changes, load level 3 categories
  useEffect(() => {
    if (selectedLevel2 !== null && !isInitializing) {
     // console.log('selectedLevel2 changed, loading level 3 for:', selectedLevel2);
      loadLevel3Categories(selectedLevel2);
    }
  }, [selectedLevel2]);

  // Notify parent when selection changes (but not during initialization)
  useEffect(() => {
    if (isInitializing) {
    //  console.log('Skipping onChange during initialization');
      return;
    }
    
    const finalSelectedId = selectedLevel3 || selectedLevel2 || selectedLevel1 || null;
  
    
    if (finalSelectedId !== null) {
      onChange(finalSelectedId);
    }
  }, [selectedLevel1, selectedLevel2, selectedLevel3, isInitializing]);

  const loadLevel1Categories = async () => {
    setLoading(prev => ({ ...prev, level1: true }));
    try {
      const response = await getCategoriesByLevelAdmin(1);
      const categories = response.data.filter((cat: MenuCategory) => cat.isActive !== false);
      setLevel1Categories(categories);
      
    } catch (error) {
     // console.error('Failed to load level 1 categories:', error);
    } finally {
      setLoading(prev => ({ ...prev, level1: false }));
    }
  };

  const loadLevel2Categories = async (parentId: number) => {
   // console.log('Loading level 2 categories for parent:', parentId);
    setLoading(prev => ({ ...prev, level2: true }));
    try {
      const response = await getChildrenAdmin(parentId);
      const categories = response.data.filter((cat: MenuCategory) => cat.isActive !== false);
      setLevel2Categories(categories);
      setSearchLevel2('');
      
    } catch (error) {
      //console.error('Failed to load level 2 categories:', error);
      setLevel2Categories([]);
    } finally {
      setLoading(prev => ({ ...prev, level2: false }));
    }
  };

  const loadLevel3Categories = async (parentId: number) => {
   // console.log('Loading level 3 categories for parent:', parentId);
    setLoading(prev => ({ ...prev, level3: true }));
    try {
      const response = await getChildrenAdmin(parentId);
      const categories = response.data.filter((cat: MenuCategory) => cat.isActive !== false);
      setLevel3Categories(categories);
      setSearchLevel3('');
 
    } catch (error) {
      //console.error('Failed to load level 3 categories:', error);
      setLevel3Categories([]);
    } finally {
      setLoading(prev => ({ ...prev, level3: false }));
    }
  };

  const handleLevel1Change = async (value: number | null) => {
    if (isInitializing) return;
    
    //console.log('User changed Level 1 to:', value);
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
    
   // console.log('User changed Level 2 to:', value);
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
    
   // console.log('User changed Level 3 to:', value);
    setSelectedLevel3(value);
    setSearchLevel3('');
  };

  // Helper function to get category name by ID
  const getCategoryName = (id: number | null, categories: MenuCategory[]): string => {
    if (!id) return '';
    const category = categories.find(c => c.id === id);
    return category?.name || `[ID: ${id}]`;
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

    // Get display value
    const displayValue = selectedValue 
      ? getCategoryName(selectedValue, categories)
      : '';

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
            console.log(`Level ${level} select changed:`, value);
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
            const name = getCategoryName(selected, categories);
            return name || `[ID: ${selected}]`;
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
              console.log(`Level ${level} cleared`);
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

      {/* Debug Info */}
      {/* <Box sx={{ mt: 1, p: 1, bgcolor: 'grey.100', borderRadius: 1 }}>
        <Typography variant="caption" component="div" color="text.secondary">
          <strong>Debug Info:</strong>
          <div>Value from props: {value}</div>
          <div>Initializing: {isInitializing ? 'Yes' : 'No'}</div>
          <div>Selected Levels: L1={selectedLevel1 || 'null'}, L2={selectedLevel2 || 'null'}, L3={selectedLevel3 || 'null'}</div>
          <div>Available Categories: 
            L1 IDs: {level1Categories.map(c => c.id).join(', ')} | 
            L2 IDs: {level2Categories.map(c => c.id).join(', ')} | 
            L3 IDs: {level3Categories.map(c => c.id).join(', ')}
          </div>
          <div>Tree Data: {treeData.length > 0 ? 'Loaded' : 'Loading...'}</div>
        </Typography>
      </Box> */}

      {/* Selection Summary */}
      {(selectedLevel1 || selectedLevel2 || selectedLevel3) && (
        <Box sx={{ mt: 1, p: 1, bgcolor: 'success.light', borderRadius: 1 }}>
          <Typography variant="caption" fontWeight="medium" color="success.dark">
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

export default CategoryDropdownRow;