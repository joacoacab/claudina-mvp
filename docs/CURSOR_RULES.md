# Cursor Rules — Claudina MVP

**Objetivo**: rescatar y simplificar MVP de tienda:
- Django monolito + Django Admin
- Templates de Django + HTMX/Alpine (React solo como “islas” si es imprescindible)
- Postgres, Redis (sesiones/cache), Celery **preparado** pero **apagado**
- Checkout SIN pago online: crear Order y enviar WhatsApp/Email
- Despliegue local con docker-compose

**No hacer (por ahora)**:
- No reactivar `archive/claudina_frontend`
- No migrar a SPA ni Next.js
- No agregar dependencias nuevas salvo justificado
- No tocar `archive/` más que para leer

**Estructura relevante**:
- `claudina_backend/urls.py` (incluye api, orders, tracking y products)
- `claudina_backend/apps/products/` (catálogo)
- `claudina_backend/apps/orders/` (pedidos + `cart_*`)
- `claudina_backend/templates/` (base, products, cart)
- `docker-compose.yml` (web+db+redis)
- `.env.example` (variables)

**Estilo**:
- Vistas Django simples, formularios con CSRF
- HTMX para interacciones “agregar/quitar” y parciales (`hx-target`, `hx-swap`)
- Commits pequeños, mensajes claros
- Tests mínimos en apps tocadas
