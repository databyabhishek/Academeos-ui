import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUIStore = create(
  persist(
    (set, get) => ({
      sidebarOpen: true,
      isMobile: false,

      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      updateScreenSize: () => {
        const width = window.innerWidth;
        const isMobile = width < 768;
        const isTablet = width >= 768 && width < 1024;
        
        set({ isMobile });
        
        // Desktop: always open
        if (width >= 1024) {
          set({ sidebarOpen: true });
        }
        // Tablet: keep current state (user controls)
        // Mobile: close if not explicitly toggled
        // But we don't auto-close on resize – user controls it
      },

      // Called AFTER navigation – only closes on mobile
      closeSidebarOnMobile: () => {
        const { isMobile, sidebarOpen } = get();
        if (isMobile && sidebarOpen) {
          set({ sidebarOpen: false });
        }
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({ sidebarOpen: state.sidebarOpen }),
    }
  )
);