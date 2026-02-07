import { useDraggable, useDroppable } from '@dnd-kit/core';
import { Layers, Package, X, AlertCircle } from 'lucide-react';
import { useApp } from '../store/AppContext';
import type { Shelf, InventoryItem } from '../types';

function DraggablePendingItem({
  item,
  quantity,
  shelfId,
}: {
  item: InventoryItem;
  quantity: number;
  shelfId: string;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `pending-${shelfId}-${item.id}`,
    data: { item, quantity, shelfId },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex cursor-grab items-center justify-between rounded-lg border bg-white p-2 shadow-sm ${
        isDragging ? 'opacity-50 ring-2 ring-blue-400' : 'hover:border-blue-300'
      }`}
    >
      <div className="flex items-center gap-2">
        <Package className="h-3 w-3 text-gray-500" />
        <span className="text-xs font-medium">{item.name}</span>
      </div>
      <span className="rounded bg-blue-100 px-1.5 py-0.5 text-xs font-semibold text-blue-700">
        {quantity}
      </span>
    </div>
  );
}

function SlotCell({
  slot,
  item,
  isHighlighted,
  shelfId,
  layerId,
  slotIndex,
}: {
  slot: { itemId: string | null; quantity: number };
  item: InventoryItem | undefined;
  isHighlighted: boolean;
  shelfId: string;
  layerId: string;
  slotIndex: number;
}) {
  const { state, dispatch } = useApp();
  const { isOver, setNodeRef } = useDroppable({
    id: `slot-${shelfId}-${layerId}-${slotIndex}`,
    data: { layerId, slotIndex },
    disabled: state.userRole === 'viewer' || (slot.itemId !== null && slot.itemId !== ''),
  });

  return (
    <div
      ref={setNodeRef}
      onClick={() => {
        if (state.userRole === 'admin' && slot.itemId) {
          if (confirm(`Remove ${item?.name} from this slot? It will return to inventory.`)) {
            dispatch({
              type: 'REMOVE_FROM_SLOT',
              payload: { shelfId, layerId, slotIndex },
            });
          }
        }
      }}
      className={`relative aspect-square rounded-lg border-2 p-0.5 transition-all ${
        isHighlighted
          ? 'animate-search-pulse border-red-500 bg-red-50 shadow-lg shadow-red-300 ring-4 ring-red-300'
          : slot.itemId
          ? 'border-blue-300 bg-blue-50'
          : 'border-gray-200 bg-gray-50'
      } ${isOver ? 'ring-4 ring-green-300' : ''} ${
        state.userRole === 'admin' && slot.itemId ? 'cursor-pointer hover:bg-red-50' : ''
      }`}
    >
      {slot.itemId && item && (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <span className="truncate text-[8px] font-medium leading-tight text-gray-700">
            {item.name}
          </span>
          <span className="text-[7px] text-gray-500">x{slot.quantity}</span>
          {state.userRole === 'admin' && (
            <X className="absolute right-0.5 top-0.5 h-2 w-2 text-red-400" />
          )}
        </div>
      )}
    </div>
  );
}

interface FrontViewProps {
  shelf: Shelf;
}

export function FrontView({ shelf }: FrontViewProps) {
  const { state, dispatch } = useApp();

  const pendingItems = shelf.pendingItems
    .map((p) => ({
      ...p,
      item: state.inventory.find((i) => i.id === p.itemId),
    }))
    .filter((p): p is typeof p & { item: InventoryItem } => !!p.item);

  return (
    <div className="flex h-full flex-col border-t border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5" style={{ color: shelf.color }} />
          <h3 className="font-semibold text-gray-800">{shelf.name}</h3>
          {shelf.tag && (
            <span
              className="rounded px-2 py-0.5 text-xs"
              style={{ backgroundColor: shelf.color + '20', color: shelf.color }}
            >
              {shelf.tag}
            </span>
          )}
        </div>
        <button
          onClick={() => dispatch({ type: 'SELECT_SHELF', payload: null })}
          className="rounded-full p-1 hover:bg-gray-100"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {state.userRole === 'admin' && (
          <div className="w-48 border-r border-gray-200 bg-gray-50 p-3">
            <h4 className="mb-2 flex items-center gap-1 text-xs font-semibold text-gray-600">
              <Package className="h-3 w-3" />
              Pending Area
            </h4>
            {pendingItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-4 text-center">
                <AlertCircle className="mb-1 h-6 w-6 text-gray-300" />
                <p className="text-[10px] text-gray-400">No pending items</p>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingItems.map((p) => (
                  <DraggablePendingItem
                    key={p.itemId}
                    item={p.item}
                    quantity={p.quantity}
                    shelfId={shelf.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex-1 overflow-auto p-2">
          <div className="space-y-2">
            {shelf.layersData.map((layer, layerIdx) => (
              <div key={layer.id} className="rounded-lg border border-gray-200 bg-gray-50 p-1.5">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600">
                    Layer {layerIdx + 1}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {layer.slots.filter((s) => s.itemId).length} / {layer.slots.length} slots
                  </span>
                </div>
                <div
                  className="grid gap-0.5"
                  style={{
                    gridTemplateColumns: `repeat(${shelf.width}, minmax(0, 1fr))`,
                  }}
                >
                  {layer.slots.map((slot, slotIdx) => {
                    const item = state.inventory.find((i) => i.id === slot.itemId);
                    const isHighlighted =
                      state.highlightedSlot?.shelfId === shelf.id &&
                      state.highlightedSlot?.layerId === layer.id &&
                      state.highlightedSlot?.slotIndex === slotIdx;

                    return (
                      <SlotCell
                        key={slotIdx}
                        slot={slot}
                        item={item}
                        isHighlighted={isHighlighted}
                        shelfId={shelf.id}
                        layerId={layer.id}
                        slotIndex={slotIdx}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
