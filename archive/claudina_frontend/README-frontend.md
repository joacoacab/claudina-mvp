# Claudina Frontend

Frontend de React/Next.js para el sistema de gestión mayorista de ropa para talles especiales.

## 🚀 Características

- **Next.js 14** con App Router y TypeScript
- **Tailwind CSS** para estilos modernos y responsivos
- **Zustand** para manejo de estado
- **React Hook Form** para formularios
- **Axios** para comunicación con la API REST
- **Lucide React** para iconos
- **Recharts** para gráficos y estadísticas

## 🎨 Diseño

- **Paleta de colores**: Terracota (#E07A5F) como color principal
- **Tipografía**: Inter (sans-serif)
- **Responsive**: Optimizado para móvil, tablet y desktop
- **Accesibilidad**: Botones grandes, contraste adecuado

## 📱 Funcionalidades

### ✅ Implementadas
- [x] Autenticación con login
- [x] Layout responsivo con sidebar
- [x] Dashboard con estadísticas
- [x] Protección de rutas
- [x] Manejo de sesión persistente

### 🚧 En desarrollo
- [ ] Gestión de pedidos (listado, detalle, crear)
- [ ] Gestión de productos (listado, stock)
- [ ] Gestión de clientes
- [ ] Generación de PDFs
- [ ] Gráficos de estadísticas

## 🛠️ Instalación

### Prerrequisitos
- Node.js 18+ 
- Backend Django funcionando en `localhost:8000`

### Pasos

1. **Instalar dependencias**:
```bash
npm install
```

2. **Configurar variables de entorno**:
```bash
cp .env.example .env.local
```

3. **Ejecutar en desarrollo**:
```bash
npm run dev
```

4. **Abrir en el navegador**:
```
http://localhost:3000
```

## 📁 Estructura del Proyecto

```
src/
├── app/                    # Páginas de Next.js App Router
│   ├── dashboard/         # Dashboard principal
│   ├── login/            # Página de login
│   └── globals.css       # Estilos globales
├── components/            # Componentes reutilizables
│   ├── Layout.tsx        # Layout principal
│   └── ProtectedRoute.tsx # Protección de rutas
├── lib/                   # Utilidades
│   └── utils.ts          # Funciones auxiliares
├── services/             # Servicios de API
│   └── api.ts           # Configuración de Axios
├── store/                # Estado global
│   └── auth.ts          # Store de autenticación
└── types/                # Tipos TypeScript
    └── index.ts         # Interfaces
```

## 🔧 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Construir para producción
- `npm run start` - Servidor de producción
- `npm run lint` - Linting del código

## 🎯 Usuario Objetivo

El sistema está diseñado para ser usado por **usuarios no técnicos** (como la madre del desarrollador), por lo que:

- **Interfaz intuitiva** y fácil de usar
- **Botones grandes** y bien contrastados
- **Navegación clara** y accesible
- **Responsive** para uso en móvil
- **Mensajes de error** claros y visibles

## 🔗 Integración con Backend

El frontend se conecta al backend Django a través de:
- **API REST** en `/api/*`
- **Autenticación** por sesión/cookies
- **Proxy** configurado en `next.config.js`

## 🚀 Próximos Pasos

1. **Completar módulos principales**:
   - Gestión de pedidos
   - Gestión de productos
   - Gestión de clientes

2. **Mejorar UX**:
   - Agregar loading states
   - Mejorar manejo de errores
   - Agregar confirmaciones

3. **Funcionalidades avanzadas**:
   - Gráficos de estadísticas
   - Filtros avanzados
   - Búsqueda en tiempo real

## 📞 Soporte

Para dudas o problemas, contactar al desarrollador.
