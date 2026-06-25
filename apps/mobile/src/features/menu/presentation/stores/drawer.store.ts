import { create } from 'zustand';

interface DrawerState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

/**
 * The side-menu drawer is an in-app OVERLAY (not a navigation/modal route), so
 * opening & closing is a plain state toggle. Dismissing a `transparentModal` while
 * navigating crashes RN Fabric ("addViewAt: child already has a parent"); a state
 * overlay + a normal `router.push` sidesteps it entirely.
 */
export const useDrawerStore = create<DrawerState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
