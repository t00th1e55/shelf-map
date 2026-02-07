import { Shield, Eye } from 'lucide-react';
import { useApp } from '../../store/AppContext';

export function RoleToggle() {
  const { state, dispatch } = useApp();

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${
          state.userRole === 'admin'
            ? 'bg-blue-100 text-blue-700'
            : 'bg-gray-100 text-gray-600'
        }`}
      >
        {state.userRole === 'admin' ? (
          <Shield className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
        <span className="font-medium capitalize">{state.userRole} Mode</span>
      </div>
      <button
        onClick={() =>
          dispatch({
            type: 'SET_ROLE',
            payload: state.userRole === 'admin' ? 'viewer' : 'admin',
          })
        }
        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
      >
        Switch
      </button>
    </div>
  );
}
