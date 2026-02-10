// BreadcrumbNavigation.tsx - Updated for 4 levels
import React from 'react';
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Home as HomeIcon,
  ChevronRight as ChevronRightIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';

interface BreadcrumbNavigationProps {
  level: number;
  selectedL1: any | null;
  selectedL2: any | null;
  selectedL3: any | null; // Add for level 3 selection
  onLevelClick: (level: number) => void;
  loading: boolean;
  itemCount: number;
}

const BreadcrumbNavigation: React.FC<BreadcrumbNavigationProps> = ({
  level,
  selectedL1,
  selectedL2,
  selectedL3,
  onLevelClick,
  loading,
  itemCount,
}) => {
  const getLevelColor = (levelNum: number) => {
    switch (levelNum) {
      case 1: return 'primary.main';
      case 2: return 'secondary.main';
      case 3: return 'warning.main';
      case 4: return 'success.main';
      default: return 'text.primary';
    }
  };

  const getLevelIcon = (levelNum: number) => {
    switch (levelNum) {
      case 1: return '🌍'; // Country
      case 2: return '🏛️';  // State
      case 3: return '🗺️';  // District
      case 4: return '🏙️';  // City
      default: return '📍';
    }
  };

  const getLevelLabel = (levelNum: number) => {
    switch (levelNum) {
      case 1: return 'Country';
      case 2: return 'State';
      case 3: return 'District';
      case 4: return 'City';
      default: return `Level ${levelNum}`;
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs 
          separator={<ChevronRightIcon fontSize="small" />} 
          aria-label="breadcrumb"
          sx={{
            '& .MuiBreadcrumbs-separator': {
              mx: 0.5,
            }
          }}
        >
          {/* Home/Level 1 - Country */}
          <Link
            component="button"
            variant="body1"
            onClick={() => onLevelClick(1)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: level === 1 ? getLevelColor(1) : 'text.primary',
              fontWeight: level === 1 ? 600 : 400,
              textDecoration: 'none',
              '&:hover': {
                textDecoration: 'underline',
              },
              cursor: level !== 1 ? 'pointer' : 'default',
              opacity: level !== 1 ? 0.8 : 1,
            }}
            disabled={level === 1}
          >
            <HomeIcon fontSize="small" />
            <span>{getLevelLabel(1)}</span>
            {level === 1 && (
              <Chip
                label={itemCount}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
            )}
          </Link>

          {/* Level 2 - State */}
          {level >= 2 && selectedL1 && (
            <Link
              component="button"
              variant="body1"
              onClick={() => onLevelClick(2)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: level === 2 ? getLevelColor(2) : 'text.primary',
                fontWeight: level === 2 ? 600 : 400,
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                },
                cursor: level !== 2 ? 'pointer' : 'default',
                opacity: level !== 2 ? 0.8 : 1,
              }}
              disabled={level === 2}
            >
              <span>{getLevelIcon(2)}</span>
              <span>{selectedL1.name}</span>
              {level === 2 && (
                <Chip
                  label={itemCount}
                  size="small"
                  color="secondary"
                  variant="outlined"
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
              )}
            </Link>
          )}

          {/* Level 3 - District */}
          {level >= 3 && selectedL2 && (
            <Link
              component="button"
              variant="body1"
              onClick={() => onLevelClick(3)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: level === 3 ? getLevelColor(3) : 'text.primary',
                fontWeight: level === 3 ? 600 : 400,
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                },
                cursor: level !== 3 ? 'pointer' : 'default',
                opacity: level !== 3 ? 0.8 : 1,
              }}
              disabled={level === 3}
            >
              <span>{getLevelIcon(3)}</span>
              <span>{selectedL2.name}</span>
              {level === 3 && (
                <Chip
                  label={itemCount}
                  size="small"
                  color="warning"
                  variant="outlined"
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
              )}
            </Link>
          )}

          {/* Level 4 - City (Non-clickable - leaf node) */}
          {level === 4 && selectedL3 && (
            <Typography
              variant="body1"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: getLevelColor(4),
                fontWeight: 600,
              }}
            >
              <span>{getLevelIcon(4)}</span>
              <span>{selectedL3.name}</span>
              <Chip
                label={itemCount}
                size="small"
                color="success"
                variant="outlined"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
            </Typography>
          )}
        </Breadcrumbs>

        {/* Current Level Indicator */}
        <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
          <Chip
            label={`${getLevelLabel(level)} (Level ${level})`}
            size="small"
            color={level === 1 ? "primary" : 
                   level === 2 ? "secondary" : 
                   level === 3 ? "warning" : "success"}
            sx={{ 
              fontWeight: 600,
              borderRadius: 1,
              px: 1,
            }}
          />
        </Box>
      </Box>

      {/* Status Indicator */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* Loading Indicator */}
        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={20} />
            <Typography variant="caption" color="text.secondary">
              Loading...
            </Typography>
          </Box>
        )}

        {/* Item Count */}
        <Typography variant="body2" color="text.secondary">
          {itemCount} {getLevelLabel(level).toLowerCase()}{itemCount !== 1 ? 's' : ''}
        </Typography>

        {/* Refresh Button */}
        <Tooltip title="Refresh">
          <IconButton
            size="small"
            onClick={() => onLevelClick(level)}
            disabled={loading}
            sx={{
              bgcolor: 'action.hover',
              '&:hover': {
                bgcolor: 'action.selected',
              }
            }}
          >
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default BreadcrumbNavigation;