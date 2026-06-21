<?php

namespace Database\Seeders;

use App\Modules\Product\Models\Product;
use App\Modules\Review\Models\Review;
use App\Modules\User\Models\User;
use Illuminate\Database\Seeder;

class ReviewSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = User::all();
        $products = Product::published()->get();

        if ($users->isEmpty() || $products->isEmpty()) {
            $this->command->warn('No users or products found. Please seed users and products first.');
            return;
        }

        $reviewTitles = [
            5 => [
                'Excellent Product!',
                'Outstanding Quality',
                'Perfect for my needs',
                'Highly Recommended!',
                'Amazing work!',
            ],
            4 => [
                'Great Product',
                'Very Good',
                'Good Quality',
                'Nice Work',
                'Solid Product',
            ],
            3 => [
                'Decent Product',
                'It\'s Okay',
                'Could be better',
                'Average Quality',
                'Not bad',
            ],
            2 => [
                'Below Expectations',
                'Needs Improvement',
                'Not Great',
                'Disappointed',
                'Could use work',
            ],
            1 => [
                'Very Disappointed',
                'Not Recommended',
                'Poor Quality',
                'Waste of Money',
                'Terrible',
            ],
        ];

        $reviewBodies = [
            5 => [
                'This product exceeded my expectations in every way. The code quality is excellent, well-documented, and easy to integrate. Definitely worth the investment!',
                'I\'ve been using this for a month now and it\'s been fantastic. The developer provides great support and regular updates. Highly recommend!',
                'Top-notch quality! The features are exactly what I needed and the implementation is clean and professional.',
                'Outstanding work! This saved me weeks of development time. The documentation is clear and the code is well-structured.',
            ],
            4 => [
                'Very good product overall. Easy to set up and works as advertised. Minor improvements could be made but nothing major.',
                'Great value for the price. The code quality is good and it meets my requirements. Would recommend.',
                'Solid product with nice features. Installation was smooth and it\'s working well in production.',
            ],
            3 => [
                'Decent product but has room for improvement. Works as described but could use better documentation.',
                'It\'s okay for the price. Does what it says but nothing special.',
                'Average quality. Gets the job done but I expected more features.',
            ],
            2 => [
                'The product works but has some issues. Documentation could be better and I encountered a few bugs.',
                'Below my expectations. Had to modify quite a bit to make it work for my needs.',
            ],
            1 => [
                'Very disappointed with this purchase. The code quality is poor and documentation is lacking.',
                'Not worth the money. Had many issues and poor support.',
            ],
        ];

        $this->command->info('Creating reviews...');
        $reviewCount = 0;

        foreach ($products as $product) {

            $reviewerCount = rand(3, 10);

            // pick random users
            $reviewers = $users->random(min($reviewerCount, $users->count()));

            foreach ($reviewers as $user) {

                // prevent duplicate review (product_id + user_id)
                if (Review::where('product_id', $product->id)
                    ->where('user_id', $user->id)
                    ->exists()) {
                    continue;
                }

                $rating = $this->weightedRandom([
                    5 => 40,
                    4 => 30,
                    3 => 15,
                    2 => 10,
                    1 => 5,
                ]);

                Review::create([
                    'product_id' => $product->id,
                    'user_id' => $user->id,
                    'rating' => $rating,
                    'title' => $reviewTitles[$rating][array_rand($reviewTitles[$rating])],
                    'body' => $reviewBodies[$rating][array_rand($reviewBodies[$rating])],
                    'is_verified_purchase' => rand(0, 100) < 70,
                    'is_featured' => rand(0, 100) < 10,
                ]);

                $reviewCount++;
            }

            // Update product rating
            $avgRating = $product->reviews()->avg('rating');
            $ratingCount = $product->reviews()->count();

            $product->update([
                'average_rating' => round($avgRating, 2),
                'rating_count' => $ratingCount,
            ]);
        }

        $this->command->info("Created {$reviewCount} reviews for {$products->count()} products.");
    }

    /**
     * Generate a weighted random number based on probabilities.
     */
    private function weightedRandom(array $weights): int
    {
        $total = array_sum($weights);
        $rand = rand(1, $total);

        $current = 0;

        foreach ($weights as $value => $weight) {
            $current += $weight;

            if ($rand <= $current) {
                return $value;
            }
        }

        return array_key_first($weights);
    }
}
