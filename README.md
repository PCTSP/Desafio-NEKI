# Sistema de Administracao de Eventos

Projeto full stack com `React` no frontend e `Spring Boot` no backend para autenticacao de administradores e gerenciamento de eventos com upload de imagem.

## Estrutura

- `backend`: API REST com JWT, JPA, PostgreSQL e Swagger.
- `frontend`: aplicacao React para login, cadastro e CRUD de eventos.

## Backend

1. Configure as variaveis do `.env.example` no seu ambiente.
2. Crie um banco `event_admin` no PostgreSQL.
3. Execute:

```bash
cd backend
mvn spring-boot:run
```

Swagger:

- `http://localhost:8080/swagger-ui/`

## Frontend

1. Instale as dependencias:

```bash
cd frontend
npm install
```

2. Execute:

```bash
npm run dev
```

## Recursos implementados

- Cadastro de administrador com senha criptografada
- Login com JWT
- Persistencia opcional de email e senha no navegador
- Listagem dos eventos do administrador autenticado
- Cadastro de evento com upload de imagem
- Edicao de data e localizacao
- Exclusao de evento
