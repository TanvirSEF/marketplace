import { ProductSummary } from '@/types/index.d';
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';
import { toast } from 'sonner';
import axios from 'axios';

// ============================================================================
// Types
// ============================================================================

export interface FavoritesContextValue {
    favorites: Set<number>;
    isLoading: Set<number>;
    toggleFavorite: (productId: number) => Promise<void>;
    isFavorite: (productId: number) => boolean;
    checkFavoriteStatus: (productId: number) => Promise<void>;
}

// ============================================================================
// Context
// ============================================================================

const FavoritesContext = createContext<FavoritesContextValue | undefined>(
    undefined,
);

const FAVORITES_STORAGE_KEY = 'dev_market_favorites';

// ============================================================================
// Provider
// ============================================================================

interface FavoritesProviderProps {
    children: ReactNode;
    initialFavorites?: number[];
}

// Helper to load initial favorites from localStorage
function loadInitialFavorites(): Set<number> {
    try {
        const savedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
        if (savedFavorites) {
            const parsed = JSON.parse(savedFavorites);
            return new Set<number>(parsed);
        }
    } catch (error) {
        console.error('Failed to load favorites from localStorage:', error);
    }
    return new Set<number>();
}

export function FavoritesProvider({
    children,
    initialFavorites,
}: FavoritesProviderProps) {
    const [favorites, setFavorites] = useState<Set<number>>(() => {
        if (initialFavorites) {
            return new Set(initialFavorites);
        }
        return loadInitialFavorites();
    });
    const [isLoading, setIsLoading] = useState<Set<number>>(new Set());

    // Save favorites to localStorage whenever they change
    useEffect(() => {
        try {
            localStorage.setItem(
                FAVORITES_STORAGE_KEY,
                JSON.stringify([...favorites]),
            );
        } catch (error) {
            console.error('Failed to save favorites to localStorage:', error);
        }
    }, [favorites]);

    // Check if a product is favorited
    const isFavorite = (productId: number): boolean => {
        return favorites.has(productId);
    };

    // Check favorite status from server
    const checkFavoriteStatus = async (productId: number): Promise<void> => {
        try {
            const response = await axios.get(
                `/api/products/${productId}/favorite`,
            );
            const { is_favorited } = response.data;

            setFavorites((current) => {
                const newSet = new Set(current);
                if (is_favorited) {
                    newSet.add(productId);
                } else {
                    newSet.delete(productId);
                }
                return newSet;
            });
        } catch (error) {
            // Silently fail - user might not be logged in
            console.debug('Could not check favorite status:', error);
        }
    };

    // Toggle favorite status
    const toggleFavorite = async (productId: number): Promise<void> => {
        // Check if user is authenticated by trying to make the request
        const currentlyFavorited = favorites.has(productId);
        const newFavoritedState = !currentlyFavorited;

        // Optimistically update UI
        setFavorites((current) => {
            const newSet = new Set(current);
            if (newFavoritedState) {
                newSet.add(productId);
            } else {
                newSet.delete(productId);
            }
            return newSet;
        });

        // Set loading state
        setIsLoading((current) => new Set(current).add(productId));

        try {
            const response = await axios.post(
                `/api/products/${productId}/favorite`,
                { is_favorited: newFavoritedState },
            );

            const { is_favorited, message } = response.data;

            // Update state based on server response
            setFavorites((current) => {
                const newSet = new Set(current);
                if (is_favorited) {
                    newSet.add(productId);
                } else {
                    newSet.delete(productId);
                }
                return newSet;
            });

            toast.success(
                is_favorited ? 'Added to favorites' : 'Removed from favorites',
                {
                    description: message,
                },
            );
        } catch (error: unknown) {
            // Revert optimistic update on error
            setFavorites((current) => {
                const newSet = new Set(current);
                if (currentlyFavorited) {
                    newSet.add(productId);
                } else {
                    newSet.delete(productId);
                }
                return newSet;
            });

            // Handle authentication error
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                toast.error('Authentication required', {
                    description: 'Please log in to add items to your favorites.',
                });
            } else {
                toast.error('Action failed', {
                    description:
                        'Could not update favorite status. Please try again.',
                });
            }
        } finally {
            // Remove loading state
            setIsLoading((current) => {
                const newSet = new Set(current);
                newSet.delete(productId);
                return newSet;
            });
        }
    };

    const value: FavoritesContextValue = {
        favorites,
        isLoading,
        toggleFavorite,
        isFavorite,
        checkFavoriteStatus,
    };

    return (
        <FavoritesContext.Provider value={value}>
            {children}
        </FavoritesContext.Provider>
    );
}

// ============================================================================
// Hook
// ============================================================================

export function useFavorites() {
    const context = useContext(FavoritesContext);
    if (context === undefined) {
        throw new Error('useFavorites must be used within a FavoritesProvider');
    }
    return context;
}
