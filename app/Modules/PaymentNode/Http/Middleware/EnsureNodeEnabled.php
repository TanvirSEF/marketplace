<?php

namespace App\Modules\PaymentNode\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureNodeEnabled
{
    /**
     * Check whether the Payment Node feature is enabled.
     * Returns 404 when disabled so routes appear non-existent.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!config('krnode.enabled', false)) {
            abort(404);
        }

        return $next($request);
    }
}
