// Hash routing: the ops panel is served from admin.html on ops.msyaf.net, and
// hash URLs (#/users) work the same in dev (/admin.html) and prod (domain root)
// without needing SPA-rewrite rules on the host.
import { createHashRouter, Navigate } from 'react-router-dom';
import { Layout } from './Layout';
import { Login } from './Login';
import { Dashboard } from './Dashboard';
import { Users } from './Users';
import { Farms } from './Farms';
import { Bookings } from './Bookings';


export const router = createHashRouter([
  { path: '/login', element: <Login /> },
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: '/users', element: <Users /> },
      { path: '/farms', element: <Farms /> },
      { path: '/bookings', element: <Bookings /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
