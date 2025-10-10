'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CartItem {
  product: any;
  variant: any;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: any, variant: any) => void;
  removeFromCart: (productId: number, variantId: number) => void;
  updateQuantity: (productId: number, variantId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    // Cargar carrito desde localStorage al inicializar
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('claudina-cart');
      if (savedCart) {
        try {
          const parsedCart = JSON.parse(savedCart);
          return parsedCart;
        } catch (error) {
          // Error silencioso - usar carrito vacío
        }
      }
    }
    return [];
  });

  // Guardar carrito en localStorage cada vez que cambie
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('claudina-cart', JSON.stringify(cart));
    }
  }, [cart]);

  const addToCart = (product: any, variant: any) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => 
        item.product.id === product.id && item.variant.id === variant.id
      );
      
      if (existingItem) {
        console.log('Product already in cart, increasing quantity');
        return prevCart.map(item =>
          item.product.id === product.id && item.variant.id === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        console.log('Adding new product to cart');
        return [...prevCart, { product, variant, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (productId: number, variantId: number) => {
    setCart(prevCart => prevCart.filter(item => 
      !(item.product.id === productId && item.variant.id === variantId)
    ));
  };

  const updateQuantity = (productId: number, variantId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    
    setCart(prevCart => prevCart.map(item =>
      item.product.id === productId && item.variant.id === variantId
        ? { ...item, quantity }
        : item
    ));
  };

  const clearCart = () => {
    setCart([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('claudina-cart');
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.variant.price * item.quantity), 0);
  };

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalPrice
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
