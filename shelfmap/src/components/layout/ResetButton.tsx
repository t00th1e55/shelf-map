import { RotateCcw } from 'lucide-react';
import { useApp } from '../../store/AppContext';

export function ResetButton() {
  const { resetDemo } = useApp();

  return (
    <button
      onClick={() => {
        if (confirm('Reset all data to demo state?')) {
          resetDemo();
        }
      }}
      className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
    >
      <RotateCcw className="h-4 w-4" />
      Reset Demo
    </button>
  );
}
