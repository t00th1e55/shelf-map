import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Plus, Box, Trash2, Edit2 } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { QuantityDialog } from './QuantityDialog';
import type { InventoryItem, Shelf } from '../types';

const GRID_SIZE = 12;
const CELL_SIZE = 60; // pixels per grid cell

function ShelfCard({
  shelf,
  isHighlighted,
  isSelected,
  onClick,
}: {
  shelf: Shelf;
  isHighlighted: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const { state } = useApp();
  const { isOver, setNodeRef } = useDroppable({
    id: `shelf-${shelf.id}`,
    disabled: state.userRole === 'viewer',
  });

  const pendingCount = shelf.pendingItems.reduce((sum, p) => sum + p.quantity, 0);
  const totalItems = shelf.layersData.reduce(
    (sum, layer) => sum + layer.slots.filter((s) => s.itemId).length,
    0
  );

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      className={`absolute cursor-pointer rounded-lg border-2 p-3 shadow-md transition-all ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-200'
          : isHighlighted
          ? 'animate-pulse border-yellow-400 ring-2 ring-yellow-200'
          : 'border-gray-300 hover:border-blue-400'
      } ${isOver ? 'ring-4 ring-green-300' : ''}`}
      style={{
        left: shelf.position.x * CELL_SIZE,
        top: shelf.position.y * CELL_SIZE,
        width: shelf.width * CELL_SIZE,
        height: shelf.depth * CELL_SIZE,
        backgroundColor: shelf.color + '30',
        borderColor: shelf.color,
      }}
    >
      <div className="flex h-full flex-col justify-between overflow-hidden">
        <div className="flex items-start justify-between">
          <span className="truncate text-xs font-semibold" style={{ color: shelf.color }}>
            {shelf.name}
          </span>
          {shelf.tag && (
            <span className="ml-1 rounded bg-gray-100 px-1 text-[10px] text-gray-600">
              {shelf.tag}
            </span>
          )}
        </div>
        <div className="flex items-end justify-between text-[10px] text-gray-500">
          <span>{shelf.layers}L</span>
          <div className="flex gap-1">
            {pendingCount > 0 && (
              <span className="rounded bg-yellow-100 px-1 text-yellow-700">
                +{pendingCount}
              </span>
            )}
            {totalItems > 0 && (
              <span className="rounded bg-blue-100 px-1 text-blue-700">
                {totalItems}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ShelfEditorProps {
  isOpen: boolean;
  shelf: Shelf | null;
  onClose: () => void;
  onSave: (shelf: Shelf) => void;
}

function ShelfEditor({ isOpen, shelf, onClose, onSave }: ShelfEditorProps) {
  const [name, setName] = useState(shelf?.name || '');
  const [tag, setTag] = useState(shelf?.tag || '');
  const [color, setColor] = useState(shelf?.color || '#6366f1');
  const [width, setWidth] = useState(shelf?.width || 3);
  const [depth, setDepth] = useState(shelf?.depth || 2);
  const [layers, setLayers] = useState(shelf?.layers || 3);

  if (!isOpen || !shelf) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...shelf,
      name,
      tag,
      color,
      width,
      depth,
      layers,
    });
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
                max={6}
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
                max={6}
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
                max={10}
                value={layers}
                onChange={(e) => setLayers(parseInt(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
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

export function TopView() {
  const { state, dispatch } = useApp();
  const [showDialog, setShowDialog] = useState(false);
  const [dialogItem, setDialogItem] = useState<InventoryItem | null>(null);
  const [dialogShelfId, setDialogShelfId] = useState<string | null>(null);
  const [editingShelf, setEditingShelf] = useState<Shelf | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  const handleShelfClick = (shelfId: string) => {
    dispatch({ type: 'SELECT_SHELF', payload: shelfId });
  };

  const handleDialogConfirm = (quantity: number) => {
    if (dialogItem && dialogShelfId) {
      dispatch({
        type: 'MOVE_TO_PENDING',
        payload: { shelfId: dialogShelfId, itemId: dialogItem.id, quantity },
      });
    }
    setShowDialog(false);
    setDialogItem(null);
    setDialogShelfId(null);
  };

  const handleAddShelf = () => {
    const newShelf: Shelf = {
      id: `new-${Date.now()}`,
      name: 'New Shelf',
      color: '#6366f1',
      tag: '',
      width: 3,
      depth: 2,
      layers: 3,
      slotsPerLayer: 6,
      position: { x: 1, y: 1 },
      pendingItems: [],
      layersData: Array.from({ length: 3 }, (_, i) => ({
        id: `layer-${i}`,
        slots: Array.from({ length: 6 }, () => ({ itemId: null, quantity: 0 })),
      })),
    };
    setEditingShelf(newShelf);
    setShowEditor(true);
  };

  const handleEditShelf = (shelf: Shelf) => {
    setEditingShelf(shelf);
    setShowEditor(true);
  };

  const handleDeleteShelf = (shelfId: string) => {
    if (confirm('Delete this shelf? Items will return to inventory.')) {
      const shelf = state.shelves.find((s) => s.id === shelfId);
      if (shelf) {
        shelf.pendingItems.forEach((p) => {
          dispatch({
            type: 'UPDATE_INVENTORY_QUANTITY',
            payload: { itemId: p.itemId, delta: p.quantity },
          });
        });
        shelf.layersData.forEach((layer) => {
          layer.slots.forEach((slot) => {
            if (slot.itemId) {
              dispatch({
                type: 'UPDATE_INVENTORY_QUANTITY',
                payload: { itemId: slot.itemId, delta: slot.quantity },
              });
            }
          });
        });
      }
      dispatch({ type: 'DELETE_SHELF', payload: shelfId });
    }
  };

  const handleSaveShelf = (shelf: Shelf) => {
    if (shelf.id.startsWith('new-')) {
      const newShelf = { ...shelf, id: `shelf-${Date.now()}` };
      dispatch({ type: 'ADD_SHELF', payload: newShelf });
    } else {
      dispatch({ type: 'UPDATE_SHELF', payload: shelf });
    }
  };

  const selectedShelf = state.shelves.find((s) => s.id === state.selectedShelfId);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <Box className="h-5 w-5 text-gray-600" />
          <h2 className="font-semibold text-gray-800">Floor Plan</h2>
        </div>
        {state.userRole === 'admin' && (
          <div className="flex gap-2">
            {selectedShelf && (
              <>
                <button
                  onClick={() => handleEditShelf(selectedShelf)}
                  className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Edit2 className="h-4 w-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteShelf(selectedShelf.id)}
                  className="flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </>
            )}
            <button
              onClick={handleAddShelf}
              className="flex items-center gap-1 rounded-lg bg-blue-500 px-3 py-1.5 text-sm text-white hover:bg-blue-600"
            >
              <Plus className="h-4 w-4" />
              Add Shelf
            </button>
          </div>
        )}
      </div>

      <div className="relative flex-1 overflow-auto bg-gray-100 p-6">
        {/* Grid Container with Axis Labels */}
        <div className="relative mx-auto" style={{ width: (GRID_SIZE + 1) * CELL_SIZE }}>
          {/* Y-Axis Labels (Left) */}
          <div className="absolute -left-8 top-0 flex flex-col">
            {Array.from({ length: GRID_SIZE }, (_, i) => (
              <div key={i} className="flex items-center justify-center text-xs text-gray-500" style={{ height: CELL_SIZE }}>
                {i + 1}
              </div>
            ))}
          </div>

          {/* X-Axis Labels (Top) */}
          <div className="absolute -top-6 left-0 flex">
            {Array.from({ length: GRID_SIZE }, (_, i) => (
              <div key={i} className="flex items-center justify-center text-xs text-gray-500" style={{ width: CELL_SIZE }}>
                {i + 1}
              </div>
            ))}
          </div>

          {/* Main Grid */}
          <div
            className="relative rounded-lg bg-white shadow-lg"
            style={{
              width: GRID_SIZE * CELL_SIZE,
              height: GRID_SIZE * CELL_SIZE,
              backgroundImage: `
                linear-gradient(to right, #e5e7eb 1px, transparent 1px),
                linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
              `,
              backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
            }}
          >
            {/* Grid Border */}
            <div className="pointer-events-none absolute inset-0 rounded-lg border-2 border-gray-400" />

            {/* Shelves */}
            {state.shelves.map((shelf) => (
              <ShelfCard
                key={shelf.id}
                shelf={shelf}
                isHighlighted={state.highlightedShelves.includes(shelf.id)}
                isSelected={state.selectedShelfId === shelf.id}
                onClick={() => handleShelfClick(shelf.id)}
              />
            ))}
          </div>
        </div>
      </div>

      <QuantityDialog
        isOpen={showDialog}
        item={dialogItem}
        maxQuantity={dialogItem?.quantity || 0}
        onConfirm={handleDialogConfirm}
        onCancel={() => setShowDialog(false)}
      />

      <ShelfEditor
        isOpen={showEditor}
        shelf={editingShelf}
        onClose={() => setShowEditor(false)}
        onSave={handleSaveShelf}
      />
    </div>
  );
}
