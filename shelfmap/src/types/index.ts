export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  icon?: string;
}

export interface Slot {
  itemId: string | null;
  quantity: number;
}

export interface ShelfLayer {
  id: string;
  slots: Slot[];
}

export interface Shelf {
  id: string;
  name: string;
  color: string;
  tag?: string;
  width: number;
  depth: number;
  layers: number;
  position: { x: number; y: number };
  pendingItems: { itemId: string; quantity: number }[];
  layersData: ShelfLayer[];
}

export type UserRole = 'admin' | 'viewer';

export interface GridSize {
  x: number;
  y: number;
}

export interface AppState {
  inventory: InventoryItem[];
  shelves: Shelf[];
  selectedShelfId: string | null;
  userRole: UserRole;
  quickMove: boolean;
  searchQuery: string;
  highlightedShelves: string[];
  highlightedSlots: { shelfId: string; layerId: string; slotIndex: number }[];
  gridSize: GridSize;
}
