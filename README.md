# Sistema de Reservas de Salas

Aplicação web para consulta de salas e gerenciamento de reservas.

## Tecnologias

- Next.js
- React
- JavaScript
- Prisma ORM
- MongoDB
- Docker e Docker Compose

## Pré-requisitos

- [Docker](https://www.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)

## Como executar

1. Clone o repositório:

    ```bash
    git clone https://github.com/Kaikybiten/NOME-DO-REPOSITORIO.git
    ```

2. Entre na pasta do projeto:

    ```bash
    cd NOME-DO-REPOSITORIO
    ```

3. Inicie a aplicação:

    ```bash
    docker compose up -d --build
    ```

O Docker irá iniciar o MongoDB, configurar o Replica Set, inserir os dados de demonstração e executar a aplicação.

4. Acesse no navegador:

    http://localhost:3000

## Dados de demonstração

O projeto disponibiliza dados iniciais para facilitar a utilização:

- Usuário: `usuario@teste.com`
- Empresa: `Empresa Demonstração`

## Encerrar a aplicação

```bash
docker compose down
```

Os dados do MongoDB são preservados no volume Docker, mesmo após encerrar os containers.

Para iniciar novamente:

```bash
docker compose up -d
```
