import { useMemo } from 'react';
import type { AppState, InventoryItem } from '../types';

interface SearchResult {
  item: InventoryItem | undefined;
  matchingShelves: string[];
  foundSlots: Array<{ shelfId: string; layerId: string; slotIndex: number }>;
}

/**
 * Get all searchable item names from inventory and shelves
 */
export function useSearchableItems(state: AppState): string[] {
  return useMemo(() => {
    const shelfItemNames = new Set<string>();

    for (const shelf of state.shelves) {
      // Check slots in all layers
      for (const layer of shelf.layersData) {
        for (const slot of layer.slots) {
          if (slot.itemId) {
            const item = state.inventory.find((i) => i.id === slot.itemId);
            if (item) shelfItemNames.add(item.name);
          }
        }
      }
      // Check pending items
      for (const pending of shelf.pendingItems) {
        const item = state.inventory.find((i) => i.id === pending.itemId);
        if (item) shelfItemNames.add(item.name);
      }
    }

    // Combine inventory items (qty > 0) with items on shelves
    const inventoryNames = state.inventory
      .filter((item) => item.quantity > 0)
      .map((item) => item.name);

    return Array.from(new Set([...inventoryNames, ...shelfItemNames]));
  }, [state.inventory, state.shelves]);
}

/**
 * Perform search and return results
 */
export function performSearch(state: AppState, query: string): SearchResult {
  const item = state.inventory.find(
    (i) => i.name.toLowerCase() === query.toLowerCase()
  );

  if (!item) {
    return { item: undefined, matchingShelves: [], foundSlots: [] };
  }

  const matchingShelvesSet = new Set<string>();
  const foundSlots: Array<{ shelfId: string; layerId: string; slotIndex: number }> = [];

  for (const shelf of state.shelves) {
    const inPending = shelf.pendingItems.some((p) => p.itemId === item.id);

    for (const layer of shelf.layersData) {
      for (let i = 0; i < layer.slots.length; i++) {
        const slot = layer.slots[i];
        if (slot.itemId === item.id) {
          matchingShelvesSet.add(shelf.id);
          foundSlots.push({ shelfId: shelf.id, layerId: layer.id, slotIndex: i });
        }
      }
    }

    if (inPending) {
      matchingShelvesSet.add(shelf.id);
    }
  }

  return {
    item,
    matchingShelves: Array.from(matchingShelvesSet),
    foundSlots,
  };
}
