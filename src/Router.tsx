import { createBrowserRouter, Navigate } from 'react-router-dom';
import { TabLayout } from './TabLayout';
import { Authenticate } from './Authenticate';
import { Explore } from './Explore';
import { Host } from './Host';
import { Login } from './Login';
import { Listing } from './Listing';
import { Book } from './Book';
import { MyFarms } from './lister/MyFarms';
import { Requests } from './lister/Requests';
import { AddFarm } from './lister/AddFarm';
import { Pricing } from './lister/Pricing';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/farms" replace /> },

  // Screens with the bottom tab bar
  {
    element: <TabLayout />,
    children: [
      { path: '/farms', element: <Explore /> },
      { path: '/host', element: <Host /> },
      {
        element: <Authenticate />,
        children: [
          { path: '/my', element: <MyFarms /> },
          { path: '/requests', element: <Requests /> },
        ],
      },
    ],
  },

  // Full-screen flows (no tab bar)
  { path: '/login', element: <Login /> },
  { path: '/farm/:id', element: <Listing /> },
  { path: '/farm/:id/book', element: <Book /> },
  {
    element: <Authenticate />,
    children: [
      { path: '/my/add', element: <AddFarm /> },
      { path: '/my/:id/pricing', element: <Pricing /> },
    ],
  },
]);
