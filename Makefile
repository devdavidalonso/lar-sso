# ===================================
# LAR-SSO - Makefile Profissional
# ===================================

COMPOSE=docker compose
BACKEND_DIR=backend
FRONTEND_DIR=frontend

.PHONY: help up down logs backend frontend format clean restart status

help:
	@echo "======================================="
	@echo " make up           -> Sobe tudo (Keycloak + MySQL + Backend + Frontend)"
	@echo " make up-backend   -> Sobe backend + banco + keycloak"
	@echo " make up-db        -> Sobe apenas MySQL + Keycloak"
	@echo " make down         -> Derruba ambiente (PRESERVA volumes/dados)"
	@echo " make down-clean   -> Derruba e REMOVE volumes (ZERA banco)"
	@echo " make restart      -> Reinicia ambiente"
	@echo " make logs         -> Logs em tempo real"
	@echo " make logs-keycloak-> Logs apenas do Keycloak"
	@echo " make logs-db      -> Logs apenas do MySQL"
	@echo " make logs-backend -> Logs apenas do backend"
	@echo " make status       -> Status dos containers"
	@echo " make clean        -> Limpa docker (cuidado!)"
	@echo "======================================="
	@echo ""
	@echo "URLs quando estiver rodando:"
	@echo "  Keycloak Admin: http://localhost:8081/admin"
	@echo "  Backend API:    http://localhost:8080"
	@echo "  Frontend:       http://localhost:4200"
	@echo "======================================="

up:
	$(COMPOSE) up --build -d

up-backend:
	$(COMPOSE) up --build -d backend

up-db:
	$(COMPOSE) up -d mysql keycloak

down:
	@echo "Derrubando containers (preservando dados...)"
	$(COMPOSE) down

down-clean:
	@echo "AVISO: Isso vai APAGAR todos os dados do banco!"
	@read -p "Tem certeza? [y/N] " confirm && [ "$$confirm" = "y" ] && $(COMPOSE) down -v || echo "Cancelado."

restart: down up

logs:
	$(COMPOSE) logs -f

logs-keycloak:
	$(COMPOSE) logs -f keycloak

logs-db:
	$(COMPOSE) logs -f mysql

logs-backend:
	$(COMPOSE) logs -f backend

status:
	$(COMPOSE) ps

clean:
	docker system prune -f

# Comandos úteis para o Keycloak
keycloak-import:
	@echo "Reimportando realm (requer restart do keycloak)..."
	$(COMPOSE) restart keycloak

keycloak-shell:
	$(COMPOSE) exec keycloak /bin/bash

mysql-shell:
	$(COMPOSE) exec mysql mysql -u root -p${MYSQL_ROOT_PASSWORD}
