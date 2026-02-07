import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { Shield, Eye, RotateCcw } from 'lucide-react';
import { AppProvider, useApp } from './store/AppContext';
import { SearchBar } from './components/SearchBar';
import { InventorySidebar } from './components/InventorySidebar';
import { TopView, GRID_SIZE, CELL_SIZE } from './components/TopView';
import { FrontView } from './components/FrontView';
import { QuantityDialog } from './components/QuantityDialog';
import type { InventoryItem } from './types';
import './index.css';

function RoleToggle() {
  const { state, dispatch } = useApp();

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${
          state.userRole === 'admin'
            ? 'bg-blue-100 text-blue-700'
            : 'bg-gray-100 text-gray-600'
        }`}
      >
        {state.userRole === 'admin' ? (
          <Shield className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
        <span className="font-medium capitalize">{state.userRole} Mode</span>
      </div>
      <button
        onClick={() =>
          dispatch({
            type: 'SET_ROLE',
            payload: state.userRole === 'admin' ? 'viewer' : 'admin',
          })
        }
        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
      >
        Switch
      </button>
    </div>
  );
}

function ResetButton() {
  const { resetDemo } = useApp();

  return (
    <button
      onClick={() => {
        if (confirm('Reset all data to demo state?')) {
          resetDemo();
        }
      }}
      className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
    >
      <RotateCcw className="h-4 w-4" />
      Reset Demo
    </button>
  );
}

function AppContent() {
  const { state, dispatch } = useApp();
  const [activeItem, setActiveItem] = useState<InventoryItem | null>(null);
  const [showQuantityDialog, setShowQuantityDialog] = useState(false);
  const [pendingDrop, setPendingDrop] = useState<{
    shelfId: string;
    item: InventoryItem;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const data = active.data.current;
    if (data?.item) {
      setActiveItem(data.item as InventoryItem);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveItem(null);

    if (!over) return;

    const activeId = active.id.toString();
    const overId = over.id.toString();

    // Handle shelf movement (drop on grid)
    if (activeId.startsWith('move-shelf-') && overId === 'grid-background') {
      const shelfId = activeId.replace('move-shelf-', '');
      const shelf = state.shelves.find((s) => s.id === shelfId);
      if (shelf) {
        // Calculate new position based on delta movement
        const x = Math.round((event.delta.x + shelf.position.x * CELL_SIZE) / CELL_SIZE);
        const y = Math.round((event.delta.y + shelf.position.y * CELL_SIZE) / CELL_SIZE);
        const clampedX = Math.max(0, Math.min(GRID_SIZE - shelf.width, x));
        const clampedY = Math.max(0, Math.min(GRID_SIZE - shelf.depth, y));
        
        dispatch({
          type: 'UPDATE_SHELF',
          payload: { ...shelf, position: { x: clampedX, y: clampedY } },
        });
      }
      return;
    }

    // Handle inventory item dropped on shelf
    if (activeId.startsWith('inventory-') && overId.startsWith('shelf-')) {
      const shelfId = overId.replace('shelf-', '');
      const item = active.data.current?.item as InventoryItem;

      if (state.quickMove) {
        dispatch({
          type: 'MOVE_TO_PENDING',
          payload: { shelfId, itemId: item.id, quantity: item.quantity },
        });
      } else {
        setPendingDrop({ shelfId, item });
        setShowQuantityDialog(true);
      }
      return;
    }

    // Handle pending item dropped on slot
    if (activeId.startsWith('pending-') && overId.startsWith('slot-')) {
      const parts = overId.split('-');
      const shelfId = parts[1];
      const layerId = parts[2];
      const slotIndex = parseInt(parts[3]);

      const data = active.data.current;
      if (data?.item && data?.quantity) {
        dispatch({
          type: 'MOVE_TO_SLOT',
          payload: {
            shelfId,
            layerId,
            slotIndex,
            itemId: data.item.id,
            quantity: data.quantity,
          },
        });
      }
    }
  };

  const handleQuantityConfirm = (quantity: number) => {
    if (pendingDrop) {
      dispatch({
        type: 'MOVE_TO_PENDING',
        payload: {
          shelfId: pendingDrop.shelfId,
          itemId: pendingDrop.item.id,
          quantity,
        },
      });
    }
    setShowQuantityDialog(false);
    setPendingDrop(null);
  };

  const selectedShelf = state.shelves.find((s) => s.id === state.selectedShelfId);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-screen flex-col bg-white">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-gray-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-gray-800">
                Shelf<span className="text-blue-500">Map</span>
              </h1>
              <SearchBar />
            </div>
            <div className="flex items-center gap-3">
              <ResetButton />
              <RoleToggle />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Inventory Sidebar - Hidden in Viewer Mode */}
          {state.userRole === 'admin' && <InventorySidebar />}

          {/* Main Area */}
          <div className="flex flex-1 flex-col">
            {/* Top View */}
            <div className={`${selectedShelf ? 'h-1/2' : 'flex-1'}`}>
              <TopView />
            </div>

            {/* Front View - Only when shelf selected */}
            {selectedShelf && (
              <div className="h-1/2 border-t border-gray-200">
                <FrontView shelf={selectedShelf} />
              </div>
            )}
          </div>
        </div>

        {/* Quantity Dialog */}
        <QuantityDialog
          isOpen={showQuantityDialog}
          item={pendingDrop?.item || null}
          maxQuantity={pendingDrop?.item?.quantity || 0}
          onConfirm={handleQuantityConfirm}
          onCancel={() => {
            setShowQuantityDialog(false);
            setPendingDrop(null);
          }}
        />

        {/* Drag Overlay */}
        <DragOverlay>
          {activeItem ? (
            <div className="flex items-center gap-2 rounded-lg border bg-white p-3 shadow-lg">
              <div className="h-4 w-4 rounded bg-blue-500" />
              <span className="text-sm font-medium">{activeItem.name}</span>
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
