import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  modelUrl?: string;
  imageUrl?: string;
  category?: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  totalPrice: number;
  
  // Actions
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      totalItems: 0,
      totalPrice: 0,

      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find(i => i.id === item.id);
          
          if (existingItem) {
            // Update quantity if item already exists
            const updatedItems = state.items.map(i =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            );
            
            return {
              items: updatedItems,
              totalItems: state.totalItems + 1,
              totalPrice: state.totalPrice + item.price,
            };
          } else {
            // Add new item
            const newItem = { ...item, quantity: 1 };
            return {
              items: [...state.items, newItem],
              totalItems: state.totalItems + 1,
              totalPrice: state.totalPrice + item.price,
            };
          }
        });
      },

      removeItem: (id) => {
        set((state) => {
          const item = state.items.find(i => i.id === id);
          if (!item) return state;

          return {
            items: state.items.filter(i => i.id !== id),
            totalItems: state.totalItems - item.quantity,
            totalPrice: state.totalPrice - (item.price * item.quantity),
          };
        });
      },

      updateQuantity: (id, quantity) => {
        set((state) => {
          const item = state.items.find(i => i.id === id);
          if (!item) return state;

          const quantityDiff = quantity - item.quantity;
          
          return {
            items: state.items.map(i =>
              i.id === id ? { ...i, quantity } : i
            ),
            totalItems: state.totalItems + quantityDiff,
            totalPrice: state.totalPrice + (item.price * quantityDiff),
          };
        });
      },

      clearCart: () => {
        set({
          items: [],
          totalItems: 0,
          totalPrice: 0,
        });
      },

      toggleCart: () => {
        set((state) => ({ isOpen: !state.isOpen }));
      },

      openCart: () => {
        set({ isOpen: true });
      },

      closeCart: () => {
        set({ isOpen: false });
      },
    }),
    {
      name: 'holographic-cart',
      partialize: (state) => ({
        items: state.items,
        totalItems: state.totalItems,
        totalPrice: state.totalPrice,
      }),
    }
  )
);
