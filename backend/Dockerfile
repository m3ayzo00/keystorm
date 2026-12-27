# PHP packages, without the tools that are only for development
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction --ignore-platform-req=ext-*
COPY . .
RUN composer dump-autoload --no-dev --optimize --no-scripts

FROM php:8.3-apache-bookworm
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pdo_pgsql opcache \
    && rm -rf /var/lib/apt/lists/* \
    && a2enmod rewrite headers \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY docker/apache.conf /etc/apache2/sites-available/000-default.conf
COPY docker/ports.conf /etc/apache2/ports.conf
COPY docker/php.ini /usr/local/etc/php/conf.d/keystorm.ini

WORKDIR /var/www/html
COPY --from=vendor --chown=www-data:www-data /app ./
RUN php artisan package:discover --ansi

# Hosting services choose the port and pass it in PORT. Above 1024, so Apache does not need root.
ENV PORT=8080
EXPOSE 8080
USER www-data
CMD ["sh", "docker/start.sh"]
