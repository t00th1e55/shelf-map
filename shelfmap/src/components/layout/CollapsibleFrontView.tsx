import { FrontView } from '../FrontView';
import type { Shelf } from '../../types';

interface CollapsibleFrontViewProps {
  shelf: Shelf;
  collapsed: boolean;
}

export function CollapsibleFrontView({ shelf, collapsed }: CollapsibleFrontViewProps) {
  if (collapsed) {
    return null;
  }

  return (
    <div className="h-full border-t border-gray-200" onClick={(e) => e.stopPropagation()}>
      <FrontView shelf={shelf} />
    </div>
  );
}
