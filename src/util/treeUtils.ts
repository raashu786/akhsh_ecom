import { MenuCategory } from "../types/menuTypes";


export const buildTree = (categories: MenuCategory[]): MenuCategory[] => {
  const categoryMap: Record<number, MenuCategory> = {};
  const rootCategories: MenuCategory[] = [];

  // Initialize map with categories
  categories.forEach(category => {
    categoryMap[category.id] = { 
      ...category, 
      children: [],
      parentId: category.parent?.id || null
    };
  });

  // Build tree structure
  categories.forEach(category => {
    const parentId = category.parent?.id;
    if (parentId && categoryMap[parentId]) {
      categoryMap[parentId].children!.push(categoryMap[category.id]);
    } else {
      rootCategories.push(categoryMap[category.id]);
    }
  });

  // Sort categories by sortOrder
  const sortByOrder = (nodes: MenuCategory[]): MenuCategory[] => {
    return nodes
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
      .map(node => ({
        ...node,
        children: node.children && node.children.length > 0 
          ? sortByOrder(node.children) 
          : []
      }));
  };

  return sortByOrder(rootCategories);
};


export const flattenTree = (tree: MenuCategory[]): MenuCategory[] => {
  const result: MenuCategory[] = [];
  
  const flatten = (nodes: MenuCategory[]) => {
    nodes.forEach(node => {
      const { children, ...rest } = node;
      result.push(rest);
      if (children && children.length > 0) {
        flatten(children);
      }
    });
  };
  
  flatten(tree);
  return result;
};

// Generate category ID from name (similar to backend)
export const generateCategoryId = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

