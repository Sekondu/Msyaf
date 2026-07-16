import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './admin.css';
import { RouterProvider } from 'react-router-dom';
import { router } from './Router';
import { AdminStoreProvider } from './store';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            gcTime: 24 * 60 * 60 * 1000,
        }
      }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AdminStoreProvider>
      <RouterProvider router={router} />
      </AdminStoreProvider>
    </QueryClientProvider>
  </StrictMode>,
);
