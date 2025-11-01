# Makefile for cross-platform setup and execution
PORT ?= 2525

# Detect operating system
ifeq ($(OS),Windows_NT)
    DETECTED_OS := Windows
    SETUP_SCRIPT := powershell.exe -ExecutionPolicy Bypass -File scripts/setup.ps1
    KILL_CMD := taskkill /F /IM node.exe
else
    DETECTED_OS := $(shell uname -s)
    SETUP_SCRIPT := bash scripts/setup.sh
    KILL_CMD := pkill -f
endif

.PHONY: install start stop clean docker-up docker-down build help

install: ## Install dependencies for the detected OS
	@echo "Installing dependencies for $(DETECTED_OS)..."
	@$(SETUP_SCRIPT)
	@echo "Installation complete."

start: ## Start dynamic-config and mountebank (background)
	@echo "Starting dynamic-config and mountebank..."
ifeq ($(OS),Windows_NT)
	@start /B node dynamic-config.js
	@timeout /t 2 /nobreak >nul
	@start /B mb --configfile ./config.json --allowInjection --port $(PORT)
else
	@node dynamic-config.js &
	@sleep 2
	@mb --configfile ./config.json --allowInjection --port $(PORT) &
endif
	@echo "Started (port $(PORT)). Use 'make stop' to stop."


stop: ## Stop dynamic-config and mountebank processes
	@echo "Stopping processes (dynamic-config.js and mb)..."
ifeq ($(OS),Windows_NT)
	@taskkill /F /IM node.exe /FI "WINDOWTITLE eq dynamic-config.js" 2>nul || echo "dynamic-config.js not running"
	@taskkill /F /IM node.exe /FI "WINDOWTITLE eq mb" 2>nul || echo "mb not running"
else
	@pkill -f dynamic-config.js || true
	@pkill -f "mb --configfile" || true
endif
	@echo "Stop issued."


clean: ## Kill processes listening on $(PORT)
	@echo "Cleaning processes listening on port $(PORT)..."
ifeq ($(OS),Windows_NT)
	@for /f "tokens=5" %a in ('netstat -ano ^| findstr :$(PORT)') do @taskkill /F /PID %a 2>nul || echo "No process found"
else
	@pids=$$(lsof -t -i :$(PORT) 2>/dev/null) || true; \
	if [ -n "$$pids" ]; then kill -9 $$pids && echo "Killed: $$pids"; else echo "No processes on port $(PORT)"; fi
endif

docker-up: ## Build and start Docker services (detached)
	docker-compose up -d --build

docker-down: ## Stop and remove Docker services
	docker-compose down

build: ## Build Docker images
	docker-compose build

## Help target: lists targets with descriptions (targets annotated with '##')
help: ## Show this help
	@echo "Available targets:"
	@awk -F':.*## ' '/^[a-zA-Z0-9][a-zA-Z0-9._-]*:.*##/ { printf "  %-20s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
