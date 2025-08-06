# Claudina - Sistema de Gestión Mayorista de Ropa

Sistema completo para gestión mayorista de ropa especializada en talles grandes, con backend Django y frontend React/Next.js.

## 🏗️ Arquitectura del Proyecto

```
claudina-mvp/
├── 📁 Backend (Django)
│   ├── claudina_backend/     # Configuración principal
│   ├── users/               # Gestión de usuarios y roles
│   ├── products/            # Gestión de productos y stock
│   ├── orders/              # Gestión de pedidos y clientes
│   ├── api/                 # API REST con DRF
│   ├── templates/           # Templates HTML
│   ├── static/              # Archivos estáticos
│   ├── docker-compose.yml   # Orquestación Docker
│   ├── Dockerfile          # Imagen Docker
│   ├── Makefile            # Comandos de desarrollo
│   └── requirements.txt    # Dependencias Python
│
└── 📁 Frontend (Next.js)
    └── claudina-frontend/
        ├── src/
        │   ├── app/         # Páginas Next.js App Router
        │   ├── components/  # Componentes React
        │   ├── lib/         # Utilidades
        │   ├── services/    # Servicios API
        │   ├── store/       # Estado global (Zustand)
        │   └── types/       # Tipos TypeScript
        ├── package.json     # Dependencias Node.js
        ├── next.config.js   # Configuración Next.js
        ├── tailwind.config.ts # Configuración Tailwind
        └── tsconfig.json    # Configuración TypeScript
```

## 🚀 Características Principales

### Backend (Django)
- ✅ **Gestión de Productos**: Categorías, talles, colores, stock y precios
- ✅ **Gestión de Pedidos**: Estados, clientes, descuento automático de stock
- ✅ **Generación de PDFs**: Automática para pedidos con reportlab
- ✅ **Panel de Administración**: Django Admin personalizado
- ✅ **API REST**: Completa con DRF, filtros y paginación
- ✅ **Sistema de Usuarios**: Roles admin/operador
- ✅ **Docker**: Entorno containerizado
- ✅ **Testing**: pytest con coverage

### Frontend (Next.js)
- ✅ **Autenticación**: Login con manejo de sesión
- ✅ **Layout Responsivo**: Sidebar en desktop, menú hamburguesa en móvil
- ✅ **Dashboard**: Estadísticas y pedidos recientes
- ✅ **Protección de Rutas**: Autenticación requerida
- 🚧 **Gestión de Pedidos**: En desarrollo
- 🚧 **Gestión de Productos**: En desarrollo
- 🚧 **Gestión de Clientes**: En desarrollo

## 🛠️ Tecnologías

### Backend
- **Django 4.2.7** - Framework web
- **PostgreSQL 15** - Base de datos
- **Redis 7** - Cache y sesiones
- **Django REST Framework** - API REST
- **reportlab/xhtml2pdf** - Generación de PDFs
- **Docker & Docker Compose** - Contenedores
- **pytest** - Testing

### Frontend
- **Next.js 14** - Framework React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **Zustand** - Manejo de estado
- **React Hook Form** - Formularios
- **Axios** - Cliente HTTP
- **Lucide React** - Iconos
- **Recharts** - Gráficos

## 📦 Instalación y Configuración

### Prerrequisitos
- Docker y Docker Compose
- Node.js 18+ (para desarrollo frontend)
- Git

### 1. Clonar y Configurar Backend

```bash
# Clonar el repositorio
git clone <url-del-repositorio>
cd claudina-mvp

# Configurar variables de entorno
cp env.example .env
# Editar .env con tus configuraciones

# Configurar el proyecto (automático)
make setup
```

Este comando ejecutará automáticamente:
- Construcción de imágenes Docker
- Levantamiento de servicios
- Migraciones de base de datos
- Creación de superusuario
- Carga de datos de ejemplo

### 2. Configurar Frontend

```bash
# Entrar al directorio del frontend
cd claudina-frontend

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev
```

### 3. Acceder al Sistema

- **Backend Admin**: http://localhost:8000/admin/
- **API REST**: http://localhost:8000/api/
- **Frontend**: http://localhost:3000/

## 🔧 Comandos Útiles

### Backend (desde la raíz del proyecto)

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
```

### Frontend (desde claudina-frontend/)

```bash
# Servidor de desarrollo
npm run dev

# Construir para producción
npm run build

# Servidor de producción
npm run start

# Linting
npm run lint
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

El sistema incluye una API REST completa:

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

## 🎨 Diseño Frontend

### Características de UX
- **Paleta de colores**: Terracota (#E07A5F) como color principal
- **Tipografía**: Inter (sans-serif)
- **Responsive**: Optimizado para móvil, tablet y desktop
- **Accesibilidad**: Botones grandes, contraste adecuado
- **Usuario objetivo**: No técnico (madre del desarrollador)

### Funcionalidades Implementadas
- ✅ Login con autenticación
- ✅ Layout responsivo con sidebar
- ✅ Dashboard con estadísticas
- ✅ Protección de rutas
- ✅ Manejo de sesión persistente

## 📊 Panel de Administración

Acceso: `http://localhost:8000/admin/`

### Características del Admin
- **Productos**: Gestión con variantes inline, filtros por categoría
- **Pedidos**: Estados, totales automáticos, filtros por fecha
- **Clientes**: Gestión completa con búsqueda
- **Usuarios**: Roles diferenciados, permisos granulares

## 📄 Generación de PDFs

El sistema genera automáticamente PDFs de pedidos:
- Información completa del cliente
- Detalle de productos con precios
- Totales calculados automáticamente
- Diseño profesional y legible

## 🧪 Testing

### Backend
```bash
# Ejecutar todos los tests
make test

# Ejecutar tests con coverage
make coverage

# Ver reporte de coverage
open htmlcov/index.html
```

### Frontend
```bash
# Ejecutar tests (cuando se implementen)
npm test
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