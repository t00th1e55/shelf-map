# ShelfMap - Visual Inventory Locator & Layout Manager

## Project Overview

React-based web application for warehouse/inventory management with visual floor plan and shelf inspection.

## Tech Stack

- React 19 + TypeScript
- Vite (build tool)
- Tailwind CSS v4 (styling)
- @dnd-kit/core (drag and drop)
- Lucide React (icons)
- localStorage (persistence)

## Features Implemented

### 1. Global Features

- **Role-Based Access**: Admin (full edit) vs Viewer (read-only)
- **Search with Autocomplete**: Search items, auto-focus shelf or pulse multiple locations
- **Data Persistence**: localStorage saves all state
- **Reset Demo**: Button to restore initial mock data

### 2. Top-View (Floor Plan)

- **Dynamic Grid Size**: Customizable X×Y grid (default 12×12, range 5-50)
  - Numeric up-down controls for X (columns) and Y (rows) axes next to "Floor Plan" title
  - Grid expands rightward for X, downward for Y (Excel-like behavior)
  - Validation prevents reducing size if shelves would be cut off
  - Snackbar notification for non-blocking error feedback
- **Shelf Management**:
  - Add new shelves (with editor dialog)
  - Edit shelf properties (name, tag, color, width, depth, layers)
    - Pre-populates with current shelf values (not defaults)
    - Validation prevents reducing width/layers if slots would remove occupied items
    - Shows which layers/slots are occupied in error messages
  - Delete shelves (returns items to inventory)
  - **Move**: Drag shelves on grid with ghost/preview showing drop position
  - **Rotate**: Swap width/depth with bounds checking
- Visual indicators: Color-coded shelves, pending items count, total items count
- **Ghost Preview**: Shows exact drop position with snap-to-grid while dragging
- **Auto-Collapse Integration**: Clicking grid background collapses FrontView

### 3. Inventory Sidebar (Admin Only)

- List of inventory items with quantities
- **Quick Move Toggle**: Skip quantity dialog when ON
- Drag items to shelves (moves to shelf's "Pending Area")
- Quantity dialog appears when Quick Move is OFF
- Items can be dragged from Pending Area to specific slots in FrontView

### 4. Front-View (Shelf Inspector)

- Opens when clicking a shelf
- Shows shelf layers and slots (2D grid view)
  - Slot width determines number of slots per layer (removed separate slotsPerLayer)
  - Reduced slot and layer sizes for better space usage
- **Pending Area Sidebar**: Items waiting to be assigned to slots
- **Drag & Drop**: Move pending items to specific slots
- Click to remove items from slots (returns to inventory, Admin only)
- Search result highlighting for specific slots
- **Auto-Hide**: Collapses when clicking empty grid space in TopView
- **Auto-Expand**: Expands when clicking any shelf (same or different)

### 5. Drag & Drop System

- Inventory → Shelf (moves to pending)
- Pending → Slot (assigns to location)
- Shelf → Grid (moves shelf position)
- Self-blocking prevention: Shelf droppable disabled while dragging itself

## File Structure

```
src/
├── lib/                    # Shared utilities & constants
│   ├── constants.ts        # App-wide constants (CELL_SIZE, grid limits, etc.)
│   ├── shelf-validators.ts # Shelf validation logic
│   └── index.ts            # Clean exports
├── hooks/                  # Custom React hooks
│   ├── useSearch.ts        # Search logic extracted from SearchBar
│   └── index.ts            # Clean exports
├── types/
│   └── index.ts            # TypeScript interfaces
├── store/
│   ├── AppContext.tsx      # React Context + Reducer
│   └── mockData.ts         # Initial data + localStorage helpers
├── components/
│   ├── top-view/           # TopView sub-components
│   │   ├── AlertDialog.tsx
│   │   ├── GridArea.tsx
│   │   ├── ShelfCard.tsx
│   │   ├── ShelfEditor.tsx
│   │   └── index.ts
│   ├── layout/             # Layout components (extracted from App.tsx)
│   │   ├── CollapsibleFrontView.tsx
│   │   ├── ResetButton.tsx
│   │   └── RoleToggle.tsx
│   ├── SearchBar.tsx
│   ├── InventorySidebar.tsx
│   ├── TopView.tsx         # Refactored - much smaller now
│   ├── FrontView.tsx
│   ├── QuantityDialog.tsx
│   ├── GridSizeControl.tsx
│   └── Snackbar.tsx
├── App.tsx                 # Main DnD context + layout (refactored)
└── main.tsx               # Entry point
```

## Key Constants

- `CELL_SIZE = 60` (pixels per cell)
- `MIN_GRID_SIZE = 5`, `MAX_GRID_SIZE = 50` (grid dimension limits)
- Default grid: 12×12

## Known Issues / Edge Cases Handled

1. Ghost preview uses `Math.round` for exact snap-to-grid
2. Shelf movement uses same rounding for precise positioning
3. Rotate checks bounds and adjusts position if shelf would overflow
4. Droppable disabled during self-drag to prevent blocking
5. Shelf width directly determines slots per layer (synced automatically)
6. UPDATE_SHELF reducer dynamically adjusts layersData when dimensions change
7. Validation prevents data loss when reducing shelf dimensions
8. **Grid Size Validation**: Checks shelf positions before allowing decrease
9. **Dynamic Grid Rendering**: Axis labels and grid lines adapt to X/Y dimensions

## Future Enhancements (if needed)

- Collision detection between shelves
- Keyboard navigation for accessibility
- Export/import layout data
- Multiple warehouse zones
