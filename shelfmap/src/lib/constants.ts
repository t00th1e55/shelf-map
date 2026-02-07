import type { GridSize } from '../types';

// Grid
export const CELL_SIZE = 60;
export const MIN_GRID_SIZE = 5;
export const MAX_GRID_SIZE = 50;
export const DEFAULT_GRID_SIZE: GridSize = { x: 12, y: 12 };

// Shelf
export const MAX_SHELF_WIDTH = 6;
export const MAX_SHELF_DEPTH = 6;
export const MAX_SHELF_LAYERS = 10;

// Storage
export const STORAGE_KEY = 'shelfmap-state';

// UI
export const SNACKBAR_DURATION = 4000;
