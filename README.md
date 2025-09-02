# 🏪 Claudina MVP - Sistema de Gestión de Ropa

Sistema completo de gestión para tienda de ropa con backend Django y frontend Next.js.

## 🚀 **Características Principales**

- **Backend Django**: API REST robusta con autenticación por sesiones
- **Frontend Next.js**: Interfaz moderna y responsive con TypeScript
- **Base de Datos**: PostgreSQL con Redis para cache
- **Docker**: Entorno completo containerizado
- **Configuración Inteligente**: Se adapta automáticamente al entorno

## 🏗️ **Arquitectura**

```
claudina-mvp/
├── claudina_backend/          # Backend Django
│   ├── apps/                  # Aplicaciones Django
│   ├── api/                   # API REST
│   └── config/                # Configuración
├── claudina_frontend/         # Frontend Next.js
│   └── src/                   # Código fuente
├── docker-compose.yml         # Configuración Docker unificada
├── Makefile                   # Comandos inteligentes
└── .env                       # Variables de entorno
```

## ⚡ **Inicio Rápido**

### **1. Clonar el repositorio**
```bash
git clone <url-del-repositorio>
cd claudina-mvp
```

### **2. Configurar variables de entorno**
```bash
cp env.example .env
# Editar .env con tus configuraciones
```

### **3. Iniciar servicios**
```bash
make up          # Inicia todos los servicios
# o
make dev         # Inicia en modo desarrollo
```

### **4. Acceder a la aplicación**
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **Admin Django**: http://localhost:8000/admin

## 🛠️ **Comandos Principales**

```bash
make help                    # Ver todos los comandos disponibles
make up                      # Levantar servicios
make down                    # Detener servicios
make logs                    # Ver logs
make migrate                 # Ejecutar migraciones
make createsuperuser         # Crear superusuario
make test                    # Ejecutar tests
make clean                   # Limpiar todo
```

## 🔧 **Configuración Inteligente**

El sistema detecta automáticamente el entorno y se configura:

- **Desarrollo**: `DEBUG=True`, hot-reload, puertos estándar
- **Producción**: `DEBUG=False`, gunicorn, optimizaciones

### **Variables de Entorno Principales**

```bash
# Entorno
NODE_ENV=development
DEBUG=True

# Base de datos
DB_NAME=claudina_db
DB_USER=claudina_user
DB_PASSWORD=claudina_password

# Servicios
BACKEND_PORT=8000
FRONTEND_PORT=3000

# Seguridad
SECRET_KEY=your-secret-key
CSRF_TRUSTED_ORIGINS=http://localhost:3000,http://localhost:8000
```

## 📱 **Funcionalidades Implementadas**

### **✅ Completadas**
- [x] Autenticación de usuarios
- [x] Gestión de productos (CRUD)
- [x] Gestión de categorías, talles y colores
- [x] Sistema de pedidos básico
- [x] Gestión de clientes
- [x] Dashboard administrativo
- [x] API REST completa

### **🔄 En Desarrollo**
- [ ] Ajuste de stock
- [ ] Historial de productos
- [ ] Gestión de inventario
- [ ] Reportes y estadísticas

### **📋 Pendientes**
- [ ] Subida de imágenes
- [ ] Sistema de notificaciones
- [ ] Integración con WhatsApp
- [ ] Reportes avanzados

## 🐳 **Docker**

### **Servicios**
- **web**: Backend Django
- **frontend**: Next.js
- **db**: PostgreSQL
- **redis**: Cache y sesiones

### **Comandos Docker**
```bash
docker-compose up -d          # Levantar en background
docker-compose logs -f        # Ver logs en tiempo real
docker-compose exec web bash  # Shell del backend
docker-compose exec frontend sh  # Shell del frontend
```

## 🧪 **Testing**

### **Backend**
```bash
make test                     # Tests unitarios
make test -- --coverage      # Con cobertura
```

### **Frontend**
```bash
cd claudina_frontend
npm run test                  # Tests unitarios
npm run lint                  # Linting
npm run build                 # Build de producción
```

## 📊 **Monitoreo**

### **Health Checks**
- Base de datos: Verificación de conexión
- Redis: Ping de salud
- Backend: Endpoint `/api/health/`
- Frontend: Endpoint `/api/health`

### **Logs**
```bash
make logs                     # Todos los servicios
make logs-web                 # Solo backend
make logs-frontend            # Solo frontend
make logs-db                  # Solo base de datos
```

## 🔒 **Seguridad**

- **CSRF Protection**: Tokens CSRF automáticos
- **CORS**: Configuración restrictiva
- **Autenticación**: Sistema de sesiones seguro
- **Validación**: Frontend y backend
- **Variables de entorno**: Configuración externa

## 📈 **Escalabilidad**

- **Arquitectura modular**: Separación clara de responsabilidades
- **API First**: Diseño API-driven
- **Stateless**: Backend sin estado
- **Cache**: Redis para optimización
- **Microservicios**: Preparado para escalar

## 🚀 **Despliegue**

### **Desarrollo**
```bash
make dev                      # Entorno de desarrollo
```

### **Producción**
```bash
make prod                     # Entorno de producción
# o
ENV=production make up        # Forzar modo producción
```

## 🤝 **Contribución**

1. Fork del repositorio
2. Crear rama para feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit de cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear Pull Request

## 📚 **Documentación**

- [Arquitectura](ARCHITECTURE.md) - Documentación técnica detallada
- [Funcionalidades](claudina_frontend/FUNCIONALIDADES.md) - Lista de funcionalidades
- [API](claudina_backend/api/) - Documentación de endpoints

## 🆘 **Soporte**

- **Issues**: Crear issue en GitHub
- **Documentación**: Revisar ARCHITECTURE.md
- **Logs**: Usar `make logs` para debugging

## 📄 **Licencia**

Este proyecto es privado y confidencial.

---

**Desarrollado con ❤️ para Claudina** 