# Dev Market - Docker Compose Deployment

Complete Docker Compose setup with CI/CD pipeline for Dev Market.

## 🚀 Quick Start

### Local Development

```bash
# Make setup executable
chmod +x setup.sh

# Run interactive setup
./setup.sh

# Or use make
make dev
make migrate
```

### Production Deployment

```bash
# Option 1: Use setup script
chmod +x setup.sh
./setup.sh

# Option 2: Direct deployment
chmod +x deploy.sh
./deploy.sh "YOUR_SERVER_PASSWORD"

# Option 3: Make command
make deploy
```

## 📁 New Files Created

### Docker Configuration
- `Dockerfile` - Multi-stage build for Laravel + React
- `docker-compose.yml` - Complete service orchestration
- `.dockerignore` - Exclude files from Docker build
- `docker/entrypoint.sh` - Container initialization script
- `docker/nginx-ssl.conf` - Enhanced Nginx config with SSL

### Deployment & CI/CD
- `deploy.sh` - Automated deployment script
- `setup.sh` - Interactive setup wizard
- `server-setup.sh` - Initial server configuration
- `.github/workflows/deploy.yml` - GitHub Actions CI/CD

### Configuration
- `.env.production` - Production environment variables
- `Makefile` - Convenient command shortcuts
- `DEPLOYMENT.md` - Complete deployment guide

## 📋 Services Included

1. **App** (PHP-FPM) - Laravel application
2. **MySQL** - PostgreSQL/MySQL database
3. **Redis** - Cache & message queue
4. **Nginx** - Web server with SSL support
5. **Queue Worker** - Background job processing
6. **Scheduler** - Cron job runner

## 🔧 Configuration

Edit `.env` or `.env.production` with your settings:

```env
APP_URL=https://your-domain.com
DB_PASSWORD=your_secure_password
REDIS_PASSWORD=your_secure_password
STRIPE_PUBLIC_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
```

## 📚 Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- Detailed deployment instructions
- SSL certificate setup
- Database backup/restore
- Monitoring and logging
- Troubleshooting guide
- Security checklist

## 🎯 Deployment Methods

### Method 1: Automated Script (Recommended)
```bash
./deploy.sh "password"
```

### Method 2: GitHub Actions (Fully Automated)
Push to main branch, workflow handles deployment

### Method 3: Manual Docker Compose
```bash
docker compose --profile full up -d
docker compose exec app php artisan migrate --force
```

## 🛠️ Useful Commands

```bash
# View all available commands
make help

# Development
make dev                 # Start development
make dev-down           # Stop development

# Production
make up                 # Start all services
make down               # Stop services
make logs               # View logs

# Database
make migrate            # Run migrations
make seed               # Seed database
make db-reset           # Reset database

# Maintenance
make cache-clear        # Clear caches
make optimize           # Optimize app
make test              # Run tests
```

## 🔐 Security Features

- ✅ SSL/TLS encryption
- ✅ Secure cookie configuration
- ✅ CORS protection
- ✅ SQL injection prevention (Eloquent ORM)
- ✅ XSS protection headers
- ✅ CSRF token protection
- ✅ Password hashing with Bcrypt

## 📊 Server Requirements

**Minimum:**
- CPU: 2 cores
- RAM: 2GB
- Storage: 20GB
- Network: 100 Mbps

**Recommended:**
- CPU: 4 cores
- RAM: 4GB+
- Storage: 50GB+
- Network: 1 Gbps

## 🚨 Important Notes

1. **Generate APP_KEY**: Running server will auto-generate if missing
2. **Database**: Creates `devmarket` database automatically
3. **Migrations**: Run automatically on deployment
4. **SSL Certificates**: Configure after initial setup using Let's Encrypt
5. **Backups**: Set up regular database backups
6. **Monitoring**: Configure log monitoring and alerting

## 📞 Support

For issues or questions:
1. Check logs: `docker compose logs -f`
2. Review [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section
3. Check Laravel logs: `docker compose exec app tail -f storage/logs/laravel.log`

## 📄 License

MIT License - See LICENSE file for details
