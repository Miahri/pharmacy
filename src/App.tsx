import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from '@/components/Layout';
import Home from '@/pages/Home';
import SearchPage from '@/pages/Search';
import MedicinePage from '@/pages/Medicine';
import PharmaciesPage from '@/pages/Pharmacies';
import PharmacyPage from '@/pages/Pharmacy';
import CartPage from '@/pages/Cart';
import ProfilePage from '@/pages/Profile';
import NotFound from '@/pages/NotFound';

const routes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/search', element: <SearchPage /> },
      { path: '/medicine/:id', element: <MedicinePage /> },
      { path: '/pharmacies', element: <PharmaciesPage /> },
      { path: '/pharmacy/:id', element: <PharmacyPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });

export default function App() {
  return <RouterProvider router={router} />;
}
