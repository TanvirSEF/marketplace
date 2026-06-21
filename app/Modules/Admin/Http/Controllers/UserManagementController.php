<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Admin\Http\Requests\UpdateUserStatusRequest;
use App\Modules\Admin\Services\AuditLogService;
use App\Modules\User\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLogService
    ) {}
    /**
     * List all users.
     */
    public function index(Request $request): Response
    {
        $users = User::with(['roles'])
            ->orderByDesc('created_at')
            ->paginate(20);

        return Inertia::render('admin/users/index', [
            'users' => $users,
        ]);
    }

    /**
     * Update user status (ban/unban).
     */
    public function updateStatus(UpdateUserStatusRequest $request, User $user): \Illuminate\Http\RedirectResponse
    {
        try {
            // Prevent admin from banning themselves
            if ($user->id === $request->user()->id) {
                return redirect()->back()->with('error', 'You cannot change your own status.');
            }

            // Prevent banning other admins
            if ($user->hasRole('admin') && $request->validated('status') === 'banned') {
                return redirect()->back()->with('error', 'Cannot ban admin users.');
            }

            $newStatus = $request->validated('status');
            $user->status = $newStatus;
            $user->save();

            // Log the status change
            $this->auditLogService->logUserStatusChange(
                $request->user()->id,
                $user,
                $newStatus,
                $request
            );

            $action = $newStatus === 'banned' ? 'banned' : 'activated';

            return redirect()->back()->with('success', "User has been {$action}.");
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete a user.
     */
    public function destroy(Request $request, User $user): \Illuminate\Http\RedirectResponse
    {
        try {
            // Prevent admin from deleting themselves
            if ($user->id === $request->user()->id) {
                return redirect()->back()->with('error', 'You cannot delete your own account.');
            }

            // Prevent deleting other admins
            if ($user->hasRole('admin')) {
                return redirect()->back()->with('error', 'Cannot delete admin users.');
            }

            // Log the deletion before deleting the user
            $this->auditLogService->logUserDeletion(
                $request->user()->id,
                $user,
                $request
            );

            $user->delete();

            return redirect()->back()->with('success', 'User has been deleted.');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}
