<?php

namespace App\Http\Middleware;

use App\Modules\User\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class PermissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$permissions
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        // Check if user is authenticated
        if (!Auth::check()) {
            abort(401, 'Unauthorized.');
        }

        /** @var User $user */
        $user = Auth::user();

        // Check if user account is active
        if (!$user->isActive()) {
            abort(403, 'Your account has been suspended or banned.');
        }

        // Check if user has any of the required permissions
        if (!$user->hasAnyPermission($permissions)) {
            abort(403, 'You do not have the required permission to perform this action.');
        }

        return $next($request);
    }
}
