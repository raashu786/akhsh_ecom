import React from "react";
import { Paper, Breadcrumbs, Button, Typography, Chip } from "@mui/material";
import { NavigateBefore as BackIcon, ArrowDropDown as ArrowDropDownIcon } from "@mui/icons-material";

interface BreadcrumbNavigationProps {
  level: number;
  selectedL1: any;
  selectedL2: any;
  onLevelClick: (level: number) => void;
  loading: boolean;
  itemCount?: number;
}

const BreadcrumbNavigation: React.FC<BreadcrumbNavigationProps> = ({
  level,
  selectedL1,
  selectedL2,
  onLevelClick,
  loading,
  itemCount = 0
}) => {
  return (
    <Paper elevation={1} sx={{ p: 2 }}>
      <Breadcrumbs sx={{ mb: 1 }}>
        <Button
          onClick={() => onLevelClick(1)}
          color={level === 1 ? "primary" : "inherit"}
          disabled={loading}
          startIcon={level === 1 ? null : <BackIcon />}
        >
          Menu Level 1
        </Button>
        {selectedL1 && (
          <Button
            onClick={() => onLevelClick(2)}
            color={level === 2 ? "primary" : "inherit"}
            disabled={loading}
            startIcon={level === 2 ? null : <BackIcon />}
          >
            {selectedL1.name}
          </Button>
        )}
        {selectedL2 && (
          <Typography color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
            <ArrowDropDownIcon sx={{ mr: 0.5 }} />
            {selectedL2.name}
          </Typography>
        )}
      </Breadcrumbs>

      <Typography variant="h6" sx={{ fontWeight: 600 }}>
        {level === 1 && "Menu Level 1"}
        {level === 2 && `Menu Level 2 → ${selectedL1?.name}`}
        {level === 3 && `Menu Level 3 → ${selectedL2?.name}`}
        <Chip 
          label={`${itemCount} items`} 
          size="small" 
          color="default" 
          variant="outlined"
          sx={{ ml: 2 }}
        />
      </Typography>
    </Paper>
  );
};

export default BreadcrumbNavigation;