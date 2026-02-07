import { useState, useRef, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useApp } from '../store/AppContext';

export function SearchBar() {
  const { state, dispatch } = useApp();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Get all item names that exist on shelves (in slots or pending items)
  const shelfItemNames = new Set<string>();
  for (const shelf of state.shelves) {
    // Check slots in all layers
    for (const layer of shelf.layersData) {
      for (const slot of layer.slots) {
        if (slot.itemId) {
          const item = state.inventory.find((i) => i.id === slot.itemId);
          if (item) shelfItemNames.add(item.name);
        }
      }
    }
    // Check pending items
    for (const pending of shelf.pendingItems) {
      const item = state.inventory.find((i) => i.id === pending.itemId);
      if (item) shelfItemNames.add(item.name);
    }
  }

  // Combine inventory items (qty > 0) with items on shelves
  const inventoryNames = state.inventory
    .filter((item) => item.quantity > 0)
    .map((item) => item.name);

  const allSearchableNames = Array.from(new Set([...inventoryNames, ...shelfItemNames]));

  const suggestions = state.searchQuery
    ? allSearchableNames.filter((name) =>
        name.toLowerCase().includes(state.searchQuery.toLowerCase())
      )
    : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (query: string) => {
    dispatch({ type: 'SET_SEARCH', payload: query });
    dispatch({ type: 'SET_HIGHLIGHTED_SHELVES', payload: [] });
    dispatch({ type: 'SET_HIGHLIGHTED_SLOTS', payload: [] });

    if (!query) return;

    const item = state.inventory.find(
      (i) => i.name.toLowerCase() === query.toLowerCase()
    );

    if (item) {
      const matchingShelvesSet = new Set<string>();
      const foundSlots: { shelfId: string; layerId: string; slotIndex: number }[] = [];

      for (const shelf of state.shelves) {
        const inPending = shelf.pendingItems.some((p) => p.itemId === item.id);
        
        for (const layer of shelf.layersData) {
          for (let i = 0; i < layer.slots.length; i++) {
            const slot = layer.slots[i];
            if (slot.itemId === item.id) {
              matchingShelvesSet.add(shelf.id);
              foundSlots.push({ shelfId: shelf.id, layerId: layer.id, slotIndex: i });
            }
          }
        }

        if (inPending) {
          matchingShelvesSet.add(shelf.id);
        }
      }

      const matchingShelves = Array.from(matchingShelvesSet);

      if (matchingShelves.length === 1 && foundSlots.length > 0) {
        dispatch({ type: 'SELECT_SHELF', payload: foundSlots[0].shelfId });
        dispatch({ type: 'SET_HIGHLIGHTED_SHELVES', payload: matchingShelves });
        dispatch({ type: 'SET_HIGHLIGHTED_SLOTS', payload: foundSlots });
      } else if (matchingShelves.length > 0) {
        dispatch({ type: 'SET_HIGHLIGHTED_SHELVES', payload: matchingShelves });
        dispatch({ type: 'SET_HIGHLIGHTED_SLOTS', payload: foundSlots });
      }
    }
  };

  const handleSuggestionClick = (name: string) => {
    dispatch({ type: 'SET_SEARCH', payload: name });
    setShowSuggestions(false);
    handleSearch(name);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative flex items-center">
        <Search className="absolute left-3 h-5 w-5 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={state.searchQuery}
          onChange={(e) => {
            dispatch({ type: 'SET_SEARCH', payload: e.target.value });
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setShowSuggestions(false);
              handleSearch(state.searchQuery);
            }
          }}
          placeholder="Search items (e.g., 'Scr' -> 'Screwdriver')..."
          className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-10 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {state.searchQuery && (
          <button
            onClick={() => {
              dispatch({ type: 'SET_SEARCH', payload: '' });
              dispatch({ type: 'SET_HIGHLIGHTED_SHELVES', payload: [] });
              dispatch({ type: 'SET_HIGHLIGHTED_SLOTS', payload: [] });
              inputRef.current?.focus();
            }}
            className="absolute right-2 rounded-full p-1 hover:bg-gray-100"
          >
            <X className="h-4 w-4 text-gray-400" />
          </button>
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full z-50 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
          {suggestions.map((name) => (
            <button
              key={name}
              onClick={() => handleSuggestionClick(name)}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
