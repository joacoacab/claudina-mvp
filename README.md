# Claudina - Sistema de Gestión Mayorista de Ropa

Backend Django para un emprendimiento de ropa mayorista especializada en talles grandes. El sistema está diseñado para escalabilidad y mantenimiento profesional.

## 🚀 Características Principales

- **Gestión de Productos**: Categorías, talles, colores, stock y precios por unidad/pack
- **Gestión de Pedidos**: Sistema completo con estados, clientes y descuento automático de stock
- **Generación de PDFs**: Automática para pedidos con reportlab
- **Panel de Administración**: Django Admin personalizado con filtros avanzados
- **API REST**: Preparada para integración con frontend React
- **Sistema de Usuarios**: Roles de administrador y operador
- **Docker**: Entorno containerizado para desarrollo y producción

## 🏗️ Arquitectura

```
claudina-mvp/
├── claudina_backend/          # Configuración principal de Django
├── users/                     # Gestión de usuarios y roles
├── products/                  # Gestión de productos y stock
├── orders/                    # Gestión de pedidos y clientes
├── api/                       # API REST con DRF
├── docker-compose.yml         # Orquestación de contenedores
├── Dockerfile                 # Imagen de la aplicación
├── Makefile                   # Comandos útiles para desarrollo
├── requirements.txt           # Dependencias de Python
└── env.example               # Variables de entorno de ejemplo
```

## 🛠️ Tecnologías

- **Backend**: Django 4.2.7
- **Base de Datos**: PostgreSQL 15
- **Cache**: Redis 7
- **API**: Django REST Framework
- **PDFs**: reportlab, xhtml2pdf
- **Contenedores**: Docker & Docker Compose
- **Testing**: pytest, coverage

## 📦 Instalación y Configuración

### Prerrequisitos

- Docker y Docker Compose
- Git

### Configuración Inicial

1. **Clonar el repositorio**:
```bash
git clone <url-del-repositorio>
cd claudina-mvp
```

2. **Configurar variables de entorno**:
```bash
cp env.example .env
# Editar .env con tus configuraciones
```

3. **Configurar el proyecto**:
```bash
make setup
```

Este comando ejecutará automáticamente:
- Construcción de imágenes Docker
- Levantamiento de servicios
- Migraciones de base de datos
- Creación de superusuario
- Carga de datos de ejemplo

### Comandos Útiles

```bash
# Ver todos los comandos disponibles
make help

# Levantar servicios
make up

# Detener servicios
make down

# Ver logs
make logs

# Abrir shell en contenedor
make shell

# Ejecutar migraciones
make migrate

# Crear migraciones
make makemigrations

# Ejecutar tests
make test

# Ejecutar tests con coverage
make coverage

# Cargar datos de ejemplo
make load-sample-data

# Limpiar archivos temporales
make clean
```

## 🗄️ Estructura de la Base de Datos

### Usuarios
- **User**: Modelo personalizado con roles (admin/operador)
- Roles diferenciados con permisos específicos

### Productos
- **Category**: Categorías de productos
- **Size**: Talles disponibles
- **Color**: Colores de productos
- **Product**: Productos principales
- **ProductVariant**: Variantes por talle/color con stock

### Pedidos
- **Customer**: Clientes del sistema
- **Order**: Pedidos con estados y totales
- **OrderItem**: Items individuales de cada pedido

## 🔌 API REST

El sistema incluye una API REST completa preparada para integración con frontend:

### Endpoints Principales

- `GET/POST /api/users/` - Gestión de usuarios
- `GET/POST /api/categories/` - Categorías de productos
- `GET/POST /api/products/` - Productos
- `GET/POST /api/variants/` - Variantes de productos
- `GET/POST /api/customers/` - Clientes
- `GET/POST /api/orders/` - Pedidos

### Características de la API

- Autenticación por sesión
- Filtros avanzados con django-filter
- Búsqueda y ordenamiento
- Paginación automática
- Serializers anidados para datos complejos

## 📊 Panel de Administración

Acceso: `http://localhost:8000/admin/`

### Características del Admin

- **Productos**: Gestión con variantes inline, filtros por categoría
- **Pedidos**: Estados, totales automáticos, filtros por fecha
- **Clientes**: Gestión completa con búsqueda
- **Usuarios**: Roles diferenciados, permisos granulares

## 📄 Generación de PDFs

El sistema genera automáticamente PDFs de pedidos usando reportlab:

- Información completa del cliente
- Detalle de productos con precios
- Totales calculados automáticamente
- Diseño profesional y legible

## 🧪 Testing

```bash
# Ejecutar todos los tests
make test

# Ejecutar tests con coverage
make coverage

# Ver reporte de coverage
open htmlcov/index.html
```

### Cobertura de Tests

- Tests de modelos para cada app
- Tests de API REST
- Tests de funcionalidades críticas (stock, pedidos)
- Coverage mínimo del 80%

## 🔧 Configuración de Desarrollo

### Variables de Entorno Importantes

```bash
# Django
DEBUG=True
SECRET_KEY=your-secret-key

# Base de datos
DATABASE_URL=postgres://user:pass@db:5432/dbname

# Redis
REDIS_URL=redis://redis:6379/0

# WhatsApp (futuras integraciones)
WHATSAPP_API_TOKEN=your-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-id
```

### Estructura de Archivos

```
├── claudina_backend/
│   ├── settings.py      # Configuración principal
│   ├── urls.py          # URLs principales
│   └── wsgi.py          # WSGI application
├── users/
│   ├── models.py        # Modelo de usuario personalizado
│   ├── admin.py         # Admin de usuarios
│   ├── serializers.py   # API serializers
│   └── tests.py         # Tests de usuarios
├── products/
│   ├── models.py        # Modelos de productos
│   ├── admin.py         # Admin de productos
│   ├── serializers.py   # API serializers
│   └── tests.py         # Tests de productos
├── orders/
│   ├── models.py        # Modelos de pedidos
│   ├── admin.py         # Admin de pedidos
│   ├── serializers.py   # API serializers
│   ├── utils.py         # Generación de PDFs
│   └── tests.py         # Tests de pedidos
└── api/
    ├── urls.py          # URLs de la API
    └── views.py         # ViewSets de la API
```

## 🚀 Despliegue

### Producción

1. **Configurar variables de producción**:
```bash
DEBUG=False
SECRET_KEY=production-secret-key
ALLOWED_HOSTS=your-domain.com
```

2. **Construir y desplegar**:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Escalabilidad

El sistema está preparado para:
- Múltiples instancias con load balancer
- Cache distribuido con Redis
- Base de datos replicada
- Integración con CDN para archivos estáticos

## 🔮 Futuras Integraciones

### WhatsApp Business API
- Webhooks para recibir pedidos
- Envío automático de PDFs
- Notificaciones de estado

### Frontend React
- API REST preparada
- Autenticación JWT
- Real-time updates

### E-commerce
- Integración con MercadoLibre
- APIs de Instagram/Facebook
- Pasarelas de pago

## 👥 Contribución

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🤝 Soporte

Para soporte técnico o consultas:
- Email: soporte@claudina.com
- WhatsApp: +54 11 1234-5678

---

**Desarrollado con ❤️ para el emprendimiento de ropa mayorista**
