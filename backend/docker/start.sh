#!/bin/sh
# Prepares the database and starts the web server. Safe to run again: nothing is deleted or seeded twice.
set -e

# Render generates a random key without the "base64:" in front that Laravel expects.
case "$APP_KEY" in
    base64:* | '') ;;
    *) export APP_KEY="base64:$APP_KEY" ;;
esac

php artisan config:cache
php artisan route:cache
php artisan migrate --force
php artisan shop:seed-if-empty
# Free hosting has no scheduler, so old guest carts are removed at every start.
php artisan model:prune --model='App\Models\Cart'

exec apache2-foreground
