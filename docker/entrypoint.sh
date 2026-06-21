#!/bin/sh
set -e

echo "Starting Dev Market..."

INSTALLED_FLAG="/var/www/storage/app/installed"
INSTALLED_BACKUP="/tmp/dev-installed-backup"

if [ -f "$INSTALLED_FLAG" ]; then
    echo "Preserving installation lock file..."
    cp "$INSTALLED_FLAG" "$INSTALLED_BACKUP"
fi

if [ ! -f /var/www/.env ] && [ -f /var/www/.env.example ]; then
    echo "No .env file found. Creating from .env.example..."
    cp /var/www/.env.example /var/www/.env
fi

echo "Waiting for database to be ready..."
while ! nc -z "${DB_HOST:-mysql}" "${DB_PORT:-3306}" 2>/dev/null; do
    echo "Database not ready, waiting..."
    sleep 2
done

echo "Database is ready!"

if [ -f "$INSTALLED_BACKUP" ]; then
    mkdir -p /var/www/storage/app
    cp "$INSTALLED_BACKUP" "$INSTALLED_FLAG"
    chmod 644 "$INSTALLED_FLAG"
    rm -f "$INSTALLED_BACKUP"
    echo "Installation lock file restored."
fi

APP_KEY_VALUE=""
if [ -f /var/www/.env ]; then
    APP_KEY_VALUE=$(grep -E "^APP_KEY=" /var/www/.env | head -1 | cut -d'=' -f2-)
fi

if [ -z "$APP_KEY_VALUE" ] || [ "$APP_KEY_VALUE" = "base64:" ]; then
    echo "Generating application key..."
    php artisan key:generate --force
fi

echo "Running migrations..."
php artisan migrate --force || true

if [ "$SEED_DATABASE" = "true" ]; then
    echo "Seeding database..."
    php artisan db:seed --force || true
fi

echo "Caching configuration..."
php artisan config:cache || true
php artisan route:cache || true

echo "Clearing caches..."
php artisan cache:clear || true
php artisan view:clear || true

echo "Optimizing application..."
php artisan optimize || true

if [ -f "$INSTALLED_FLAG" ]; then
    echo "Installation lock file verified. Installer is locked."
else
    echo "No installation lock file found. Installer is accessible at /install."
fi

echo "Dev Market is ready!"

exec "$@"
