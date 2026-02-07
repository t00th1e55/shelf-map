import type { InventoryItem, Shelf, GridSize } from '../types';
import { DEFAULT_GRID_SIZE } from '../lib/constants';

const STORAGE_KEY = 'shelfmap-state';

export const initialInventory: InventoryItem[] = [
  { id: 'inv-1', name: 'Screwdriver', quantity: 50, icon: 'Wrench' },
  { id: 'inv-2', name: 'Hammer', quantity: 25, icon: 'Hammer' },
  { id: 'inv-3', name: 'Wrench Set', quantity: 15, icon: 'Wrench' },
  { id: 'inv-4', name: 'Nut M4', quantity: 100, icon: 'Circle' },
  { id: 'inv-5', name: 'Bolt M4', quantity: 80, icon: 'Minus' },
  { id: 'inv-6', name: 'Screw Phillips', quantity: 200, icon: 'Plus' },
  { id: 'inv-7', name: 'Screw Flathead', quantity: 150, icon: 'Minus' },
  { id: 'inv-8', name: 'Drill Bit Set', quantity: 10, icon: 'Circle' },
  { id: 'inv-9', name: 'Measuring Tape', quantity: 30, icon: 'Ruler' },
  { id: 'inv-10', name: 'Level Tool', quantity: 12, icon: 'AlignHorizontal' },
  { id: 'inv-11', name: 'Pliers', quantity: 40, icon: 'Scissors' },
  { id: 'inv-12', name: 'Wire Cutter', quantity: 35, icon: 'Scissors' },
];

const createEmptySlots = (count: number) =>
  Array.from({ length: count }, () => ({ itemId: null, quantity: 0 }));

const createEmptyLayers = (layers: number, slotsPerLayer: number) =>
  Array.from({ length: layers }, (_, i) => ({
    id: `layer-${i}`,
    slots: createEmptySlots(slotsPerLayer),
  }));

export const initialShelves: Shelf[] = [
  {
    id: 'shelf-1',
    name: 'Tools A1',
    color: '#3b82f6',
    tag: 'Hand Tools',
    width: 4,
    depth: 2,
    layers: 4,
    position: { x: 2, y: 2 },
    pendingItems: [],
    layersData: createEmptyLayers(4, 4),
  },
  {
    id: 'shelf-2',
    name: 'Hardware B2',
    color: '#10b981',
    tag: 'Fasteners',
    width: 3,
    depth: 2,
    layers: 3,
    position: { x: 8, y: 3 },
    pendingItems: [],
    layersData: createEmptyLayers(3, 3),
  },
  {
    id: 'shelf-3',
    name: 'Power Tools C1',
    color: '#f59e0b',
    tag: 'Electric',
    width: 5,
    depth: 3,
    layers: 3,
    position: { x: 4, y: 8 },
    pendingItems: [],
    layersData: createEmptyLayers(3, 5),
  },
];

export { DEFAULT_GRID_SIZE } from '../lib/constants';

interface SavedState {
  inventory: InventoryItem[];
  shelves: Shelf[];
  gridSize?: GridSize;
}

export const saveState = (state: SavedState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const loadState = (): SavedState | null => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  }
  return null;
};

export const resetToDemo = () => {
  localStorage.removeItem(STORAGE_KEY);
  return {
    inventory: [...initialInventory],
    shelves: JSON.parse(JSON.stringify(initialShelves)),
    gridSize: DEFAULT_GRID_SIZE,
  };
};
