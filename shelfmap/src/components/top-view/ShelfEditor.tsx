import { useState } from 'react';
import {
  validateWidthReduction,
  validateLayerReduction,
} from '../../lib/shelf-validators';
import { MAX_SHELF_WIDTH, MAX_SHELF_DEPTH, MAX_SHELF_LAYERS } from '../../lib/constants';
import type { Shelf } from '../../types';

interface ShelfEditorProps {
  isOpen: boolean;
  shelf: Shelf | null;
  originalShelf: Shelf | null;
  onClose: () => void;
  onSave: (shelf: Shelf) => void;
  onValidationError: (title: string, message: string) => void;
}

export function ShelfEditor({
  isOpen,
  shelf,
  originalShelf,
  onClose,
  onSave,
  onValidationError,
}: ShelfEditorProps) {
  const [name, setName] = useState(shelf?.name || '');
  const [tag, setTag] = useState(shelf?.tag || '');
  const [color, setColor] = useState(shelf?.color || '#6366f1');
  const [width, setWidth] = useState(shelf?.width || 3);
  const [depth, setDepth] = useState(shelf?.depth || 2);
  const [layers, setLayers] = useState(shelf?.layers || 3);

  if (!isOpen || !shelf) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedShelf = { ...shelf, name, tag, color, width, depth, layers };

    // Validate width reduction
    if (originalShelf && width < originalShelf.width) {
      const { canDecrease, blockingSlots } = validateWidthReduction(originalShelf, width);
      if (!canDecrease && blockingSlots) {
        const message = blockingSlots
          .map(({ slot, layers }) => `  - Slot ${slot}: Layer ${layers.join(', ')}`)
          .join('\n');
        onValidationError(
          'Cannot Reduce Width',
          `The following slots contain items:\n${message}\n\nPlease remove items from these slots first.`
        );
        return;
      }
    }

    // Validate layer reduction
    if (originalShelf && layers < originalShelf.layers) {
      const { canDecrease, blockingLayers } = validateLayerReduction(originalShelf, layers);
      if (!canDecrease && blockingLayers) {
        const errorMsg = `The following layers contain items:\n${blockingLayers
          .map((l) => `  - Layer ${l}`)
          .join(
            '\n')}\n\nPlease empty these layers first (remove all items).`;
        onValidationError('Cannot Reduce Layers', errorMsg);
        return;
      }
    }

    onSave(updatedShelf);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h3 className="mb-4 text-lg font-semibold text-gray-800">
          {shelf.id.startsWith('new-') ? 'Add Shelf' : 'Edit Shelf'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm text-gray-600">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm text-gray-600">Tag</label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Color</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 w-full rounded-lg border border-gray-300"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-sm text-gray-600">Width</label>
              <input
                type="number"
                min={1}
                max={MAX_SHELF_WIDTH}
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Depth</label>
              <input
                type="number"
                min={1}
                max={MAX_SHELF_DEPTH}
                value={depth}
                onChange={(e) => setDepth(parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-gray-600">Layers</label>
              <input
                type="number"
                min={1}
                max={MAX_SHELF_LAYERS}
                value={layers}
                onChange={(e) => setLayers(parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            <p className="font-medium">Note:</p>
            <p className="mt-1 text-xs">
              - Width = Number of slots per layer (shown in Front View)
            </p>
            <p className="mt-1 text-xs">
              - Depth = Shelf depth in Floor Plan (does not affect slot count)
            </p>
          </div>
          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-blue-500 px-4 py-2 text-sm text-white hover:bg-blue-600"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
