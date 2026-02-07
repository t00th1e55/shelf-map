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
- 12x12 grid system with numbered axes (1-12)
- **Shelf Management**:
  - Add new shelves (with editor dialog)
  - Edit shelf properties (name, tag, color, width, depth, layers)
  - Delete shelves (returns items to inventory)
  - **Move**: Drag shelves on grid with ghost/preview showing drop position
  - **Rotate**: Swap width/depth with bounds checking
- Visual indicators: Color-coded shelves, pending items count, total items count
- **Ghost Preview**: Shows exact drop position with snap-to-grid while dragging

### 3. Inventory Sidebar (Admin Only)
- List of inventory items with quantities
- **Quick Move Toggle**: Skip quantity dialog when ON
- Drag items to shelves (moves to shelf's "Pending Area")
- Quantity dialog appears when Quick Move is OFF

### 4. Front-View (Shelf Inspector)
- Opens when clicking a shelf
- Shows shelf layers and slots (2D grid view)
- **Pending Area Sidebar**: Items waiting to be assigned to slots
- **Drag & Drop**: Move pending items to specific slots
- Click to remove items from slots (returns to inventory, Admin only)
- Search result highlighting for specific slots

### 5. Drag & Drop System
- Inventory → Shelf (moves to pending)
- Pending → Slot (assigns to location)
- Shelf → Grid (moves shelf position)
- Self-blocking prevention: Shelf droppable disabled while dragging itself

## File Structure
```
src/
├── types/index.ts          # TypeScript interfaces
├── store/
│   ├── AppContext.tsx      # React Context + Reducer
│   └── mockData.ts         # Initial data + localStorage helpers
├── components/
│   ├── SearchBar.tsx       # Search with autocomplete
│   ├── InventorySidebar.tsx # Draggable inventory list
│   ├── TopView.tsx         # Floor plan grid + shelf management
│   ├── FrontView.tsx       # Shelf layer/slot inspector
│   └── QuantityDialog.tsx  # Move quantity input dialog
├── App.tsx                 # Main DnD context + layout
└── main.tsx               # Entry point
```

## Key Constants
- `GRID_SIZE = 12` (12x12 grid)
- `CELL_SIZE = 60` (pixels per cell)

## Known Issues / Edge Cases Handled
1. Ghost preview uses `Math.round` for exact snap-to-grid
2. Shelf movement uses same rounding for precise positioning
3. Rotate checks bounds and adjusts position if shelf would overflow
4. Droppable disabled during self-drag to prevent blocking

## Future Enhancements (if needed)
- Collision detection between shelves
- Keyboard navigation for accessibility
- Export/import layout data
- Multiple warehouse zones
