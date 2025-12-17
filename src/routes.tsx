import Dashboard from './pages/Dashboard';
import MessageDetail from './pages/MessageDetail';
import History from './pages/History';
import Settings from './pages/Settings';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/',
    element: <Dashboard />,
    visible: true,
  },
  {
    name: 'Message Detail',
    path: '/message/:id',
    element: <MessageDetail />,
    visible: false,
  },
  {
    name: 'History',
    path: '/history',
    element: <History />,
    visible: true,
  },
  {
    name: 'Settings',
    path: '/settings',
    element: <Settings />,
    visible: true,
  },
];

export default routes;
