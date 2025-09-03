# Guía de Configuración Local - Claudina MVP

Este documento te ayudará a configurar el proyecto Claudina MVP tanto con Docker como localmente.

## Opción 1: Configuración con Docker (Recomendada)

### Prerrequisitos
- Docker y Docker Compose instalados
- Git

### Pasos de instalación

1. **Clonar el repositorio** (si no lo has hecho):
```bash
git clone <tu-repositorio>
cd claudina-mvp
```

2. **Configurar variables de entorno**:
```bash
cp env.example .env
```

3. **Construir y levantar los servicios**:
```bash
# Opción A: Usando el Makefile (recomendado)
make setup-full

# Opción B: Comandos manuales
sudo docker compose build
sudo docker compose up -d
sudo docker compose exec web python manage.py migrate
sudo docker compose exec web python manage.py createsuperuser
sudo docker compose exec web python manage.py loadsampledata
```

4. **Verificar que todo esté funcionando**:
```bash
sudo docker compose ps
```

### URLs disponibles:
- **Backend Admin**: http://localhost:8000/admin/
- **Frontend**: http://localhost:3000/
- **API Backend**: http://localhost:8000/api/

## Opción 2: Configuración Local (Sin Docker)

### Prerrequisitos
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis
- Git

### Configuración del Backend (Django)

1. **Crear entorno virtual**:
```bash
cd claudina_backend
python3 -m venv venv
source venv/bin/activate  # En Linux/Mac
# o
venv\Scripts\activate     # En Windows
```

2. **Instalar dependencias**:
```bash
pip install -r requirements.txt
```

3. **Configurar base de datos PostgreSQL**:
```bash
# Crear base de datos (ejecutar en psql)
CREATE DATABASE claudina_db;
CREATE USER claudina_user WITH PASSWORD 'claudina_password';
GRANT ALL PRIVILEGES ON DATABASE claudina_db TO claudina_user;
```

4. **Configurar variables de entorno**:
Edita el archivo `.env` y ajusta las URLs para desarrollo local:
```bash
DATABASE_URL=postgres://claudina_user:claudina_password@localhost:5432/claudina_db
REDIS_URL=redis://localhost:6379/0
```

5. **Ejecutar migraciones**:
```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py loadsampledata
```

6. **Iniciar el servidor de desarrollo**:
```bash
python manage.py runserver 0.0.0.0:8000
```

### Configuración del Frontend (Next.js)

1. **Instalar dependencias**:
```bash
cd claudina_frontend
npm install
```

2. **Iniciar el servidor de desarrollo**:
```bash
npm run dev
```

## Comandos Útiles del Makefile

```bash
make help              # Mostrar todos los comandos disponibles
make build             # Construir las imágenes Docker
make up                # Levantar los servicios
make down              # Detener los servicios
make logs              # Ver logs de los servicios
make shell             # Abrir shell en el contenedor web
make migrate           # Ejecutar migraciones
make makemigrations    # Crear migraciones
make createsuperuser   # Crear superusuario
make test              # Ejecutar tests
make clean             # Limpiar archivos temporales
make status            # Ver estado de los servicios
make restart           # Reiniciar servicios
```

## Solución de Problemas

### Error: "has no healthcheck configured"
- ✅ **Solucionado**: Se agregaron healthchecks a Redis y PostgreSQL en docker-compose.yml

### Error: "docker-compose: command not found"
- ✅ **Solucionado**: Se actualizó el Makefile para usar `sudo docker compose`

### Error: "permission denied while trying to connect to Docker daemon"
- **Solución**: Usar `sudo` con los comandos de Docker
- **Alternativa**: Agregar tu usuario al grupo docker:
```bash
sudo usermod -aG docker $USER
newgrp docker
```

### Puertos ocupados
Si algún puerto está ocupado, puedes cambiarlos en `docker-compose.yml`:
- Backend: puerto 8000
- Frontend: puerto 3000
- PostgreSQL: puerto 5432
- Redis: puerto 6379

## Estructura del Proyecto

```
claudina-mvp/
├── claudina_backend/          # Backend Django
│   ├── api/                   # APIs REST
│   ├── orders/                # Módulo de pedidos
│   ├── products/              # Módulo de productos
│   ├── users/                 # Módulo de usuarios
│   └── requirements.txt       # Dependencias Python
├── claudina_frontend/         # Frontend Next.js
│   ├── src/                   # Código fuente
│   └── package.json           # Dependencias Node.js
├── docker-compose.yml         # Configuración Docker
├── Makefile                   # Comandos automatizados
└── .env                       # Variables de entorno
```

## Próximos Pasos

1. Accede al admin de Django: http://localhost:8000/admin/
2. Crea productos y categorías
3. Accede al frontend: http://localhost:3000/
4. Prueba la funcionalidad de pedidos

¡Tu proyecto Claudina MVP está listo para desarrollo! 🚀