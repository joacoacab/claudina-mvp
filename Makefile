# Makefile inteligente para Claudina MVP
# Se adapta automáticamente al entorno (desarrollo/producción)

.PHONY: help up down build logs clean test migrate createsuperuser shell frontend backend status restart dev prod

# Detectar entorno automáticamente
ENV ?= $(shell if [ -f .env.production ]; then echo "production"; else echo "development"; fi)
COMPOSE_FILE = docker-compose.yml
PROJECT_NAME = claudina-mvp

# Colores para output
GREEN = \033[0;32m
YELLOW = \033[1;33m
RED = \033[0;31m
BLUE = \033[0;34m
NC = \033[0m # No Color

# Configuración por entorno
ifeq ($(ENV),production)
	COMPOSE_OPTS = -f $(COMPOSE_FILE)
	BACKEND_COMMAND = gunicorn claudina_backend.wsgi:application --bind 0.0.0.0:8000
	FRONTEND_COMMAND = npm start
	NODE_ENV = production
	DEBUG = False
else
	COMPOSE_OPTS = -f $(COMPOSE_FILE)
	BACKEND_COMMAND = python manage.py runserver 0.0.0.0:8000
	FRONTEND_COMMAND = npm run dev
	NODE_ENV = development
	DEBUG = True
endif

help: ## Mostrar esta ayuda
	@echo "$(GREEN)Comandos disponibles para entorno $(BLUE)$(ENV)$(NC):"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(YELLOW)%-20s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "$(BLUE)Variables de entorno:$(NC)"
	@echo "  ENV=$(ENV)"
	@echo "  NODE_ENV=$(NODE_ENV)"
	@echo "  DEBUG=$(DEBUG)"

up: ## Levantar servicios
	@echo "$(GREEN)Levantando servicios en modo $(BLUE)$(ENV)$(NC)..."
	@echo "$(YELLOW)Backend command: $(BACKEND_COMMAND)$(NC)"
	@echo "$(YELLOW)Frontend command: $(FRONTEND_COMMAND)$(NC)"
	ENV=$(ENV) NODE_ENV=$(NODE_ENV) DEBUG=$(DEBUG) BACKEND_COMMAND="$(BACKEND_COMMAND)" FRONTEND_COMMAND="$(FRONTEND_COMMAND)" docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) up -d

down: ## Detener servicios
	@echo "$(RED)Deteniendo servicios...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) down

build: ## Construir imágenes
	@echo "$(YELLOW)Construyendo imágenes para entorno $(BLUE)$(ENV)$(NC)...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) build

logs: ## Ver logs de todos los servicios
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) logs -f

logs-web: ## Ver logs del backend
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) logs -f web

logs-frontend: ## Ver logs del frontend
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) logs -f frontend

logs-db: ## Ver logs de la base de datos
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) logs -f db

clean: ## Limpiar contenedores, imágenes y volúmenes
	@echo "$(RED)Limpiando todo...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) down -v --rmi all
	docker system prune -f

test: ## Ejecutar tests del backend
	@echo "$(YELLOW)Ejecutando tests...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec web python manage.py test

migrate: ## Ejecutar migraciones
	@echo "$(YELLOW)Ejecutando migraciones...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec web python manage.py migrate

makemigrations: ## Crear migraciones
	@echo "$(YELLOW)Creando migraciones...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec web python manage.py makemigrations

createsuperuser: ## Crear superusuario
	@echo "$(YELLOW)Creando superusuario...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec web python manage.py createsuperuser

shell: ## Abrir shell de Django
	@echo "$(YELLOW)Abriendo shell de Django...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec web python manage.py shell

collectstatic: ## Recolectar archivos estáticos
	@echo "$(YELLOW)Recolectando archivos estáticos...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec web python manage.py collectstatic --noinput

frontend: ## Abrir shell del frontend
	@echo "$(YELLOW)Abriendo shell del frontend...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec frontend sh

backend: ## Abrir shell del backend
	@echo "$(YELLOW)Abriendo shell del backend...$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) exec web sh

restart: down up ## Reiniciar servicios

status: ## Mostrar estado de los servicios
	@echo "$(YELLOW)Estado de los servicios en entorno $(BLUE)$(ENV)$(NC):$(NC)"
	docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) ps

# Comandos específicos por entorno
dev: ## Iniciar entorno de desarrollo
	@$(MAKE) ENV=development up
	@echo "$(GREEN)Entorno de desarrollo iniciado!$(NC)"
	@echo "$(YELLOW)Backend: http://localhost:8000$(NC)"
	@echo "$(YELLOW)Frontend: http://localhost:3000$(NC)"
	@echo "$(YELLOW)Admin: http://localhost:8000/admin$(NC)"

prod: ## Iniciar entorno de producción
	@$(MAKE) ENV=production up
	@echo "$(GREEN)Entorno de producción iniciado!$(NC)"
	@echo "$(YELLOW)Backend: http://localhost:8000$(NC)"
	@echo "$(YELLOW)Frontend: http://localhost:3000$(NC)"

# Comandos de utilidad
health: ## Verificar salud de los servicios
	@echo "$(YELLOW)Verificando salud de los servicios...$(NC)"
	@curl -f http://localhost:8000/api/health/ || echo "$(RED)Backend no responde$(NC)"
	@curl -f http://localhost:3000/api/health || echo "$(RED)Frontend no responde$(NC)"

db-reset: ## Resetear base de datos (¡CUIDADO!)
	@echo "$(RED)¿Estás seguro de que quieres resetear la base de datos? [y/N]$(NC)"
	@read -p " " -n 1 -r; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		echo "$(YELLOW)Reseteando base de datos...$(NC)"; \
		docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) down -v; \
		docker-compose $(COMPOSE_OPTS) -p $(PROJECT_NAME) up -d db; \
		sleep 10; \
		$(MAKE) migrate; \
		$(MAKE) createsuperuser; \
	else \
		echo "$(GREEN)Operación cancelada$(NC)"; \
	fi

# Comando por defecto
.DEFAULT_GOAL := help 