// Gate for lister-only routes. Not logged in → send to the login screen.
import { Navigate, Outlet } from 'react-router-dom';
import { useStore } from './store';

export function Authenticate() {
  const { isLister } = useStore();
  if (!isLister) return <Navigate to="/login" replace />;
  return <Outlet />;
}
