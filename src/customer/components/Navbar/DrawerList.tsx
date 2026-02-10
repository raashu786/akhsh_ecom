import { Box, Divider, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import React, { useState } from 'react';
import CategorySheet from './CategorySheet';
import { useMenu } from '../../../util/useMenu';


const DrawerList = ({ toggleDrawer }: any) => {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const { menu } = useMenu();

  return (
    <Box sx={{ width: 250 }}>
      <List>
        <ListItem>
          <ListItemText primary={<h1 className="logo text-2xl text-[#00927c]">Akhsh Bazzar</h1>} />
        </ListItem>

        <Divider />

        {menu.map(item => (
          <ListItem key={item.id} disablePadding>
            <ListItemButton onClick={() => setSelectedCategory(item.id)}>
              <ListItemText primary={item.name} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

     
    </Box>
  );
};

export default DrawerList;
