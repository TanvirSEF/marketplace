<?php

namespace App\Providers;

use App\Modules\User\Providers\UserModuleServiceProvider;
use Illuminate\Database\Connection;
use Illuminate\Database\SQLiteConnection;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {        // Register module service providers
        $this->app->register(UserModuleServiceProvider::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (app()->environment('production')) {
            URL::forceScheme('https');
        }

        // PHP 8.4 SQLite transaction fix
        if (version_compare(PHP_VERSION, '8.4.0', '>=')) {
            Connection::resolverFor('sqlite', function ($connection, $database, $prefix, $config) {
                return new class($connection, $database, $prefix, $config) extends SQLiteConnection {
                    private int $nestedTransactionLevel = 0;

                    public function beginTransaction()
                    {                        if ($this->getPdo()->inTransaction()) {
                            // Already in a transaction, increment nested level
                            $this->nestedTransactionLevel++;
                            return;
                        }
                        
                        parent::beginTransaction();
                    }

                    public function commit()
                    {
                        if ($this->nestedTransactionLevel > 0) {
                            // Decrement nested level instead of committing
                            $this->nestedTransactionLevel--;
                            return;
                        }

                        parent::commit();
                    }

                    public function rollBack($toLevel = null)
                    {
                        if ($this->nestedTransactionLevel > 0 && $toLevel === null) {
                            // Decrement nested level instead of rolling back
                            $this->nestedTransactionLevel--;
                            return;
                        }

                        parent::rollBack($toLevel);
                    }
                };
            });
        }
    }
}
