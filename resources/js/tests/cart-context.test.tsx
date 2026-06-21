import { CartProvider, useCart } from '@/contexts/cart-context';
import type { ProductSummary } from '@/types/index.d';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock localStorage
const localStorageMock = (() => {
    let store: Record<string, string> = {};

    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value.toString();
        },
        removeItem: (key: string) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        },
    };
})();

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
});

// Mock product data
const mockProduct1: ProductSummary = {
    id: 1,
    slug: 'test-product-1',
    title: 'Test Product 1',
    short_description: 'Test description',
    price: 29.99,
    currency: 'USD',
    main_image_url: 'https://example.com/image1.jpg',
    average_rating: 4.5,
    rating_count: 10,
    total_sales: 100,
    seller: {
        id: 1,
        name: 'Test Seller',
        avatar_url: undefined,
    },
};

const mockProduct2: ProductSummary = {
    id: 2,
    slug: 'test-product-2',
    title: 'Test Product 2',
    short_description: 'Another test description',
    price: 49.99,
    currency: 'USD',
    main_image_url: 'https://example.com/image2.jpg',
    average_rating: 4.8,
    rating_count: 20,
    total_sales: 200,
    seller: {
        id: 2,
        name: 'Another Seller',
        avatar_url: undefined,
    },
};

describe('CartContext', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    describe('Initial State', () => {
        it('should initialize with empty cart', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            expect(result.current.items).toEqual([]);
            expect(result.current.itemCount).toBe(0);
            expect(result.current.subtotal).toBe(0);
            expect(result.current.isOpen).toBe(false);
        });

        it('should load cart from localStorage on initialization', async () => {
            const savedCart = [
                {
                    product: mockProduct1,
                    quantity: 2,
                    addedAt: '2024-01-01T00:00:00.000Z',
                },
            ];
            localStorage.setItem(
                'dev_market_cart',
                JSON.stringify(savedCart),
            );

            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            // Wait for initial render
            await act(async () => {
                await new Promise((resolve) => setTimeout(resolve, 0));
            });

            expect(result.current.items).toHaveLength(1);
            expect(result.current.items[0].product.id).toBe(mockProduct1.id);
            expect(result.current.items[0].quantity).toBe(2);
        });

        it('should handle corrupted localStorage data gracefully', () => {
            localStorage.setItem('cart', 'invalid-json');

            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            expect(result.current.items).toEqual([]);
        });
    });

    describe('addItem', () => {
        it('should add new item to cart', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
            });

            expect(result.current.items).toHaveLength(1);
            expect(result.current.items[0].product.id).toBe(mockProduct1.id);
            expect(result.current.items[0].quantity).toBe(1);
            expect(result.current.itemCount).toBe(1);
        });

        it('should increment quantity when adding existing item', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.addItem(mockProduct1, 2);
            });

            expect(result.current.items).toHaveLength(1);
            expect(result.current.items[0].quantity).toBe(3);
            expect(result.current.itemCount).toBe(3);
        });

        it('should add multiple different items to cart', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.addItem(mockProduct2, 2);
            });

            expect(result.current.items).toHaveLength(2);
            expect(result.current.itemCount).toBe(3);
        });

        it('should open cart drawer after adding item', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            expect(result.current.isOpen).toBe(false);

            act(() => {
                result.current.addItem(mockProduct1, 1);
            });

            expect(result.current.isOpen).toBe(true);
        });

        it('should save cart to localStorage after adding item', async () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            await act(async () => {
                result.current.addItem(mockProduct1, 1);
                // Wait for useEffect to complete
                await new Promise((resolve) => setTimeout(resolve, 0));
            });

            const savedCart = JSON.parse(
                localStorage.getItem('dev_market_cart') || '[]',
            );
            expect(savedCart).toHaveLength(1);
            expect(savedCart[0].product.id).toBe(mockProduct1.id);
        });
    });

    describe('removeItem', () => {
        it('should remove item from cart', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.addItem(mockProduct2, 1);
            });

            expect(result.current.items).toHaveLength(2);

            act(() => {
                result.current.removeItem(mockProduct1.id);
            });

            expect(result.current.items).toHaveLength(1);
            expect(result.current.items[0].product.id).toBe(mockProduct2.id);
        });

        it('should do nothing when removing non-existent item', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
            });

            expect(result.current.items).toHaveLength(1);

            act(() => {
                result.current.removeItem(999);
            });

            expect(result.current.items).toHaveLength(1);
        });

        it('should update localStorage after removing item', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.removeItem(mockProduct1.id);
            });

            const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
            expect(savedCart).toHaveLength(0);
        });
    });

    describe('updateQuantity', () => {
        it('should update item quantity', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.updateQuantity(mockProduct1.id, 5);
            });

            expect(result.current.items[0].quantity).toBe(5);
            expect(result.current.itemCount).toBe(5);
        });

        it('should remove item when quantity is set to 0', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 3);
                result.current.updateQuantity(mockProduct1.id, 0);
            });

            expect(result.current.items).toHaveLength(0);
        });

        it('should remove item when quantity is negative', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 3);
                result.current.updateQuantity(mockProduct1.id, -1);
            });

            expect(result.current.items).toHaveLength(0);
        });

        it('should not affect other items when updating quantity', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.addItem(mockProduct2, 2);
                result.current.updateQuantity(mockProduct1.id, 5);
            });

            expect(result.current.items[0].quantity).toBe(5);
            expect(result.current.items[1].quantity).toBe(2);
        });
    });

    describe('clearCart', () => {
        it('should remove all items from cart', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.addItem(mockProduct2, 2);
            });

            expect(result.current.items).toHaveLength(2);

            act(() => {
                result.current.clearCart();
            });

            expect(result.current.items).toHaveLength(0);
            expect(result.current.itemCount).toBe(0);
            expect(result.current.subtotal).toBe(0);
        });

        it('should close cart drawer when clearing', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
            });

            expect(result.current.isOpen).toBe(true);

            act(() => {
                result.current.clearCart();
            });

            expect(result.current.isOpen).toBe(false);
        });

        it('should clear localStorage when clearing cart', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
                result.current.clearCart();
            });

            const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
            expect(savedCart).toHaveLength(0);
        });
    });

    describe('Cart Drawer Controls', () => {
        it('should open cart drawer', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            expect(result.current.isOpen).toBe(false);

            act(() => {
                result.current.openCart();
            });

            expect(result.current.isOpen).toBe(true);
        });

        it('should close cart drawer', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.openCart();
            });

            expect(result.current.isOpen).toBe(true);

            act(() => {
                result.current.closeCart();
            });

            expect(result.current.isOpen).toBe(false);
        });

        it('should toggle cart drawer state', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            expect(result.current.isOpen).toBe(false);

            act(() => {
                result.current.toggleCart();
            });

            expect(result.current.isOpen).toBe(true);

            act(() => {
                result.current.toggleCart();
            });

            expect(result.current.isOpen).toBe(false);
        });
    });

    describe('Calculations', () => {
        it('should calculate item count correctly', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 2);
                result.current.addItem(mockProduct2, 3);
            });

            expect(result.current.itemCount).toBe(5);
        });

        it('should calculate subtotal correctly', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 2); // 2 × $29.99 = $59.98
                result.current.addItem(mockProduct2, 1); // 1 × $49.99 = $49.99
            });

            // Total should be $109.97
            expect(result.current.subtotal).toBeCloseTo(109.97, 2);
        });

        it('should update subtotal when quantity changes', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1); // $29.99
            });

            expect(result.current.subtotal).toBeCloseTo(29.99, 2);

            act(() => {
                result.current.updateQuantity(mockProduct1.id, 3); // $89.97
            });

            expect(result.current.subtotal).toBeCloseTo(89.97, 2);
        });

        it('should handle floating point precision correctly', () => {
            const productWithDecimal: ProductSummary = {
                ...mockProduct1,
                price: 19.99,
            };

            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(productWithDecimal, 3); // 3 × $19.99 = $59.97
            });

            expect(result.current.subtotal).toBeCloseTo(59.97, 2);
        });
    });

    describe('localStorage Persistence', () => {
        it('should persist cart state across re-renders', () => {
            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result, rerender } = renderHook(() => useCart(), {
                wrapper,
            });

            act(() => {
                result.current.addItem(mockProduct1, 2);
            });

            rerender();

            expect(result.current.items).toHaveLength(1);
            expect(result.current.items[0].quantity).toBe(2);
        });

        it('should handle localStorage errors gracefully', () => {
            const consoleSpy = vi
                .spyOn(console, 'error')
                .mockImplementation(() => {});

            // Mock localStorage.setItem to throw error
            const originalSetItem = localStorage.setItem;
            localStorage.setItem = vi.fn(() => {
                throw new Error('Storage quota exceeded');
            });

            const wrapper = ({ children }: { children: React.ReactNode }) => (
                <CartProvider>{children}</CartProvider>
            );

            const { result } = renderHook(() => useCart(), { wrapper });

            act(() => {
                result.current.addItem(mockProduct1, 1);
            });

            // Cart should still work even if localStorage fails
            expect(result.current.items).toHaveLength(1);
            expect(consoleSpy).toHaveBeenCalled();

            // Restore
            localStorage.setItem = originalSetItem;
            consoleSpy.mockRestore();
        });
    });
});
