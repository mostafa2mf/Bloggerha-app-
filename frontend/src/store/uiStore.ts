// UI store for global UI state

import { create } from 'zustand';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

interface UIState {
  isLoading: boolean;
  loadingMessage: string | null;
  toasts: Toast[];
  isKeyboardVisible: boolean;
}

interface UIActions {
  setLoading: (loading: boolean, message?: string | null) => void;
  showToast: (type: Toast['type'], message: string, duration?: number) => void;
  hideToast: (id: string) => void;
  clearAllToasts: () => void;
  setKeyboardVisible: (visible: boolean) => void;
}

type UIStore = UIState & UIActions;

export const useUIStore = create<UIStore>((set, get) => ({
  isLoading: false,
  loadingMessage: null,
  toasts: [],
  isKeyboardVisible: false,

  setLoading: (loading, message = null) => {
    set({ isLoading: loading, loadingMessage: message });
  },

  showToast: (type, message, duration = 3000) => {
    const id = Date.now().toString();
    const toast: Toast = { id, type, message, duration };
    
    set((state) => ({ toasts: [...state.toasts, toast] }));
    
    if (duration > 0) {
      setTimeout(() => {
        get().hideToast(id);
      }, duration);
    }
  },

  hideToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearAllToasts: () => {
    set({ toasts: [] });
  },

  setKeyboardVisible: (visible) => {
    set({ isKeyboardVisible: visible });
  },
}));
