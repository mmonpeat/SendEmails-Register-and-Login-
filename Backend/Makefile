################################################################################
#                               COLORS                                         #
################################################################################

END = \033[m
RED = \033[31m
GREEN = \033[32m
YELLOW = \033[33m
BLUE = \033[34m
LIGTH = \033[1m
DARK = \033[2m 
ITALIC = \033[3m

################################################################################
#                               LABELS                                         #
################################################################################

SUCCESS = $(LIGTH)$(GREEN)[SUCCESS]$(END)
WARNING = $(LIGTH)$(YELLOW)[WARNING]$(END)
INFO = $(LIGTH)$(BLUE)[INFO]$(END)
ERROR = $(LIGTH)$(RED)[ERROR]$(END)

################################################################################
#                               VARIABLES                                      #
################################################################################

NAME := backend
IMAGE := $(NAME)-img
SERV := $(NAME)-serv
PATH_CONF = $(PWD)/conf
PORT := 3000

HAS_CONFIG := $(shell test -d ./conf && echo 1 || echo 0)
HAS_DOCKERFILE := $(shell test -f ./conf/Dockerfile && echo 1 || echo 0)
HAS_DATA := $(shell test -d ./data && echo 1 || echo 0)

################################################################################
#                               RULES                                          #
################################################################################

all: run

build:
ifeq ($(HAS_CONFIG),0)
	printf "$(ERROR) No such file or directory: ./conf\n"
	exit 1
endif
ifeq ($(HAS_DOCKERFILE),0)
	printf "$(ERROR) No such file or directory: ./conf/Dockerfile\n"
	exit 1
endif
	@if docker images | grep -q -w $(IMAGE); then \
		printf "$(WARNING) Image already exists: $(IMAGE)\n"; \
	else \
		printf "$(INFO) Building image: $(IMAGE)\n"; \
		docker build -f $(PATH_CONF)/Dockerfile -t $(IMAGE) .; \
		printf "$(SUCCESS) Image created: $(IMAGE)\n"; \
	fi
ifeq ($(HAS_DATA),0)
	@mkdir -p data
	@printf "$(SUCCESS) Data directory created\n"
endif


run: build
	@if docker container inspect $(SERV) >/dev/null 2>&1; then \
		printf "$(WARNING) Container already exists: $(SERV)\n"; \
	else \
		printf "$(INFO) Running container: $(SERV)\n"; \
		docker run -d --name $(SERV) -p $(PORT):$(PORT) $(IMAGE) ; \
		printf "$(SUCCESS) Container started: $(SERV)\n"; \
	fi

start:
	@if docker container inspect $(SERV) >/dev/null 2>&1; then \
		printf "$(INFO) Starting container: $(SERV)\n"; \
		docker start $(SERV); \
		printf "$(SUCCESS) Container started: $(SERV)\n"; \
	else \
		printf "$(ERROR) Container not found: $(SERV)\n"; \
	fi

stop:
	@if docker ps | grep -q -w $(SERV); then \
		printf "$(INFO) Stopping container: $(SERV)\n"; \
		docker stop $(SERV); \
		printf "$(SUCCESS) Container stopped: $(SERV)\n"; \
	else \
		printf "$(ERROR) Container is not running: $(SERV)\n"; \
	fi

clean: stop
	@if docker container inspect $(SERV) >/dev/null 2>&1; then \
		printf "$(INFO) Removing container: $(SERV)\n"; \
		docker rm -f $(SERV); \
		printf "$(SUCCESS) Container removed: $(SERV)\n"; \
	else \
		printf "$(WARNING) Container does not exist: $(SERV)\n"; \
	fi
	@if [ -d "./data" ]; then \
		printf "$(INFO) Removing data directory\n"; \
		rm -rf ./data; \
		printf "$(SUCCESS) Data directory removed\n"; \
	else \
		printf "$(WARNING) Data directory does not exist\n"; \
	fi
rmi: clean
	@if docker images | grep -q -w $(IMAGE); then \
		printf "$(INFO) Removing image: $(IMAGE)\n"; \
		docker rmi $(IMAGE); \
		printf "$(SUCCESS) Image removed: $(IMAGE)\n"; \
	else \
		printf "$(WARNING) Image does not exist: $(IMAGE)\n"; \
	fi

re: rmi all

shell:
	@if [ -n "$$(docker ps -q -f name=$(SERV))" ]; then \
		printf "$(INFO) Entering container shell: $(SERV)\n"; \
		docker exec -it $(SERV) sh; \
	elif [ -n "$$(docker ps -a -q -f name=$(SERV))" ]; then \
		printf "$(ERROR) Container exists but is stopped: $(SERV). Please start it first.\n"; \
	else \
		printf "$(ERROR) Container not found: $(SERV)\n"; \
	fi

logs:
	@if docker container inspect $(SERV) >/dev/null 2>&1; then \
		printf "$(INFO) Showing logs for container: $(SERV)\n"; \
		docker logs -f $(SERV); \
	else \
		printf "$(ERROR) Container not found: $(SERV)\n"; \
	fi

help:
	printf "Available rules:\n"
	printf "  all      - Build and run the container\n"
	printf "  build    - Build the Docker image\n"
	printf "  run      - Run the container (creates it if missing)\n"
	printf "  start    - Start an existing stopped container\n"
	printf "  stop     - Stop the running container\n"
	printf "  clean    - Remove the container\n"
	printf "  rmi      - Remove the Docker image\n"
	printf "  re       - Clean everything and rebuild from scratch\n"
	printf "  shell    - Open a shell inside the container\n"
	printf "  logs     - Show logs of the container\n"
	printf "  help     - Show this help menu\n"

################################################################################
#                               PHONY                                          #
################################################################################

.SILENT:
.PHONY: all build run start stop clean rmi re help