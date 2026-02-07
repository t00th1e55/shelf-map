import { useState, useCallback } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { useApp } from '../store/AppContext';

const MIN_GRID_SIZE = 5;
const MAX_GRID_SIZE = 50;

interface GridSizeControlProps {
  onValidationError: (message: string) => void;
}

export function GridSizeControl({ onValidationError }: GridSizeControlProps) {
  const { state, dispatch } = useApp();
  const { gridSize, shelves, userRole } = state;

  const [localX, setLocalX] = useState(gridSize.x);
  const [localY, setLocalY] = useState(gridSize.y);

  // Check if we can decrease grid size by checking shelf positions
  const canDecreaseX = useCallback((newX: number): { canDecrease: boolean; blockingShelf?: string } => {
    for (const shelf of shelves) {
      const shelfRightEdge = shelf.position.x + shelf.width;
      if (shelfRightEdge > newX) {
        return { canDecrease: false, blockingShelf: shelf.name };
      }
    }
    return { canDecrease: true };
  }, [shelves]);

  const canDecreaseY = useCallback((newY: number): { canDecrease: boolean; blockingShelf?: string } => {
    for (const shelf of shelves) {
      const shelfBottomEdge = shelf.position.y + shelf.depth;
      if (shelfBottomEdge > newY) {
        return { canDecrease: false, blockingShelf: shelf.name };
      }
    }
    return { canDecrease: true };
  }, [shelves]);

  const handleXChange = (delta: number) => {
    if (userRole === 'viewer') return;

    const newX = localX + delta;
    if (newX < MIN_GRID_SIZE || newX > MAX_GRID_SIZE) return;

    // When decreasing, validate that no shelves would be cut off
    if (delta < 0) {
      const { canDecrease, blockingShelf } = canDecreaseX(newX);
      if (!canDecrease) {
        onValidationError(`ไม่สามารถลดขนาดแกน X ได้ - มี Shelf "${blockingShelf}" อยู่ในตำแหน่งที่จะถูกตัดออก`);
        return;
      }
    }

    setLocalX(newX);
    dispatch({ type: 'SET_GRID_SIZE', payload: { ...gridSize, x: newX } });
  };

  const handleYChange = (delta: number) => {
    if (userRole === 'viewer') return;

    const newY = localY + delta;
    if (newY < MIN_GRID_SIZE || newY > MAX_GRID_SIZE) return;

    // When decreasing, validate that no shelves would be cut off
    if (delta < 0) {
      const { canDecrease, blockingShelf } = canDecreaseY(newY);
      if (!canDecrease) {
        onValidationError(`ไม่สามารถลดขนาดแกน Y ได้ - มี Shelf "${blockingShelf}" อยู่ในตำแหน่งที่จะถูกตัดออก`);
        return;
      }
    }

    setLocalY(newY);
    dispatch({ type: 'SET_GRID_SIZE', payload: { ...gridSize, y: newY } });
  };

  const handleXInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (userRole === 'viewer') return;

    const value = parseInt(e.target.value, 10);
    if (isNaN(value)) return;

    const clampedValue = Math.max(MIN_GRID_SIZE, Math.min(MAX_GRID_SIZE, value));

    // When decreasing, validate
    if (clampedValue < localX) {
      const { canDecrease, blockingShelf } = canDecreaseX(clampedValue);
      if (!canDecrease) {
        onValidationError(`ไม่สามารถลดขนาดแกน X ได้ - มี Shelf "${blockingShelf}" อยู่ในตำแหน่งที่จะถูกตัดออก`);
        return;
      }
    }

    setLocalX(clampedValue);
    dispatch({ type: 'SET_GRID_SIZE', payload: { ...gridSize, x: clampedValue } });
  };

  const handleYInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (userRole === 'viewer') return;

    const value = parseInt(e.target.value, 10);
    if (isNaN(value)) return;

    const clampedValue = Math.max(MIN_GRID_SIZE, Math.min(MAX_GRID_SIZE, value));

    // When decreasing, validate
    if (clampedValue < localY) {
      const { canDecrease, blockingShelf } = canDecreaseY(clampedValue);
      if (!canDecrease) {
        onValidationError(`ไม่สามารถลดขนาดแกน Y ได้ - มี Shelf "${blockingShelf}" อยู่ในตำแหน่งที่จะถูกตัดออก`);
        return;
      }
    }

    setLocalY(clampedValue);
    dispatch({ type: 'SET_GRID_SIZE', payload: { ...gridSize, y: clampedValue } });
  };

  return (
    <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-300">
      <span className="text-sm text-gray-500">Grid:</span>
      
      {/* X Control */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-400">X</span>
        <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden">
          <input
            type="number"
            min={MIN_GRID_SIZE}
            max={MAX_GRID_SIZE}
            value={localX}
            onChange={handleXInputChange}
            disabled={userRole === 'viewer'}
            className="w-12 px-2 py-1 text-sm text-center border-none focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <div className="flex flex-col border-l border-gray-300">
            <button
              onClick={() => handleXChange(1)}
              disabled={userRole === 'viewer' || localX >= MAX_GRID_SIZE}
              className="flex items-center justify-center w-6 h-4 hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
            >
              <ChevronUp className="w-3 h-3 text-gray-600" />
            </button>
            <button
              onClick={() => handleXChange(-1)}
              disabled={userRole === 'viewer' || localX <= MIN_GRID_SIZE}
              className="flex items-center justify-center w-6 h-4 hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors border-t border-gray-300"
            >
              <ChevronDown className="w-3 h-3 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <span className="text-gray-400">×</span>

      {/* Y Control */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-400">Y</span>
        <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden">
          <input
            type="number"
            min={MIN_GRID_SIZE}
            max={MAX_GRID_SIZE}
            value={localY}
            onChange={handleYInputChange}
            disabled={userRole === 'viewer'}
            className="w-12 px-2 py-1 text-sm text-center border-none focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <div className="flex flex-col border-l border-gray-300">
            <button
              onClick={() => handleYChange(1)}
              disabled={userRole === 'viewer' || localY >= MAX_GRID_SIZE}
              className="flex items-center justify-center w-6 h-4 hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
            >
              <ChevronUp className="w-3 h-3 text-gray-600" />
            </button>
            <button
              onClick={() => handleYChange(-1)}
              disabled={userRole === 'viewer' || localY <= MIN_GRID_SIZE}
              className="flex items-center justify-center w-6 h-4 hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors border-t border-gray-300"
            >
              <ChevronDown className="w-3 h-3 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
