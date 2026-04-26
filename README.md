# B-Gym

Projeto de estudo da Mentoria 2.0 do Julio de Lima. Implementa uma API REST, uma aplicação web e suítes de testes automatizados (API, web E2E e performance) para fins educativos e de experimentação.

## Objetivo

- Implementar uma API REST simples em Node.js/Express.
- Construir uma Aplicação WEB em React que consome a API.
- Automatizar testes de API (Mocha/Chai/Supertest), testes E2E (Cypress) e testes de performance (k6).

## Arquitetura resumida

- Frontend: SPA em React bundlado com Vite.
- Backend: API REST em Node.js com Express (módulos ES).
- Comunicação: requisições HTTP REST entre frontend e API (base `/api`).
- Autenticação: token emitido pelo servidor (HMAC) e sessões mantidas em memória (MVP/protótipo).
- Persistência: dados em memória (array/map) — projeto orientado a protótipo/MVP.

## Tecnologias principais

- Node.js (ES modules)
- Express
- React
- Vite
- Mocha, Chai, Supertest (testes de API)
- Cypress (testes E2E web)
- k6 (testes de performance)
- Mochawesome (relatórios de testes)

## Estrutura principal do repositório

- `server/api-server.js` — implementação da API REST.
- `src/` — código da aplicação React (`App.jsx`, `main.jsx`, `lib/api.js`, `lib/session.js`).
- `test/api/` — testes de API (Mocha + Supertest).
- `test/web/cypress/e2e/` — specs E2E do Cypress.
- `test/performance/` — scripts k6 para testes de performance.
- `cypress.config.js` — configuração do Cypress.
- `package.json` — scripts e dependências.
- `mochawesome-report/` — relatórios gerados pelo Mochawesome (quando executado).
- `k6-report/` — relatórios/artefatos de performance (quando gerado).

## Requisitos

- Node.js (recomenda-se v16+)
- npm ou yarn
- k6 (para executar os scripts de performance localmente, opcional)

## Instalação

1. Clone o repositório:

```bash
git clone <repo-url>
cd b-gym
```

2. Instale dependências:

```bash
npm install
```

## Execução (desenvolvimento)

Abra dois terminais:

1) Iniciar a API:

```bash
npm run api
# ou, para alterar porta/segredo:
PORT=8080 B_GYM_TOKEN_SECRET=meu-segredo npm run api
```

2) Iniciar o frontend (Vite):

```bash
npm run dev
# Para apontar o frontend para outra API (por exemplo em produção):
VITE_API_BASE_URL=http://api.example.com/api npm run dev
```

Depois acesse: `http://localhost:5173` (frontend padrão) e a API em `http://localhost:8080/api`.

## Build / Preview

```bash
npm run build
npm run preview
```

## Testes automatizados

### Testes de API (Mocha + Chai + Supertest)

- Local: os testes estão em `test/api/scrum-5-api.spec.js` e o script npm é `test:api`.
- O runner de testes inicia a API de teste automaticamente (usa `server/api-server.js`).

Execução:

```bash
npm run test:api
```

Relatórios: o `package.json` já configura o Mochawesome como repórter; os artefatos ficam em `mochawesome-report/`.

### Testes E2E (Cypress)

- Specs em `test/web/cypress/e2e/scrum-5-web.cy.js`.
- O Cypress usa `http://localhost:5173` como `baseUrl` e `http://localhost:8080/api` como `env.apiUrl`.

Recomendação de execução (em terminais separados):

```bash
# Inicie a API
npm run api
# Inicie o frontend
npm run dev
# Em outro terminal execute os testes E2E
npm run test:web
```

Relatórios do Cypress podem ser gerados via Mochawesome conforme a configuração do `package.json`.

### Testes de performance (k6)

- Scripts em `test/performance/` (ex.: `test/performance/api/scrum-5-api-performance.k6.js`).
- Há um script npm `test:perf:api` que executa um PowerShell helper para rodar o k6 em ambientes Windows.

Execução manual com k6 instalado:

```bash
k6 run test/performance/api/scrum-5-api-performance.k6.js
```

Os relatórios HTML/artefatos podem ser gerados na pasta `k6-report/` dependendo de como você configurar a saída do k6.

## Variáveis de ambiente úteis

- `PORT` — porta da API (padrão 8080)
- `B_GYM_TOKEN_SECRET` — segredo usado para emitir tokens HMAC
- `VITE_API_BASE_URL` — URL base da API consumida pelo frontend
- `B_GYM_API_TEST_PORT` — porta usada pelos testes de API automatizados (quando setada)

## Observações finais

- O projeto é um MVP/protótipo — a persistência está em memória e não é adequado para produção.
- Serve como material didático para aprender integração frontend/backend, testes automatizados gerados usando o Codex.

