FROM php:8.3-apache

WORKDIR /var/www/backend

# Configuration du serveur Apache
RUN echo "ServerName localhost" >> /etc/apache2/apache2.conf

# Installation des dépendances
RUN apt-get update && apt-get install -y --no-install-recommends \
    cron \
    wget \
    nano \
    locales \
    coreutils \
    apt-utils \
    git \
    libicu-dev \
    g++ \
    libpng-dev \
    libxml2-dev \
    libzip-dev \
    libonig-dev \
    libxslt-dev \
    libcurl4-openssl-dev \
    libgd-dev \
    libssl-dev \
    libkrb5-dev && \
    rm -rf /var/lib/apt/lists/*

# Installation des extensions PHP et activation des modules Apache
RUN docker-php-ext-install curl pdo pdo_mysql mysqli gd opcache intl zip calendar dom mbstring gd xsl && a2enmod rewrite

# Génération des locales
RUN echo "en_US.UTF-8 UTF-8" > /etc/locale.gen && \
    echo "fr_FR.UTF-8 UTF-8" >> /etc/locale.gen && \
    locale-gen

# Installation de Composer
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

# Installation de Symfony CLI
COPY --from=ghcr.io/symfony-cli/symfony-cli:latest /usr/local/bin/symfony /usr/local/bin/symfony

# Configuration et installation des extensions supplémentaires
RUN a2enmod rewrite && \
    pecl install apcu && docker-php-ext-enable apcu

# Utilisation de l'installateur mlocati pour des extensions supplémentaires
ADD https://github.com/mlocati/docker-php-extension-installer/releases/latest/download/install-php-extensions /usr/local/bin/
RUN chmod +x /usr/local/bin/install-php-extensions && \
    sync && \
    install-php-extensions amqp imap

# Installation et activation de Xdebug
RUN pecl install xdebug && docker-php-ext-enable xdebug
RUN echo 'memory_limit = 512M' > /usr/local/etc/php/conf.d/php.ini

# Configuration apache
COPY /config/vhost.conf /etc/apache2/sites-available/000-default.conf
# Configuration de Xdebug
COPY ./config/xdebug.ini /usr/local/etc/php/conf.d/30-xdebug.ini

# Copie du code source et du script run.sh
COPY . /var/www/backend

# Attribution des droits appropriés

# Ajout des permissions d'exécution au script run.sh
RUN chown -R www-data:www-data /var/www/backend
RUN chmod +x /var/www/backend/run.sh

EXPOSE 8000

#run the script run.sh with the following permissions 
CMD ["/bin/bash", "-c", "/var/www/backend/run.sh"]
#cmd apache2-foreground
# CMD ["apache2-foreground"]
# CMD ["symfony", "server:start", "--no-tls", "--port=8000", "--dir=public", "--allow-all-ip"]