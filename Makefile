.PHONY: help build up down logs shell migrate makemigrations createsuperuser test coverage clean load-sample-data

help: ## Mostrar esta ayuda
	@echo "Comandos disponibles:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

build: ## Construir las imágenes Docker
	sudo docker compose build

up: ## Levantar los servicios
	sudo docker compose up -d

down: ## Detener los servicios
	sudo docker compose down

logs: ## Ver logs de los servicios
	sudo docker compose logs -f

shell: ## Abrir shell en el contenedor web
	sudo docker compose exec web bash

migrate: ## Ejecutar migraciones
	sudo docker compose exec web python manage.py migrate

makemigrations: ## Crear migraciones
	sudo docker compose exec web python manage.py makemigrations

createsuperuser: ## Crear superusuario
	sudo docker compose exec web python manage.py createsuperuser

test: ## Ejecutar tests
	sudo docker compose exec web python manage.py test

coverage: ## Ejecutar tests con coverage
	sudo docker compose exec web coverage run --source='.' manage.py test
	sudo docker compose exec web coverage report
	sudo docker compose exec web coverage html

clean: ## Limpiar archivos temporales
	find . -type f -name "*.pyc" -delete
	find . -type d -name "__pycache__" -delete
	find . -type d -name "*.egg-info" -exec rm -rf {} +
	find . -type d -name ".pytest_cache" -exec rm -rf {} +

load-sample-data: ## Cargar datos de ejemplo
	sudo docker compose exec web python manage.py loadsampledata

setup: ## Configurar el proyecto por primera vez
	cp env.example .env
	sudo docker compose build
	sudo docker compose up -d
	sudo docker compose exec web python manage.py migrate
	sudo docker compose exec web python manage.py createsuperuser
	sudo docker compose exec web python manage.py loadsampledata

restart: ## Reiniciar servicios
	sudo docker compose restart

status: ## Ver estado de los servicios
	sudo docker compose ps

# Comandos del Frontend
frontend-shell: ## Abrir shell en el contenedor frontend
	sudo docker compose exec frontend sh

frontend-install: ## Instalar dependencias del frontend
	sudo docker compose exec frontend npm install

frontend-build: ## Construir el frontend para producción
	sudo docker compose exec frontend npm run build

frontend-lint: ## Ejecutar linting del frontend
	sudo docker compose exec frontend npm run lint

setup-full: ## Configurar el proyecto completo (backend + frontend)
	cp env.example .env
	sudo docker compose build
	sudo docker compose up -d
	sudo docker compose exec web python manage.py migrate
	sudo docker compose exec web python manage.py createsuperuser
	sudo docker compose exec web python manage.py loadsampledata
	@echo "✅ Backend configurado"
	@echo "⏳ Esperando que el frontend se inicie..."
	@sleep 10
	@echo "✅ Frontend configurado"
	@echo "🌐 URLs disponibles:"
	@echo "   Backend Admin: http://localhost:8000/admin/"
	@echo "   Frontend: http://localhost:3000/" 