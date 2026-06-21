<?php

namespace App\Modules\Installer\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\User\Models\Permission;
use App\Modules\User\Models\Role;
use App\Modules\User\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class InstallController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('install/index', [
            'step' => 1,
        ]);
    }

    public function requirements(): JsonResponse
    {
        $requirements = $this->checkRequirements();

        return response()->json($requirements);
    }

    public function database(): Response
    {
        $dbConnected = $this->checkExistingConnection();

        return Inertia::render('install/index', [
            'step' => 2,
            'db_connected' => $dbConnected,
            'db_config' => $dbConnected ? [
                'db_host' => env('DB_HOST', config('database.connections.mysql.host')),
                'db_port' => (string) env('DB_PORT', config('database.connections.mysql.port')),
                'db_database' => env('DB_DATABASE', config('database.connections.mysql.database')),
                'db_username' => env('DB_USERNAME', config('database.connections.mysql.username')),
            ] : null,
        ]);
    }

    public function skipDatabase(): JsonResponse
    {
        if (! $this->checkExistingConnection()) {
            return response()->json([
                'success' => false,
                'message' => 'No existing database connection found.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => 'Using existing database connection.',
        ]);
    }

    public function testDatabase(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'db_host' => 'required|string',
            'db_port' => 'required|integer',
            'db_database' => 'required|string',
            'db_username' => 'required|string',
            'db_password' => 'nullable|string',
        ]);

        try {
            $dsn = "mysql:host={$validated['db_host']};port={$validated['db_port']}";
            $pdo = new \PDO(
                $dsn,
                $validated['db_username'],
                $validated['db_password'] ?? '',
                [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]
            );

            $stmt = $pdo->query("SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = '{$validated['db_database']}'");
            $dbExists = $stmt->fetchColumn() !== false;

            if (! $dbExists) {
                $pdo->exec("CREATE DATABASE `{$validated['db_database']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            }

            return response()->json([
                'success' => true,
                'message' => $dbExists
                    ? 'Connection successful. Database found.'
                    : 'Connection successful. Database created.',
            ]);
        } catch (\PDOException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Connection failed: '.$e->getMessage(),
            ], 422);
        }
    }

    public function saveDatabase(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'db_host' => 'required|string',
            'db_port' => 'required|integer',
            'db_database' => 'required|string',
            'db_username' => 'required|string',
            'db_password' => 'nullable|string',
        ]);

        $this->updateEnv([
            'DB_HOST' => $validated['db_host'],
            'DB_PORT' => (string) $validated['db_port'],
            'DB_DATABASE' => $validated['db_database'],
            'DB_USERNAME' => $validated['db_username'],
            'DB_PASSWORD' => $validated['db_password'] ?? '',
            'DB_CONNECTION' => 'mysql',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Database configuration saved.',
        ]);
    }

    public function admin(): Response
    {
        return Inertia::render('install/index', [
            'step' => 3,
        ]);
    }

    public function storeAdmin(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'password' => 'required|string|min:8|confirmed',
        ]);

        try {
            config([
                'database.connections.mysql.host' => env('DB_HOST', config('database.connections.mysql.host')),
                'database.connections.mysql.port' => env('DB_PORT', config('database.connections.mysql.port')),
                'database.connections.mysql.database' => env('DB_DATABASE', config('database.connections.mysql.database')),
                'database.connections.mysql.username' => env('DB_USERNAME', config('database.connections.mysql.username')),
                'database.connections.mysql.password' => env('DB_PASSWORD', config('database.connections.mysql.password')),
            ]);

            DB::purge('mysql');
            DB::reconnect('mysql');

            Artisan::call('migrate', ['--force' => true]);

            $this->seedRolesAndPermissions();

            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'email_verified_at' => now(),
                'status' => 'active',
            ]);

            $adminRole = Role::where('name', 'admin')->first();
            if ($adminRole) {
                $user->roles()->attach($adminRole);
            }

            return response()->json([
                'success' => true,
                'message' => 'Super Admin account created successfully.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create admin account: '.$e->getMessage(),
            ], 500);
        }
    }

    public function finalize(): Response
    {
        return Inertia::render('install/index', [
            'step' => 4,
        ]);
    }

    public function complete(Request $request): JsonResponse
    {
        try {
            if (empty(env('APP_KEY'))) {
                Artisan::call('key:generate', ['--force' => true]);
            }

            $this->updateEnv([
                'APP_ENV' => 'production',
                'APP_DEBUG' => 'false',
            ]);

            file_put_contents(storage_path('app/installed'), json_encode([
                'installed_at' => now()->toIso8601String(),
                'version' => '1.0.0',
            ]));

            Artisan::call('config:cache');

            return response()->json([
                'success' => true,
                'message' => 'Installation completed successfully.',
                'redirect' => route('login'),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Finalization failed: '.$e->getMessage(),
            ], 500);
        }
    }

    private function checkExistingConnection(): bool
    {
        try {
            $driver = env('DB_CONNECTION', config('database.default'));

            if ($driver === 'sqlite') {
                return false;
            }

            $host = env('DB_HOST', config('database.connections.mysql.host'));
            $port = env('DB_PORT', config('database.connections.mysql.port', 3306));
            $database = env('DB_DATABASE', config('database.connections.mysql.database'));
            $username = env('DB_USERNAME', config('database.connections.mysql.username'));

            if (empty($host) || empty($database) || empty($username)) {
                return false;
            }

            $pdo = new \PDO(
                "mysql:host={$host};port={$port};dbname={$database}",
                $username,
                env('DB_PASSWORD', config('database.connections.mysql.password', '')),
                [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]
            );

            $pdo->query('SELECT 1');

            return true;
        } catch (\Throwable) {
            return false;
        }
    }

    private function checkRequirements(): array
    {
        $phpVersion = PHP_VERSION;
        $minPhpVersion = '8.2.0';
        $phpVersionPass = version_compare($phpVersion, $minPhpVersion, '>=');

        $extensions = [
            'BCMath' => extension_loaded('bcmath'),
            'Ctype' => extension_loaded('ctype'),
            'cURL' => extension_loaded('curl'),
            'DOM' => extension_loaded('dom'),
            'Fileinfo' => extension_loaded('fileinfo'),
            'JSON' => extension_loaded('json'),
            'Mbstring' => extension_loaded('mbstring'),
            'OpenSSL' => extension_loaded('openssl'),
            'PDO' => extension_loaded('pdo'),
            'Tokeniser' => extension_loaded('tokenizer'),
            'XML' => extension_loaded('xml'),
            'PDO MySQL' => extension_loaded('pdo_mysql'),
        ];

        $folders = [
            storage_path('app') => is_writable(storage_path('app')),
            storage_path('framework') => is_writable(storage_path('framework')),
            storage_path('logs') => is_writable(storage_path('logs')),
            base_path('bootstrap/cache') => is_writable(base_path('bootstrap/cache')),
            base_path('.env') => is_writable(base_path('.env')),
        ];

        $allPass = $phpVersionPass
            && ! in_array(false, $extensions, true)
            && ! in_array(false, $folders, true);

        return [
            'php' => [
                'version' => $phpVersion,
                'minimum' => $minPhpVersion,
                'pass' => $phpVersionPass,
            ],
            'extensions' => $extensions,
            'folders' => $folders,
            'all_pass' => $allPass,
        ];
    }

    private function updateEnv(array $values): void
    {
        $envPath = base_path('.env');
        $content = file_get_contents($envPath);

        foreach ($values as $key => $value) {
            $escaped = preg_quote('='.$key.'=', '/');

            if (preg_match("/^{$key}=/m", $content)) {
                $content = preg_replace(
                    "/^{$key}=.*/m",
                    "{$key}={$value}",
                    $content
                );
            } else {
                $content .= "\n{$key}={$value}";
            }
        }

        file_put_contents($envPath, $content);
    }

    private function seedRolesAndPermissions(): void
    {
        $permissions = [
            ['name' => 'products.view', 'display_name' => 'View Products', 'group' => 'products', 'description' => 'View all products'],
            ['name' => 'products.create', 'display_name' => 'Create Product', 'group' => 'products', 'description' => 'Create new products'],
            ['name' => 'products.update', 'display_name' => 'Update Product', 'group' => 'products', 'description' => 'Update own products'],
            ['name' => 'products.delete', 'display_name' => 'Delete Product', 'group' => 'products', 'description' => 'Delete own products'],
            ['name' => 'products.approve', 'display_name' => 'Approve Products', 'group' => 'products', 'description' => 'Approve product listings (admin)'],
            ['name' => 'orders.view', 'display_name' => 'View Orders', 'group' => 'orders', 'description' => 'View own orders'],
            ['name' => 'orders.create', 'display_name' => 'Create Order', 'group' => 'orders', 'description' => 'Create new orders'],
            ['name' => 'orders.manage-all', 'display_name' => 'Manage All Orders', 'group' => 'orders', 'description' => 'Manage all orders (admin)'],
            ['name' => 'reviews.create', 'display_name' => 'Create Review', 'group' => 'reviews', 'description' => 'Create reviews for purchased products'],
            ['name' => 'reviews.update', 'display_name' => 'Update Review', 'group' => 'reviews', 'description' => 'Update own reviews'],
            ['name' => 'reviews.delete', 'display_name' => 'Delete Review', 'group' => 'reviews', 'description' => 'Delete own reviews'],
            ['name' => 'reviews.moderate', 'display_name' => 'Moderate Reviews', 'group' => 'reviews', 'description' => 'Moderate all reviews (admin)'],
            ['name' => 'users.view', 'display_name' => 'View Users', 'group' => 'users', 'description' => 'View all users (admin)'],
            ['name' => 'users.update', 'display_name' => 'Update User', 'group' => 'users', 'description' => 'Update user profiles (admin)'],
            ['name' => 'users.delete', 'display_name' => 'Delete User', 'group' => 'users', 'description' => 'Delete users (admin)'],
            ['name' => 'users.manage-roles', 'display_name' => 'Manage Roles', 'group' => 'users', 'description' => 'Assign/remove roles (admin)'],
            ['name' => 'sellers.apply', 'display_name' => 'Apply as Seller', 'group' => 'sellers', 'description' => 'Apply to become a seller'],
            ['name' => 'sellers.manage', 'display_name' => 'Manage Sellers', 'group' => 'sellers', 'description' => 'Approve/reject seller applications (admin)'],
            ['name' => 'sellers.view-dashboard', 'display_name' => 'View Seller Dashboard', 'group' => 'sellers', 'description' => 'Access seller dashboard'],
            ['name' => 'downloads.access', 'display_name' => 'Access Downloads', 'group' => 'downloads', 'description' => 'Download purchased products'],
            ['name' => 'admin.access', 'display_name' => 'Access Admin Panel', 'group' => 'admin', 'description' => 'Access admin dashboard'],
            ['name' => 'admin.analytics', 'display_name' => 'View Analytics', 'group' => 'admin', 'description' => 'View marketplace analytics'],
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(
                ['name' => $perm['name']],
                $perm
            );
        }

        $roles = [
            [
                'name' => 'buyer',
                'display_name' => 'Buyer',
                'description' => 'Customer who can purchase and download products',
                'permissions' => [
                    'products.view', 'orders.view', 'orders.create', 'reviews.create',
                    'reviews.update', 'reviews.delete', 'downloads.access', 'sellers.apply',
                ],
            ],
            [
                'name' => 'seller',
                'display_name' => 'Seller',
                'description' => 'Vendor who can list and sell products',
                'permissions' => [
                    'products.view', 'products.create', 'products.update', 'products.delete',
                    'orders.view', 'sellers.view-dashboard',
                ],
            ],
            [
                'name' => 'admin',
                'display_name' => 'Administrator',
                'description' => 'Full access to manage the marketplace',
                'permissions' => [
                    'products.view', 'products.create', 'products.update', 'products.delete',
                    'products.approve', 'orders.view', 'orders.manage-all', 'reviews.moderate',
                    'users.view', 'users.update', 'users.delete', 'users.manage-roles',
                    'sellers.manage', 'admin.access', 'admin.analytics',
                ],
            ],
        ];

        foreach ($roles as $roleData) {
            $role = Role::firstOrCreate(
                ['name' => $roleData['name']],
                [
                    'display_name' => $roleData['display_name'],
                    'description' => $roleData['description'],
                ]
            );

            $permissionModels = Permission::whereIn('name', $roleData['permissions'])->get();
            $role->permissions()->syncWithoutDetaching($permissionModels);
        }
    }
}
