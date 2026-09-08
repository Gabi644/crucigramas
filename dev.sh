#!/bin/bash

# Colores para la terminal
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Iniciando Entorno de Desarrollo (Crucigramas) ===${NC}"

# 1. Verificar si Docker Desktop está corriendo
echo -e "\nVerificando Docker Desktop..."
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}[ERROR] Docker Desktop no está ejecutándose. Por favor, ábrelo primero.${NC}"
    exit 1
fi
echo -e "${GREEN}[OK] Docker está activo.${NC}"

# 2. Bajar contenedores previos
echo -e "\nApagando contenedores previos..."
docker compose down --remove-orphans

echo -e "\nLimpiando imágenes de perfil locales..."
rm -rf backend/media/profiles/*
mkdir -p backend/media/profiles
touch backend/media/profiles/.gitkeep

echo -e "\nEliminando volumen de Postgres para tener una base limpia..."
docker volume ls -q | grep "postgres_data" | xargs -r docker volume rm 2>/dev/null \
  || echo -e "${BLUE}[INFO] No había volumen postgres_data previo, continuando.${NC}"

# 3. Construir las imágenes (Build)
echo -e "\nConstruyendo imágenes (build)..."
if ! docker compose build; then
    echo -e "${RED}[ERROR] Falló la construcción de las imágenes.${NC}"
    exit 1
fi

# 4. Levantar la base de datos primero
echo -e "\nLevantando Base de Datos..."
if ! docker compose up -d db; then
    echo -e "${RED}[ERROR] No se pudo levantar la base de datos.${NC}"
    exit 1
fi

# 5. Esperar a que la BD esté lista
echo -e "\nEsperando 10 segundos para que la base de datos inicie correctamente..."
sleep 10

# 6. Migraciones de Django
echo -e "\nGenerando archivos de migración (por si hay modelos nuevos)..."
if ! docker compose run --rm backend python manage.py makemigrations; then
    echo -e "${RED}[ERROR] Falló la creación de migraciones.${NC}"
    exit 1
fi

echo -e "\nCorriendo migraciones limpias de Django..."
if ! docker compose run --rm backend python manage.py migrate; then
    echo -e "${RED}[ERROR] Falló la migración. Posiblemente la Base de Datos sigue apagada.${NC}"
    exit 1
fi

echo -e "\nGenerando juegos iniciales (Seed)..."
docker compose run --rm backend python manage.py seed_juegos

# 7. Levantar el Backend
echo -e "\nLevantando Backend de Django..."
if ! docker compose up -d backend; then
    echo -e "${RED}[ERROR] No se pudo levantar el backend.${NC}"
    exit 1
fi

# Listar contenedores activos
echo -e "\nEstado de los contenedores:"
docker compose ps

echo -e "\n${BLUE}====================================================${NC}"
echo -e "${BLUE}  SERVICIOS ACTIVOS                                 ${NC}"
echo -e "${BLUE}====================================================${NC}"
echo -e "🚀 Backend:      http://localhost:8040"
echo -e "🐘 Base de Datos: localhost:5433"
echo -e "${BLUE}====================================================${NC}"

echo -e "${GREEN}\n=== ¡Todo listo! El Backend de Crucigramas está corriendo ===${NC}"
echo -e "${BLUE}[INFO] Para levantar el frontend, abre otra terminal, entra a la carpeta 'frontend' y ejecuta 'npm run dev'.${NC}"
