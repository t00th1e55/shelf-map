import { useState, useCallback } from 'react';
import { useDraggable, useDroppable, useDndMonitor } from '@dnd-kit/core';
import { Plus, Box, Trash2, Edit2, Move, RotateCw, AlertTriangle } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { QuantityDialog } from './QuantityDialog';
import { GridSizeControl } from './GridSizeControl';
import { Snackbar } from './Snackbar';
import type { InventoryItem, Shelf } from '../types';

export const CELL_SIZE = 60;

interface DragPreviewState {
  isDragging: boolean;
  shelfId: string | null;
  x: number;
  y: number;
  width: number;
  depth: number;
  color: string;
}

// Validation helpers
function getLayersWithItemsAtSlotIndex(shelf: Shelf, slotIndex: number): number[] {
  const layersWithItems: number[] = [];
  shelf.layersData.forEach((layer, layerIdx) => {
    if (layer.slots[slotIndex]?.itemId) {
      layersWithItems.push(layerIdx + 1);
    }
  });
  return layersWithItems;
}

function getOccupiedLayerIndices(shelf: Shelf): number[] {
  const occupied: number[] = [];
  shelf.layersData.forEach((layer, layerIdx) => {
    const hasItems = layer.slots.some(slot => slot.itemId !== null && slot.itemId !== '');
    if (hasItems) {
      occupied.push(layerIdx);
    }
  });
  return occupied;
}

interface AlertDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

function AlertDialog({ isOpen, title, message, onClose }: AlertDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <div className="flex items-center gap-3 text-amber-600">
          <AlertTriangle className="h-6 w-6" />
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
        <p className="mt-3 text-gray-600 whitespace-pre-line">{message}</p>
        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-blue-500 px-4 py-2 text-sm text-white hover:bg-blue-600"
          >
            ตกลง
          </button>
        </div>
      </div>
    </div>
  );
}

function GridArea({ onGridClick, onShelfSelect }: { onGridClick?: () => void; onShelfSelect?: () => void }) {
  const { state, dispatch } = useApp();
  const { gridSize, shelves, userRole, selectedShelfId, highlightedShelves } = state;
  
  const { isOver, setNodeRef } = useDroppable({
    id: 'grid-background',
    disabled: userRole === 'viewer',
  });

  const [dragPreview, setDragPreview] = useState<DragPreviewState>({
    isDragging: false,
    shelfId: null,
    x: 0,
    y: 0,
    width: 0,
    depth: 0,
    color: '',
  });

  // Monitor drag events to show preview
  useDndMonitor({
    onDragMove: useCallback((event: { active: { id: string | number; data: { current?: { shelf?: Shelf } } }; delta: { x: number; y: number } }) => {
      const activeId = event.active.id.toString();
      if (activeId.startsWith('move-shelf-')) {
        const shelf = event.active.data.current?.shelf;
        if (shelf) {
          // Calculate new position based on delta movement
          const x = Math.round((event.delta.x + shelf.position.x * CELL_SIZE) / CELL_SIZE);
          const y = Math.round((event.delta.y + shelf.position.y * CELL_SIZE) / CELL_SIZE);
          const clampedX = Math.max(0, Math.min(gridSize.x - shelf.width, x));
          const clampedY = Math.max(0, Math.min(gridSize.y - shelf.depth, y));
          const snappedX = clampedX * CELL_SIZE;
          const snappedY = clampedY * CELL_SIZE;
          
          setDragPreview({
            isDragging: true,
            shelfId: shelf.id,
            x: snappedX,
            y: snappedY,
            width: shelf.width * CELL_SIZE,
            depth: shelf.depth * CELL_SIZE,
            color: shelf.color,
          });
        }
      }
    }, [gridSize.x, gridSize.y]),
    onDragEnd: useCallback(() => {
      setDragPreview((prev) => ({ ...prev, isDragging: false }));
    }, []),
    onDragCancel: useCallback(() => {
      setDragPreview((prev) => ({ ...prev, isDragging: false }));
    }, []),
  });

  const handleShelfClick = (shelfId: string) => {
    dispatch({ type: 'SELECT_SHELF', payload: shelfId });
    onShelfSelect?.();
  };

  // Generate dynamic axis labels based on gridSize
  const xAxisLabels = Array.from({ length: gridSize.x }, (_, i) => i + 1);
  const yAxisLabels = Array.from({ length: gridSize.y }, (_, i) => i + 1);

  return (
    <div className="relative mx-auto" style={{ width: (gridSize.x + 1) * CELL_SIZE }}>
      {/* Y-Axis Labels (Left) */}
      <div className="absolute -left-8 top-0 flex flex-col">
        {yAxisLabels.map((label) => (
          <div key={label} className="flex items-center justify-center text-xs text-gray-500" style={{ height: CELL_SIZE }}>
            {label}
          </div>
        ))}
      </div>

      {/* X-Axis Labels (Top) */}
      <div className="absolute -top-6 left-0 flex">
        {xAxisLabels.map((label) => (
          <div key={label} className="flex items-center justify-center text-xs text-gray-500" style={{ width: CELL_SIZE }}>
            {label}
          </div>
        ))}
      </div>

      {/* Main Grid - Droppable for shelf movement */}
      <div
        ref={setNodeRef}
        onClick={(e) => {
          // Only trigger if clicking directly on the grid background (not on a shelf)
          if (e.target === e.currentTarget && onGridClick) {
            onGridClick();
          }
        }}
        className={`relative rounded-lg bg-white shadow-lg ${isOver ? 'ring-4 ring-blue-300' : ''}`}
        style={{
          width: gridSize.x * CELL_SIZE,
          height: gridSize.y * CELL_SIZE,
          backgroundImage: `
            linear-gradient(to right, #e5e7eb 1px, transparent 1px),
            linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
          `,
          backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
        }}
      >
        {/* Grid Border */}
        <div className="pointer-events-none absolute inset-0 rounded-lg border-2 border-gray-400" />

        {/* Ghost/Preview of dragged shelf */}
        {dragPreview.isDragging && (
          <div
            className="pointer-events-none absolute rounded-lg border-2 border-dashed shadow-lg"
            style={{
              left: dragPreview.x,
              top: dragPreview.y,
              width: dragPreview.width,
              height: dragPreview.depth,
              backgroundColor: dragPreview.color + '20',
              borderColor: dragPreview.color,
              zIndex: 100,
            }}
          >
            <div className="flex h-full items-center justify-center">
              <span className="text-xs font-medium text-gray-500">Drop here</span>
            </div>
          </div>
        )}

        {/* Shelves */}
        {shelves.map((shelf) => (
          <ShelfCard
            key={shelf.id}
            shelf={shelf}
            isHighlighted={highlightedShelves.includes(shelf.id)}
            isSelected={selectedShelfId === shelf.id}
            onClick={() => handleShelfClick(shelf.id)}
          />
        ))}
      </div>
    </div>
  );
}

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
  const { attributes, listeners, setNodeRef: setDraggableRef, isDragging } = useDraggable({
    id: `move-shelf-${shelf.id}`,
    data: { shelf, type: 'shelf-move' },
    disabled: state.userRole === 'viewer',
  });
  
  // Disable droppable when dragging this shelf to prevent self-blocking
  const { isOver, setNodeRef: setDroppableRef } = useDroppable({
    id: `shelf-${shelf.id}`,
    disabled: state.userRole === 'viewer' || isDragging,
  });

  const setNodeRef = (node: HTMLElement | null) => {
    setDroppableRef(node);
    setDraggableRef(node);
  };

  const pendingCount = shelf.pendingItems.reduce((sum, p) => sum + p.quantity, 0);
  const totalItems = shelf.layersData.reduce(
    (sum, layer) => sum + layer.slots.filter((s) => s.itemId).length,
    0
  );

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => {
        if (!isDragging) onClick();
      }}
      className={`absolute cursor-move rounded-lg border-2 p-2 shadow-md transition-all ${
        isHighlighted
          ? 'animate-search-pulse border-red-500 bg-red-50 shadow-lg shadow-red-300 ring-4 ring-red-300'
          : isSelected
          ? 'border-blue-500 ring-2 ring-blue-200'
          : 'border-gray-300'
      } ${isOver ? 'ring-4 ring-green-300' : ''} ${isDragging ? 'opacity-50' : ''}`}
      style={{
        left: shelf.position.x * CELL_SIZE,
        top: shelf.position.y * CELL_SIZE,
        width: shelf.width * CELL_SIZE,
        height: shelf.depth * CELL_SIZE,
        backgroundColor: shelf.color + '40',
        borderColor: shelf.color,
      }}
    >
      <div className="flex h-full flex-col justify-between overflow-hidden">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1">
            <Move className="h-3 w-3" style={{ color: shelf.color }} />
            <span className="truncate text-xs font-semibold" style={{ color: shelf.color }}>
              {shelf.name}
            </span>
          </div>
          {shelf.tag && (
            <span className="ml-1 rounded bg-white/80 px-1 text-[10px] text-gray-600">
              {shelf.tag}
            </span>
          )}
        </div>
        <div className="flex items-end justify-between text-[10px] text-gray-600">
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
  originalShelf: Shelf | null;
  onClose: () => void;
  onSave: (shelf: Shelf) => void;
  onValidationError: (title: string, message: string) => void;
}

function ShelfEditor({ isOpen, shelf, originalShelf, onClose, onSave, onValidationError }: ShelfEditorProps) {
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
    
    // Validation: Check if width is being reduced
    if (originalShelf && width < originalShelf.width) {
      const slotIndicesToRemove = [];
      for (let i = width; i < originalShelf.width; i++) {
        const layersWithItems = getLayersWithItemsAtSlotIndex(originalShelf, i);
        if (layersWithItems.length > 0) {
          slotIndicesToRemove.push({ slot: i + 1, layers: layersWithItems });
        }
      }
      
      if (slotIndicesToRemove.length > 0) {
        const message = slotIndicesToRemove.map(
          ({ slot, layers }) => `  - Slot ${slot}: Layer ${layers.join(', ')}`
        ).join('\n');
        onValidationError('ไม่สามารถลดความกว้างได้', `Slot ต่อไปนี้มี Item อยู่:\n${message}\n\nกรุณาลบ Item ออกจาก Slot ก่อน`);
        return;
      }
    }
    
    // Validation: Check if layers is being reduced
    if (originalShelf && layers < originalShelf.layers) {
      const occupiedLayers = getOccupiedLayerIndices(originalShelf)
        .filter(idx => idx >= layers)
        .map(idx => idx + 1);
      
      if (occupiedLayers.length > 0) {
        const errorMsg = `Layer ต่อไปนี้มี Item อยู่:\n${occupiedLayers.map(l => `  - Layer ${l}`).join('\n')}\n\nกรุณาทำให้ Layer ว่างก่อน (ลบ Item ออก)`;
        onValidationError('ไม่สามารถลดจำนวน Layer ได้', errorMsg);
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
          <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            <p className="font-medium">หมายเหตุ:</p>
            <p className="text-xs mt-1">
              - Width = จำนวน Slot ในแต่ละ Layer (แสดงในหน้า Front View)
            </p>
            <p className="text-xs mt-1">
              - Depth = ความลึกของ Shelf (แสดงเฉพาะใน Floor Plan เท่านั้น ไม่มีผลต่อจำนวน Slot)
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

export function TopView({ onGridClick, onShelfSelect }: { onGridClick?: () => void; onShelfSelect?: () => void }) {
  const { state, dispatch } = useApp();
  const [showDialog, setShowDialog] = useState(false);
  const [dialogItem, setDialogItem] = useState<InventoryItem | null>(null);
  const [dialogShelfId, setDialogShelfId] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ isOpen: boolean; title: string; message: string }>({
    isOpen: false,
    title: '',
    message: '',
  });
  const [snackbar, setSnackbar] = useState<{ isOpen: boolean; message: string }>({
    isOpen: false,
    message: '',
  });
  const [editingShelf, setEditingShelf] = useState<Shelf | null>(null);
  const [originalShelf, setOriginalShelf] = useState<Shelf | null>(null);
  const [showEditor, setShowEditor] = useState(false);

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
      position: { x: 1, y: 1 },
      pendingItems: [],
      layersData: Array.from({ length: 3 }, (_, i) => ({
        id: `layer-${i}`,
        slots: Array.from({ length: 3 }, () => ({ itemId: null, quantity: 0 })),
      })),
    };
    setEditingShelf(newShelf);
    setShowEditor(true);
  };

  const handleEditShelf = (shelf: Shelf) => {
    setOriginalShelf(shelf);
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

  const handleRotateShelf = (shelf: Shelf) => {
    // Swap width and depth for rotation
    const newWidth = shelf.depth;
    const newDepth = shelf.width;
    
    // Check bounds and adjust position if needed
    const maxX = state.gridSize.x - newWidth;
    const maxY = state.gridSize.y - newDepth;
    const newX = Math.min(shelf.position.x, maxX);
    const newY = Math.min(shelf.position.y, maxY);
    
    dispatch({
      type: 'UPDATE_SHELF',
      payload: { 
        ...shelf, 
        width: newWidth, 
        depth: newDepth,
        position: { x: Math.max(0, newX), y: Math.max(0, newY) }
      },
    });
  };

  const selectedShelf = state.shelves.find((s) => s.id === state.selectedShelfId);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <Box className="h-5 w-5 text-gray-600" />
          <h2 className="font-semibold text-gray-800">Floor Plan</h2>
          <GridSizeControl onValidationError={(message) => setSnackbar({ isOpen: true, message })} />
        </div>
        {state.userRole === 'admin' && (
          <div className="flex gap-2">
            {selectedShelf && (
              <>
                <button
                  onClick={() => handleRotateShelf(selectedShelf)}
                  className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <RotateCw className="h-4 w-4" />
                  Rotate
                </button>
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
        <GridArea onGridClick={onGridClick} onShelfSelect={onShelfSelect} />
      </div>

      <QuantityDialog
        isOpen={showDialog}
        item={dialogItem}
        maxQuantity={dialogItem?.quantity || 0}
        onConfirm={handleDialogConfirm}
        onCancel={() => setShowDialog(false)}
      />

      <AlertDialog
        isOpen={alert.isOpen}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert({ ...alert, isOpen: false })}
      />

      <ShelfEditor
        key={editingShelf?.id || 'new'}
        isOpen={showEditor}
        shelf={editingShelf}
        originalShelf={originalShelf}
        onClose={() => {
          setShowEditor(false);
          setOriginalShelf(null);
        }}
        onSave={handleSaveShelf}
        onValidationError={(title, message) => setAlert({ isOpen: true, title, message })}
      />

      <Snackbar
        isOpen={snackbar.isOpen}
        message={snackbar.message}
        onClose={() => setSnackbar({ ...snackbar, isOpen: false })}
      />
    </div>
  );
}
