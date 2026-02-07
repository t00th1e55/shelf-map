import { useDraggable, useDroppable } from '@dnd-kit/core';
import { Move } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { CELL_SIZE } from '../../lib/constants';
import type { Shelf } from '../../types';

interface ShelfCardProps {
  shelf: Shelf;
  isHighlighted: boolean;
  isSelected: boolean;
  onClick: () => void;
}

export function ShelfCard({ shelf, isHighlighted, isSelected, onClick }: ShelfCardProps) {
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
              <span className="rounded bg-yellow-100 px-1 text-yellow-700">+{pendingCount}</span>
            )}
            {totalItems > 0 && (
              <span className="rounded bg-blue-100 px-1 text-blue-700">{totalItems}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
