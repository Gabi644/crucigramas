#!/bin/bash
set -e

echo "Aplicando migraciones..."
python manage.py migrate --noinput

echo "Recolectando archivos estáticos..."
python manage.py collectstatic --noinput

echo "Registrando tarea periódica de Celery Beat..."
python setup_celery_task.py

echo "Iniciando servidor..."
exec "$@"
