import { useState } from 'react';
import { Plus, Box, Trash2, Edit2, RotateCw } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { GridSizeControl } from './GridSizeControl';
import { QuantityDialog } from './QuantityDialog';
import { Snackbar } from './Snackbar';
import { AlertDialog } from './top-view/AlertDialog';
import { ShelfEditor } from './top-view/ShelfEditor';
import { GridArea } from './top-view/GridArea';
import type { InventoryItem, Shelf } from '../types';

export { CELL_SIZE } from '../lib/constants';

interface TopViewProps {
  onGridClick?: () => void;
  onShelfSelect?: () => void;
}

export function TopView({ onGridClick, onShelfSelect }: TopViewProps) {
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
