import { ProductSummary } from '@/types/index.d';
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';

// ============================================================================
// Types
// ============================================================================

export interface CartItem {
    product: ProductSummary;
    quantity: number;
    addedAt: string;
}

export interface CartContextValue {
    items: CartItem[];
    itemCount: number;
    subtotal: number;
    isOpen: boolean;
    addItem: (product: ProductSummary, quantity?: number) => void;
    removeItem: (productId: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;
    openCart: () => void;
    closeCart: () => void;
    toggleCart: () => void;
}

// ============================================================================
// Context
// ============================================================================

const CartContext = createContext<CartContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'dev_market_cart';

// ============================================================================
// Provider
// ============================================================================

interface CartProviderProps {
    children: ReactNode;
}

// Helper to load initial cart state from localStorage
function loadInitialCart(): CartItem[] {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) {
            return JSON.parse(savedCart);
        }
    } catch (error) {
        console.error('Failed to load cart from localStorage:', error);
    }
    return [];
}

export function CartProvider({ children }: CartProviderProps) {
    const [items, setItems] = useState<CartItem[]>(loadInitialCart);
    const [isOpen, setIsOpen] = useState(false);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch (error) {
            console.error('Failed to save cart to localStorage:', error);
        }
    }, [items]);

    // Calculate totals
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0,
    );

    // Add item to cart
    const addItem = (product: ProductSummary, quantity: number = 1) => {
        setItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) => item.product.id === product.id,
            );

            if (existingItem) {
                // Update quantity if item already exists
                return currentItems.map((item) =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + quantity }
                        : item,
                );
            }

            // Add new item
            return [
                ...currentItems,
                {
                    product,
                    quantity,
                    addedAt: new Date().toISOString(),
                },
            ];
        });

        // Open cart after adding item
        setIsOpen(true);
    };

    // Remove item from cart
    const removeItem = (productId: number) => {
        setItems((currentItems) =>
            currentItems.filter((item) => item.product.id !== productId),
        );
    };

    // Update item quantity
    const updateQuantity = (productId: number, quantity: number) => {
        if (quantity <= 0) {
            removeItem(productId);
            return;
        }

        setItems((currentItems) =>
            currentItems.map((item) =>
                item.product.id === productId ? { ...item, quantity } : item,
            ),
        );
    };

    // Clear all items
    const clearCart = () => {
        setItems([]);
        setIsOpen(false);
    };

    // Cart drawer controls
    const openCart = () => setIsOpen(true);
    const closeCart = () => setIsOpen(false);
    const toggleCart = () => setIsOpen(!isOpen);

    const value: CartContextValue = {
        items,
        itemCount,
        subtotal,
        isOpen,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        openCart,
        closeCart,
        toggleCart,
    };

    return (
        <CartContext.Provider value={value}>{children}</CartContext.Provider>
    );
}

// ============================================================================
// Hook
// ============================================================================

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
