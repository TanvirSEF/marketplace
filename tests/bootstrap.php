<?php

/**
 * PHPUnit Bootstrap
 *
 * Sets env vars BEFORE Laravel bootstraps so .env values don't override
 * test configuration. Uses local XAMPP MySQL for testing.
 */

$_ENV['APP_ENV'] = 'testing';
$_SERVER['APP_ENV'] = 'testing';
putenv('APP_ENV=testing');

// Force local XAMPP MySQL (override .env Docker host)
$_ENV['DB_CONNECTION'] = 'mysql';
$_SERVER['DB_CONNECTION'] = 'mysql';
putenv('DB_CONNECTION=mysql');

$_ENV['DB_HOST'] = '127.0.0.1';
$_SERVER['DB_HOST'] = '127.0.0.1';
putenv('DB_HOST=127.0.0.1');

$_ENV['DB_PORT'] = '3306';
$_SERVER['DB_PORT'] = '3306';
putenv('DB_PORT=3306');

$_ENV['DB_DATABASE'] = 'devmarket_test';
$_SERVER['DB_DATABASE'] = 'devmarket_test';
putenv('DB_DATABASE=devmarket_test');

$_ENV['DB_USERNAME'] = 'root';
$_SERVER['DB_USERNAME'] = 'root';
putenv('DB_USERNAME=root');

$_ENV['DB_PASSWORD'] = '';
putenv('DB_PASSWORD=');

// Prevent log/queue/session issues during tests
putenv('LOG_CHANNEL=null');
putenv('CACHE_STORE=array');
putenv('SESSION_DRIVER=array');
putenv('QUEUE_CONNECTION=sync');
putenv('BROADCAST_CONNECTION=null');
putenv('MAIL_MAILER=array');

// Payment Node must be enabled in tests
putenv('KRNODE_ENABLED=true');
putenv('KRNODE_API_KEY=test-node-api-key-hmac-shared-secret');
putenv('KRNODE_SUPPORTED_GATEWAYS=stripe');

require __DIR__ . '/../vendor/autoload.php';
