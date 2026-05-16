import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './App.css';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './queryClient';
import { LoginPage } from './pages/LoginPage';
import { SigninPage } from './pages/SigninPage';
import { TracksPage } from './pages/TracksPage';
import { protectedLoader } from './loaders/authLoader';
import { ProtectedRoute } from './ProtectedRoute';
import { MainLayout } from './layouts/MainLayout'; // Імпорт нового макета

const router = createBrowserRouter([
  {
    path: '/auth/login',
    element: <LoginPage />,
  },
  {
    path: '/auth/signin',
    element: <SigninPage />,
  },
  {
    element: <ProtectedRoute />,
    loader: protectedLoader,
    children: [
      {
        element: <MainLayout />, 
        children: [
          {
            path: '/',
            element: <TracksPage />,
          },
        ],
      },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;