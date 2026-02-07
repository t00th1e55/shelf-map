import type { Shelf } from '../types';

/**
 * Get the layer indices that have items at a specific slot index
 */
export function getLayersWithItemsAtSlotIndex(shelf: Shelf, slotIndex: number): number[] {
  const layersWithItems: number[] = [];
  shelf.layersData.forEach((layer, layerIdx) => {
    if (layer.slots[slotIndex]?.itemId) {
      layersWithItems.push(layerIdx + 1);
    }
  });
  return layersWithItems;
}

/**
 * Get the indices of all layers that contain items
 */
export function getOccupiedLayerIndices(shelf: Shelf): number[] {
  const occupied: number[] = [];
  shelf.layersData.forEach((layer, layerIdx) => {
    const hasItems = layer.slots.some((slot) => slot.itemId !== null && slot.itemId !== '');
    if (hasItems) {
      occupied.push(layerIdx);
    }
  });
  return occupied;
}

/**
 * Check if a shelf can have its width reduced
 * Returns an object with canDecrease flag and details about blocking slots
 */
export function validateWidthReduction(
  shelf: Shelf,
  newWidth: number
): { canDecrease: boolean; blockingSlots?: Array<{ slot: number; layers: number[] }> } {
  const slotIndicesToRemove: Array<{ slot: number; layers: number[] }> = [];

  for (let i = newWidth; i < shelf.width; i++) {
    const layersWithItems = getLayersWithItemsAtSlotIndex(shelf, i);
    if (layersWithItems.length > 0) {
      slotIndicesToRemove.push({ slot: i + 1, layers: layersWithItems });
    }
  }

  if (slotIndicesToRemove.length > 0) {
    return { canDecrease: false, blockingSlots: slotIndicesToRemove };
  }

  return { canDecrease: true };
}

/**
 * Check if a shelf can have its layer count reduced
 * Returns an object with canDecrease flag and details about blocking layers
 */
export function validateLayerReduction(
  shelf: Shelf,
  newLayers: number
): { canDecrease: boolean; blockingLayers?: number[] } {
  const occupiedLayers = getOccupiedLayerIndices(shelf)
    .filter((idx) => idx >= newLayers)
    .map((idx) => idx + 1);

  if (occupiedLayers.length > 0) {
    return { canDecrease: false, blockingLayers: occupiedLayers };
  }

  return { canDecrease: true };
}

/**
 * Check if grid X size can be decreased
 */
export function canDecreaseGridX(
  shelves: Shelf[],
  newX: number
): { canDecrease: boolean; blockingShelf?: string } {
  for (const shelf of shelves) {
    const shelfRightEdge = shelf.position.x + shelf.width;
    if (shelfRightEdge > newX) {
      return { canDecrease: false, blockingShelf: shelf.name };
    }
  }
  return { canDecrease: true };
}

/**
 * Check if grid Y size can be decreased
 */
export function canDecreaseGridY(
  shelves: Shelf[],
  newY: number
): { canDecrease: boolean; blockingShelf?: string } {
  for (const shelf of shelves) {
    const shelfBottomEdge = shelf.position.y + shelf.depth;
    if (shelfBottomEdge > newY) {
      return { canDecrease: false, blockingShelf: shelf.name };
    }
  }
  return { canDecrease: true };
}
