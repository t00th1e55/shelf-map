import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import type { AppState, InventoryItem, Shelf, UserRole, GridSize } from '../types';
import { initialInventory, initialShelves, saveState, loadState, resetToDemo } from './mockData';

type Action =
  | { type: 'SET_INVENTORY'; payload: InventoryItem[] }
  | { type: 'SET_SHELVES'; payload: Shelf[] }
  | { type: 'SELECT_SHELF'; payload: string | null }
  | { type: 'SET_ROLE'; payload: UserRole }
  | { type: 'SET_QUICK_MOVE'; payload: boolean }
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_HIGHLIGHTED_SHELVES'; payload: string[] }
  | { type: 'SET_HIGHLIGHTED_SLOTS'; payload: { shelfId: string; layerId: string; slotIndex: number }[] }
  | { type: 'SET_GRID_SIZE'; payload: GridSize }
  | { type: 'ADD_SHELF'; payload: Shelf }
  | { type: 'UPDATE_SHELF'; payload: Shelf }
  | { type: 'DELETE_SHELF'; payload: string }
  | { type: 'MOVE_TO_PENDING'; payload: { shelfId: string; itemId: string; quantity: number } }
  | { type: 'MOVE_TO_SLOT'; payload: { shelfId: string; layerId: string; slotIndex: number; itemId: string; quantity: number } }
  | { type: 'REMOVE_FROM_SLOT'; payload: { shelfId: string; layerId: string; slotIndex: number } }
  | { type: 'UPDATE_INVENTORY_QUANTITY'; payload: { itemId: string; delta: number } }
  | { type: 'RESET_DEMO' }
  | { type: 'LOAD_STATE'; payload: Partial<AppState> };

const defaultState: AppState = {
  inventory: initialInventory,
  shelves: initialShelves,
  selectedShelfId: null,
  userRole: 'admin',
  quickMove: false,
  searchQuery: '',
  highlightedShelves: [],
  highlightedSlots: [],
  gridSize: { x: 12, y: 12 },
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_INVENTORY':
      return { ...state, inventory: action.payload };
    case 'SET_SHELVES':
      return { ...state, shelves: action.payload };
    case 'SELECT_SHELF':
      return { ...state, selectedShelfId: action.payload };
    case 'SET_ROLE':
      return { ...state, userRole: action.payload };
    case 'SET_QUICK_MOVE':
      return { ...state, quickMove: action.payload };
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };
    case 'SET_HIGHLIGHTED_SHELVES':
      return { ...state, highlightedShelves: action.payload };
    case 'SET_HIGHLIGHTED_SLOTS':
      return { ...state, highlightedSlots: action.payload };
    case 'SET_GRID_SIZE':
      return { ...state, gridSize: action.payload };
    case 'ADD_SHELF':
      return { ...state, shelves: [...state.shelves, action.payload] };
    case 'UPDATE_SHELF': {
      const updatedShelf = action.payload;
      const existingShelf = state.shelves.find((s) => s.id === updatedShelf.id);
      
      if (!existingShelf) {
        return {
          ...state,
          shelves: state.shelves.map((s) => (s.id === updatedShelf.id ? updatedShelf : s)),
        };
      }

      // Sync layersData based on layers and width changes
      let syncedLayersData = [...existingShelf.layersData];
      const newLayersCount = updatedShelf.layers;
      const newWidth = updatedShelf.width;
      const oldLayersCount = existingShelf.layers;
      const oldWidth = existingShelf.width;

      // Handle layers count changes
      if (newLayersCount > oldLayersCount) {
        // Add new layers
        for (let i = oldLayersCount; i < newLayersCount; i++) {
          syncedLayersData.push({
            id: `layer-${i}`,
            slots: Array.from({ length: newWidth }, () => ({ itemId: null, quantity: 0 })),
          });
        }
      } else if (newLayersCount < oldLayersCount) {
        // Remove excess layers (validation should prevent this if items exist)
        syncedLayersData = syncedLayersData.slice(0, newLayersCount);
      }

      // Handle width (slots per layer) changes
      if (newWidth !== oldWidth) {
        syncedLayersData = syncedLayersData.map((layer) => {
          if (newWidth > oldWidth) {
            // Add new slots
            const newSlots = Array.from(
              { length: newWidth - oldWidth },
              () => ({ itemId: null, quantity: 0 })
            );
            return { ...layer, slots: [...layer.slots, ...newSlots] };
          } else {
            // Remove excess slots (validation should prevent this if items exist)
            return { ...layer, slots: layer.slots.slice(0, newWidth) };
          }
        });
      }

      const finalShelf = {
        ...updatedShelf,
        layersData: syncedLayersData,
      };

      return {
        ...state,
        shelves: state.shelves.map((s) => (s.id === finalShelf.id ? finalShelf : s)),
      };
    }
    case 'DELETE_SHELF':
      return {
        ...state,
        shelves: state.shelves.filter((s) => s.id !== action.payload),
        selectedShelfId: state.selectedShelfId === action.payload ? null : state.selectedShelfId,
      };
    case 'MOVE_TO_PENDING': {
      const { shelfId, itemId, quantity } = action.payload;
      return {
        ...state,
        shelves: state.shelves.map((s) =>
          s.id === shelfId
            ? {
                ...s,
                pendingItems: s.pendingItems.some((p) => p.itemId === itemId)
                  ? s.pendingItems.map((p) =>
                      p.itemId === itemId ? { ...p, quantity: p.quantity + quantity } : p
                    )
                  : [...s.pendingItems, { itemId, quantity }],
              }
            : s
        ),
        inventory: state.inventory.map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity - quantity } : item
        ),
      };
    }
    case 'MOVE_TO_SLOT': {
      const { shelfId, layerId, slotIndex, itemId, quantity } = action.payload;
      
      // Find the target slot to check if same item exists
      const shelf = state.shelves.find((s) => s.id === shelfId);
      const layer = shelf?.layersData.find((l) => l.id === layerId);
      const targetSlot = layer?.slots[slotIndex];
      const isSameItem = targetSlot?.itemId === itemId;
      
      // Check if this item matches current search - if so, add new slot to highlights
      const item = state.inventory.find((i) => i.id === itemId);
      const isSearchMatch = item && 
        state.searchQuery && 
        item.name.toLowerCase() === state.searchQuery.toLowerCase();
      
      const newSlot = { shelfId, layerId, slotIndex };
      const updatedHighlightedSlots = isSearchMatch
        ? [...state.highlightedSlots.filter(h => !(h.shelfId === shelfId && h.layerId === layerId && h.slotIndex === slotIndex)), newSlot]
        : state.highlightedSlots;
      
      return {
        ...state,
        shelves: state.shelves.map((s) =>
          s.id === shelfId
            ? {
                ...s,
                pendingItems: s.pendingItems.reduce((acc, p) => {
                  if (p.itemId !== itemId) {
                    acc.push(p);
                  } else if (p.quantity > quantity) {
                    acc.push({ ...p, quantity: p.quantity - quantity });
                  }
                  // If p.quantity <= quantity, don't add to acc (remove it)
                  return acc;
                }, [] as typeof s.pendingItems),
                layersData: s.layersData.map((l) =>
                  l.id === layerId
                    ? {
                        ...l,
                        slots: l.slots.map((slot, idx) =>
                          idx === slotIndex
                            ? { itemId, quantity: isSameItem ? slot.quantity + quantity : quantity }
                            : slot
                        ),
                      }
                    : l
                ),
              }
            : s
        ),
        highlightedSlots: updatedHighlightedSlots,
      };
    }
    case 'REMOVE_FROM_SLOT': {
      const { shelfId, layerId, slotIndex } = action.payload;
      const shelf = state.shelves.find((s) => s.id === shelfId);
      const layer = shelf?.layersData.find((l) => l.id === layerId);
      const slot = layer?.slots[slotIndex];
      
      if (!slot || !slot.itemId) return state;

      return {
        ...state,
        shelves: state.shelves.map((s) =>
          s.id === shelfId
            ? {
                ...s,
                layersData: s.layersData.map((l) =>
                  l.id === layerId
                    ? {
                        ...l,
                        slots: l.slots.map((sl, idx) =>
                          idx === slotIndex ? { itemId: null, quantity: 0 } : sl
                        ),
                      }
                    : l
                ),
              }
            : s
        ),
        inventory: state.inventory.map((item) =>
          item.id === slot.itemId ? { ...item, quantity: item.quantity + slot.quantity } : item
        ),
      };
    }
    case 'UPDATE_INVENTORY_QUANTITY':
      return {
        ...state,
        inventory: state.inventory.map((item) =>
          item.id === action.payload.itemId
            ? { ...item, quantity: Math.max(0, item.quantity + action.payload.delta) }
            : item
        ),
      };
    case 'RESET_DEMO': {
      const demoData = resetToDemo();
      return {
        ...defaultState,
        inventory: demoData.inventory,
        shelves: demoData.shelves,
      };
    }
    case 'LOAD_STATE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, defaultState);

  useEffect(() => {
    const saved = loadState();
    if (saved) {
      dispatch({ type: 'LOAD_STATE', payload: saved });
    }
  }, []);

  useEffect(() => {
    saveState({ inventory: state.inventory, shelves: state.shelves, gridSize: state.gridSize });
  }, [state.inventory, state.shelves, state.gridSize]);

  const resetDemo = useCallback(() => {
    dispatch({ type: 'RESET_DEMO' });
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch, resetDemo }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
