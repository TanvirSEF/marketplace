<?php

namespace App\Modules\Product\Http\Controllers;

use App\Models\Favorite;
use App\Modules\Product\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FavoriteController
{
    /**
     * Toggle favorite status for a product.
     */
    public function toggle(Request $request, Product $product): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'message' => 'Authentication required',
            ], 401);
        }

        $isFavorited = $request->boolean('is_favorited');

        try {
            DB::beginTransaction();

            if ($isFavorited) {
                // Add to favorites
                Favorite::firstOrCreate([
                    'user_id' => $user->id,
                    'product_id' => $product->id,
                ]);
            } else {
                // Remove from favorites
                Favorite::where('user_id', $user->id)
                    ->where('product_id', $product->id)
                    ->delete();
            }

            DB::commit();

            return response()->json([
                'is_favorited' => $isFavorited,
                'message' => $isFavorited
                    ? 'Product added to favorites'
                    : 'Product removed from favorites',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Failed to update favorite status',
            ], 500);
        }
    }

    /**
     * Check if a product is favorited by the current user.
     */
    public function check(Request $request, Product $product): JsonResponse
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'is_favorited' => false,
            ]);
        }

        $isFavorited = Favorite::where('user_id', $user->id)
            ->where('product_id', $product->id)
            ->exists();

        return response()->json([
            'is_favorited' => $isFavorited,
        ]);
    }
}
