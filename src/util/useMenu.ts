import { useEffect, useState } from "react";
import { getTree } from "../admin/pages/MenuCategory/categoryApi";


export interface MenuItem {
  id: number;
  name: string;
  level: number;
  children?: MenuItem[];
}

export const useMenu = () => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTree()
      .then(res => setMenu(res.data))
      .finally(() => setLoading(false));
  }, []);

  return { menu, loading };
};
