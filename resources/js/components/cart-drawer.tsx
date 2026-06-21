import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useCart } from '@/contexts/cart-context';
import { router } from '@inertiajs/react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';

export function CartDrawer() {
    const {
        items,
        itemCount,
        subtotal,
        isOpen,
        closeCart,
        updateQuantity,
        removeItem,
    } = useCart();

    const handleCheckout = () => {
        closeCart();
        router.visit('/checkout');
    };

    const formatPrice = (price: number, currency: string = 'USD') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency,
        }).format(price);
    };

    return (
        <Sheet open={isOpen} onOpenChange={closeCart}>
            <SheetContent className="flex w-full flex-col sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                        <ShoppingBag className="h-5 w-5" />
                        Shopping Cart ({itemCount})
                    </SheetTitle>
                </SheetHeader>

                {items.length === 0 ? (
                    // Empty State
                    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                        <div className="mb-4 rounded-full bg-muted p-6">
                            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
                        </div>
                        <h3 className="mb-2 text-lg font-semibold">
                            Your cart is empty
                        </h3>
                        <p className="mb-6 text-sm text-muted-foreground">
                            Add products to your cart to see them here
                        </p>
                        <Button onClick={closeCart} className="w-full">
                            Continue Shopping
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Cart Items */}
                        <div className="flex-1 overflow-y-auto">
                            <div className="space-y-4 px-4">
                                {items.map((item) => (
                                    <div
                                        key={item.product.id}
                                        className="group relative flex gap-4 rounded-lg border bg-card p-3 transition-shadow hover:shadow-md"
                                    >
                                        {/* Product Image */}
                                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md">
                                            <img
                                                src={
                                                    item.product.main_image_url
                                                }
                                                alt={item.product.title}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>

                                        {/* Product Details */}
                                        <div className="flex flex-1 flex-col justify-between">
                                            <div>
                                                <h4 className="line-clamp-2 text-sm leading-tight font-medium">
                                                    {item.product.title}
                                                </h4>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    by{' '}
                                                    {item.product.seller.name}
                                                </p>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                {/* Quantity Controls */}
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="h-7 w-7"
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.product.id,
                                                                item.quantity -
                                                                    1,
                                                            )
                                                        }
                                                        disabled={
                                                            item.quantity <= 1
                                                        }
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </Button>
                                                    <span className="w-8 text-center text-sm font-medium">
                                                        {item.quantity}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        className="h-7 w-7"
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.product.id,
                                                                item.quantity +
                                                                    1,
                                                            )
                                                        }
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </Button>
                                                </div>

                                                {/* Price */}
                                                <div className="text-right">
                                                    <p className="text-sm font-semibold">
                                                        {formatPrice(
                                                            item.product.price *
                                                                item.quantity,
                                                            item.product
                                                                .currency,
                                                        )}
                                                    </p>
                                                    {item.quantity > 1 && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {formatPrice(
                                                                item.product
                                                                    .price,
                                                                item.product
                                                                    .currency,
                                                            )}{' '}
                                                            each
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Remove Button */}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                                            onClick={() =>
                                                removeItem(item.product.id)
                                            }
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer */}
                        <SheetFooter className="px-4">
                            <div className="w-full space-y-4">
                                <Separator />

                                {/* Totals */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Subtotal ({itemCount}{' '}
                                            {itemCount === 1 ? 'item' : 'items'}
                                            )
                                        </span>
                                        <span className="font-medium">
                                            {formatPrice(subtotal)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-base font-semibold">
                                            Total
                                        </span>
                                        <span className="text-lg font-bold text-primary">
                                            {formatPrice(subtotal)}
                                        </span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-2">
                                    <Button
                                        onClick={handleCheckout}
                                        className="w-full"
                                        size="lg"
                                    >
                                        Proceed to Checkout
                                    </Button>
                                    <Button
                                        onClick={closeCart}
                                        variant="outline"
                                        className="w-full"
                                    >
                                        Continue Shopping
                                    </Button>
                                </div>
                            </div>
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
