# Guía de Despliegue en Producción (Google Cloud) 🚀

Sigue estos pasos exactos una vez que te hayas conectado por SSH a tu máquina virtual en Google Cloud y hayas clonado este repositorio.

## Requisitos Previos en el Servidor
Asegúrate de tener instalado Docker y Docker Compose V2. Si es una máquina limpia de Ubuntu, instálalos corriendo:
```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo systemctl enable docker
sudo systemctl start docker
# Para correr docker sin "sudo" (opcional pero recomendado):
sudo usermod -aG docker $USER
newgrp docker
```

---

## Paso 1: Configurar el Entorno
Una vez clonado el repo, entra a la carpeta del proyecto:
```bash
cd crucigramas
```
Copia el archivo de ejemplo para crear el archivo real de variables de entorno:
```bash
cp .env.example .env
```
*(Nota: Pega en ese `.env` el contenido del `.env` que generamos, con tus claves reales. NUNCA subas un `.env` con contraseñas reales a GitHub).*

## Paso 2: Levantar la Infraestructura Principal
Ejecuta el siguiente comando para construir todas las imágenes (Front y Back) y arrancar la base de datos, Redis y Daphne:
```bash
docker compose -f docker-compose.prod.yml up -d --build
```
> **Nota:** La bandera `--build` compilará React (Frontend) en archivos estáticos. Nginx arrancará sin SSL al inicio.

## Paso 3: Inicializar la Base de Datos
La primera vez que levantas el sistema, la base de datos de Postgres estará vacía. Debemos crear las tablas y recolectar estáticos:
```bash
# Aplica las migraciones de Django
docker compose -f docker-compose.prod.yml exec backend python manage.py migrate

# Recopila los archivos estáticos del panel de admin de Django para que Nginx los vea
docker compose -f docker-compose.prod.yml exec backend python manage.py collectstatic --no-input
```

## Paso 4: Obtener el Certificado HTTPS (SSL) con Certbot
En tu archivo `docker-compose.prod.yml`, Nginx ya está preparado para escuchar a Certbot.

1. Ejecuta este comando (reemplazando `tu@email.com` por tu correo real) para emitir el certificado gratis:
```bash
docker run -it --rm --name certbot \
  -v "$(pwd)/certbot/conf:/etc/letsencrypt" \
  -v "$(pwd)/certbot/www:/var/www/certbot" \
  certbot/certbot certonly --webroot -w /var/www/certbot \
  -d crucigrama.ar -d www.crucigrama.ar \
  --email tu@email.com --agree-tos --no-eff-email
```
*Si esto arroja un mensaje de "Éxito (Congratulations!)", significa que Certbot ya descargó las llaves.*

2. Ahora habilita HTTPS en Nginx:
Abre el archivo `nginx/nginx.prod.conf`:
```bash
nano nginx/nginx.prod.conf
```
- Descomenta la línea `return 301 https://$host$request_uri;` (borrando el `#`).
- Elimina los `#` de todo el bloque inferior que dice `SERVIDOR HTTPS`.
- Guarda los cambios (`Ctrl+O`, `Enter`, `Ctrl+X`).

3. Reinicia Nginx para que aplique la nueva seguridad:
```bash
docker compose -f docker-compose.prod.yml restart gateway
```

## 🎉 ¡Listo!
Si navegas a `https://crucigrama.ar`, deberías ver tu aplicación funcionando a la perfección, rápida y con el candado verde de seguridad. 

Para revisar los logs en el futuro, si hay algún error, usa:
```bash
docker compose -f docker-compose.prod.yml logs -f backend
```
