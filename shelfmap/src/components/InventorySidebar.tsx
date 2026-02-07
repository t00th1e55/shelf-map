import { useDraggable } from '@dnd-kit/core';
import { Package, AlertCircle } from 'lucide-react';
import { useApp } from '../store/AppContext';
import type { InventoryItem } from '../types';

function DraggableInventoryItem({ item }: { item: InventoryItem }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `inventory-${item.id}`,
    data: { item },
    disabled: item.quantity === 0,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex cursor-grab items-center justify-between rounded-lg border bg-white p-3 shadow-sm transition-all ${
        isDragging ? 'opacity-50 ring-2 ring-blue-400' : 'hover:border-blue-300'
      } ${item.quantity === 0 ? 'cursor-not-allowed opacity-40' : ''}`}
    >
      <div className="flex items-center gap-2">
        <Package className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-800">{item.name}</span>
      </div>
      <span className={`text-xs font-semibold ${item.quantity < 10 ? 'text-red-500' : 'text-gray-500'}`}>
        {item.quantity}
      </span>
    </div>
  );
}

export function InventorySidebar() {
  const { state, dispatch } = useApp();

  const activeItems = state.inventory.filter((item) => item.quantity > 0);

  const handleQuickMoveToggle = () => {
    dispatch({ type: 'SET_QUICK_MOVE', payload: !state.quickMove });
  };

  return (
    <div className="flex h-full w-64 flex-col border-r border-gray-200 bg-gray-50">
      <div className="border-b border-gray-200 bg-white p-4">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
          <Package className="h-5 w-5" />
          Inventory
        </h2>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Quick Move</span>
          <button
            onClick={handleQuickMoveToggle}
            className={`relative h-5 w-9 rounded-full transition-colors ${
              state.quickMove ? 'bg-blue-500' : 'bg-gray-300'
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                state.quickMove ? 'translate-x-4' : ''
              }`}
            />
          </button>
        </div>
        <p className="mt-1 text-[10px] text-gray-400">
          {state.quickMove ? 'Moves entire quantity instantly' : 'Ask for quantity each time'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {activeItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertCircle className="mb-2 h-8 w-8 text-gray-300" />
            <p className="text-sm text-gray-500">No items available</p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeItems.map((item) => (
              <DraggableInventoryItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 bg-white p-3 text-xs text-gray-400">
        {activeItems.length} items available
      </div>
    </div>
  );
}
