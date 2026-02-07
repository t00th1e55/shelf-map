### 🚀 **Final Prompt for AI Coding Assistant**

**Role:** Senior Frontend Developer
**Task:** Create a "Visual Inventory Locator & Layout Manager" Web App (Proof of Concept).
**Tech Stack:** React, Tailwind CSS, Lucide React (for icons), and a Drag-and-Drop library (e.g., `dnd-kit` or `react-beautiful-dnd`). Use `localStorage` for data persistence.

---

### **1. Core Concept & Layout**

The app has two views: **Top-View (Floor Plan)** and **Front-View (Shelf Inspector)**.
It serves two roles: **Admin** (Editor) and **Viewer** (Read-only).

### **2. Global Features**

- **Sticky Search Bar (Top):** Always visible.
  - **Autocomplete:** Matches item names (e.g., "Scr" -> "Screwdriver").
  - **Logic:**
    - If the item is found in **one** location: Auto-focus to that Shelf and highlight the specific Slot.
    - If found in **multiple** locations: Blink/Pulse **all** relevant Shelves in Top-View. The user must click a blinking shelf to inspect it.
- **State Management:**
  - Use `localStorage` to save the layout and inventory state instantly.
  - **"Reset Demo" Button:** A button (perhaps in a settings corner) that clears changes and restores the initial hard-coded mock data (for re-presenting).

### **3. Inventory Sidebar (Left Panel - Global Source)**

- **Data:** Hard-coded mock data with specific quantities (e.g., "Screwdriver: 50", "Nut M4: 100").
- **UI:** List view (max 10 items visible, scrollable).
- **"Quick Move" Toggle:** A checkbox/toggle switch named "Move All / Don't Ask".
- **Drag Logic (Admin Only):**
  - **Default:** When dragging an item to a Shelf, open a **Modal/Dialog** asking: _"How many items to move?"_ (Max = current stock).
  - **If "Quick Move" is ON:** Move the _entire_ remaining quantity instantly without asking.

### **4. Top-View (The Floor Plan)**

- **Grid System:** A 2D grid where Admin can place "Shelves".
- **Shelf Properties:** Color, Name, Tag, Dimensions (W x D units), Number of Layers.
- **Drag Destination:**
  - Admin drags an item from the _Global Inventory_ -> Drops onto a _Shelf_.
  - **Result:** The item is **NOT** placed in a specific slot yet. It moves to that Shelf's **"Pending/Unsorted Area"**.

### **5. Front-View (The Shelf Inspector)**

- **Trigger:** Opens below the Top-View when a Shelf is clicked.
- **Visual:** Shows the shelf layers and slots (2D schematic).
  - **Slots:** Abstract "Bins". All slots look the same size (uniform grid). 1 Slot = 1 Item Type (ignore physical object size).
- **Local Sidebar (Pending Area):**
  - Displays items that were dropped onto this Shelf from the Top-View but haven't been assigned a slot yet.
- **Drag Logic:**
  - Admin drags items from the **Pending Area Sidebar** -> Drops into a specific **Slot** on a layer.
  - Display: Show "Item Name (Qty)" inside the slot.

### **6. User Roles**

- **Toggle Switch:** Switch between "Admin Mode" and "Viewer Mode".
  - **Admin:** Full access to create shelves, drag items, and edit slots.
  - **Viewer:** Read-only. Can search and click shelves to view contents, but cannot move items or see the drag-and-drop sidebars.

---

### **Implementation Steps for AI:**

1.  Setup the Project Structure (React + Tailwind).
2.  Create the **Mock Data** and **Store** (State Management with Persistence).
3.  Implement the **Top-View Grid** and Shelf creation.
4.  Implement the **Inventory Logic** (Sidebar, Stock deduction, Quantity Dialog).
5.  Implement the **Front-View** with the "Pending Area" logic.
6.  Implement the **Search & Highlight** system.

Please start by setting up the project foundation and the State Management logic.
