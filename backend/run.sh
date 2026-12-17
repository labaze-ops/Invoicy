#!/bin/bash

set -euo pipefail

# Définition des couleurs
GREEN="\033[0;32m"
YELLOW="\033[0;33m"
RED="\033[0;31m"
NC="\033[0m"

log_message() {
    echo -e "${GREEN}▶ $1${NC}"
}

error_message() {
    echo -e "${RED}[ERROR] $1${NC}"
}

# Vérifier si Composer et Symfony CLI sont installés
command -v composer >/dev/null 2>&1 || { error_message "Composer n'est pas installé."; exit 1; }
command -v symfony >/dev/null 2>&1 || { error_message "Symfony CLI n'est pas installé."; exit 1; }

log_message "Installation ou vérification des dépendances..."
composer install --no-interaction --prefer-dist --optimize-autoloader

# Vérification de la base de données
log_message "Vérification de la base de données..."
symfony console doctrine:database:create --if-not-exists --quiet

# Exécution des migrations si nécessaire
log_message "Vérification des migrations..."
symfony console doctrine:migrations:migrate --no-interaction --allow-no-migration --quiet

# Nettoyage et préchauffage du cache
log_message "Nettoyage du cache..."
symfony console cache:clear --no-interaction

log_message "Péchauffage du cache..."
symfony console cache:warmup

log_message "Démarrage du serveur Symfony..."
exec symfony serve --no-tls --port=8000 --allow-all-ip --dir=public
