import { useState, useCallback } from 'react';
import { useDroppable, useDndMonitor } from '@dnd-kit/core';
import { useApp } from '../../store/AppContext';
import { CELL_SIZE } from '../../lib/constants';
import { ShelfCard } from './ShelfCard';
import type { Shelf } from '../../types';

interface DragPreviewState {
  isDragging: boolean;
  shelfId: string | null;
  x: number;
  y: number;
  width: number;
  depth: number;
  color: string;
}

interface GridAreaProps {
  onGridClick?: () => void;
  onShelfSelect?: () => void;
}

export function GridArea({ onGridClick, onShelfSelect }: GridAreaProps) {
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
    onDragMove: useCallback(
      (event: {
        active: { id: string | number; data: { current?: { shelf?: Shelf } } };
        delta: { x: number; y: number };
      }) => {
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
      },
      [gridSize.x, gridSize.y]
    ),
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
          <div
            key={label}
            className="flex items-center justify-center text-xs text-gray-500"
            style={{ height: CELL_SIZE }}
          >
            {label}
          </div>
        ))}
      </div>

      {/* X-Axis Labels (Top) */}
      <div className="absolute -top-6 left-0 flex">
        {xAxisLabels.map((label) => (
          <div
            key={label}
            className="flex items-center justify-center text-xs text-gray-500"
            style={{ width: CELL_SIZE }}
          >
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
