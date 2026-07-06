import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Breadcrumbs } from './Breadcrumbs';
import { useUIStore } from '../../store/uiStore';
import { useEffect } from 'react';

export function RootLayout() {
  const { updateScreenSize, sidebarOpen } = useUIStore();

  useEffect(() => {
    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, [updateScreenSize]);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-0'}`}>
        <Header />
        <main className="p-4 sm:p-6 md:p-8 bg-slate-50/50 dark:bg-slate-950/50 min-h-[calc(100vh-4rem)]">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>
    </div>
  );
}