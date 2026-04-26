import http from "k6/http";
import { check, group, sleep } from "k6";

const BASE_URL = (__ENV.API_BASE_URL || "http://localhost:8080/api").replace(/\/$/, "");
const PASSWORD = "MinhaSenha@123";

http.setResponseCallback(http.expectedStatuses({ min: 200, max: 499 }));

export const options = {
  scenarios: {
    scrum_5_api_cases: {
      executor: "constant-vus",
      vus: Number(__ENV.K6_VUS || 3),
      duration: __ENV.K6_DURATION || "20s",
      gracefulStop: "5s",
    },
  },
  thresholds: {
    checks: ["rate==1"],
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"],
  },
  summaryTrendStats: ["avg", "min", "med", "p(90)", "p(95)", "max"],
};

export default function () {
  const email = uniqueEmail();

  group("SCRUM-15 - Impedir cadastro com campo obrigatorio ausente", () => {
    const response = postJson("/auth/register", {
      email: uniqueEmail("missing-name"),
      password: PASSWORD,
    });

    check(response, {
      "SCRUM-15 status 400": (r) => r.status === 400,
      "SCRUM-15 erro de validacao": (r) =>
        r.json("message") === "Dados de entrada invalidos" &&
        Array.isArray(r.json("errors")) &&
        r.json("errors").some((item) => item.field === "name"),
    });
  });

  let auth;
  group("SCRUM-16 - Cadastrar usuario com dados validos", () => {
    const response = registerUser(email);
    auth = response.json();

    check(response, {
      "SCRUM-16 status 201": (r) => r.status === 201,
      "SCRUM-16 token retornado": (r) => typeof r.json("accessToken") === "string",
      "SCRUM-16 usuario correto": (r) =>
        r.json("user.email") === email &&
        r.json("user.name") === "Maria Silva" &&
        r.json("tokenType") === "Bearer",
    });
  });

  group("SCRUM-17 - Impedir cadastro com e-mail ja existente", () => {
    const response = registerUser(email);

    check(response, {
      "SCRUM-17 status 409": (r) => r.status === 409,
      "SCRUM-17 mensagem duplicidade": (r) =>
        String(r.json("message") || "").includes("Ja existe usuario com o e-mail informado"),
    });
  });

  group("SCRUM-18 - Realizar login com credenciais validas", () => {
    const response = login(email, PASSWORD);

    check(response, {
      "SCRUM-18 status 200": (r) => r.status === 200,
      "SCRUM-18 token retornado": (r) => typeof r.json("accessToken") === "string",
      "SCRUM-18 usuario autenticado": (r) => r.json("user.email") === email,
    });
  });

  group("SCRUM-19 - Impedir login com credenciais invalidas", () => {
    const response = login(email, "SenhaIncorreta");

    check(response, {
      "SCRUM-19 status 401": (r) => r.status === 401,
      "SCRUM-19 mensagem credenciais": (r) => r.json("message") === "Credenciais invalidas",
    });
  });

  const token = auth.accessToken;
  const headers = authHeaders(token);

  group("SCRUM-20 - Consultar perfil do usuario autenticado", () => {
    const response = http.get(`${BASE_URL}/users/me`, { headers, tags: { jira: "SCRUM-20" } });

    check(response, {
      "SCRUM-20 status 200": (r) => r.status === 200,
      "SCRUM-20 perfil correto": (r) => r.json("email") === email && r.json("name") === "Maria Silva",
    });
  });

  group("SCRUM-21 - Impedir consulta de perfil sem token", () => {
    const response = http.get(`${BASE_URL}/users/me`, { tags: { jira: "SCRUM-21" } });

    check(response, {
      "SCRUM-21 status 401": (r) => r.status === 401,
      "SCRUM-21 mensagem token": (r) => r.json("message") === "Token ausente ou invalido",
    });
  });

  group("SCRUM-22 - Consultar treino do dia atual para usuario autenticado", () => {
    const response = http.get(`${BASE_URL}/workouts/today`, { headers, tags: { jira: "SCRUM-22" } });

    check(response, {
      "SCRUM-22 status 200": (r) => r.status === 200,
      "SCRUM-22 treino dia 1": (r) =>
        r.json("cycle.currentDay") === 1 &&
        r.json("workout.name") === "Treino de membros superiores",
    });
  });

  group("SCRUM-23 - Validar bloqueio da consulta de treino do dia sem autenticacao", () => {
    const response = http.get(`${BASE_URL}/workouts/today`, { tags: { jira: "SCRUM-23" } });

    check(response, {
      "SCRUM-23 status 401": (r) => r.status === 401,
      "SCRUM-23 mensagem token": (r) => r.json("message") === "Token ausente ou invalido",
    });
  });

  group("SCRUM-24 - Consultar estado atual do ciclo de treino", () => {
    const response = http.get(`${BASE_URL}/workouts/cycle`, { headers, tags: { jira: "SCRUM-24" } });

    check(response, {
      "SCRUM-24 status 200": (r) => r.status === 200,
      "SCRUM-24 ciclo dia 1": (r) =>
        r.json("currentDay") === 1 &&
        r.json("dayLabel") === "Dia 1" &&
        r.json("nextDay") === 2,
    });
  });

  group("SCRUM-25 - Validar reinicio automatico do ciclo apos o Dia 3", () => {
    http.post(`${BASE_URL}/workouts/today/complete`, null, { headers, tags: { jira: "SCRUM-25" } });
    http.post(`${BASE_URL}/workouts/today/complete`, null, { headers, tags: { jira: "SCRUM-25" } });
    const response = http.get(`${BASE_URL}/workouts/cycle`, { headers, tags: { jira: "SCRUM-25" } });

    check(response, {
      "SCRUM-25 status 200": (r) => r.status === 200,
      "SCRUM-25 dia 3 aponta para dia 1": (r) =>
        r.json("currentDay") === 3 &&
        r.json("trainingType") === "cardio" &&
        r.json("nextDay") === 1,
    });
  });

  group("SCRUM-26 - Consultar treino fixo por dia valido do ciclo", () => {
    const response = getWorkoutDay(1, headers, "SCRUM-26");

    check(response, {
      "SCRUM-26 status 200": (r) => r.status === 200,
      "SCRUM-26 treino superiores": (r) =>
        r.json("dayNumber") === 1 &&
        r.json("trainingType") === "membros_superiores" &&
        r.json("exercises.0.name") === "supino reto",
    });
  });

  group("SCRUM-27 - Consultar treino fixo de membros inferiores no Dia 2", () => {
    const response = getWorkoutDay(2, headers, "SCRUM-27");

    check(response, {
      "SCRUM-27 status 200": (r) => r.status === 200,
      "SCRUM-27 treino inferiores": (r) =>
        r.json("dayNumber") === 2 &&
        r.json("trainingType") === "membros_inferiores" &&
        r.json("exercises.0.name") === "agachamento",
    });
  });

  group("SCRUM-28 - Consultar treino fixo de cardio no Dia 3", () => {
    const response = getWorkoutDay(3, headers, "SCRUM-28");

    check(response, {
      "SCRUM-28 status 200": (r) => r.status === 200,
      "SCRUM-28 treino cardio": (r) =>
        r.json("dayNumber") === 3 &&
        r.json("trainingType") === "cardio" &&
        r.json("exercises.0.duration") === "20 minutos",
    });
  });

  group("SCRUM-29 - Impedir consulta de treino com dia do ciclo invalido", () => {
    const response = getWorkoutDay(4, headers, "SCRUM-29");

    check(response, {
      "SCRUM-29 status 400": (r) => r.status === 400,
      "SCRUM-29 mensagem dia invalido": (r) =>
        String(r.json("message") || "").includes("Dia do ciclo invalido"),
    });
  });

  group("SCRUM-30 - Impedir consulta de treino por dia sem autenticacao", () => {
    const response = http.get(`${BASE_URL}/workouts/days/1`, { tags: { jira: "SCRUM-30" } });

    check(response, {
      "SCRUM-30 status 401": (r) => r.status === 401,
      "SCRUM-30 mensagem token": (r) => r.json("message") === "Token ausente ou invalido",
    });
  });

  sleep(1);
}

function registerUser(email) {
  return postJson(
    "/auth/register",
    {
      name: "Maria Silva",
      email,
      password: PASSWORD,
    },
    "SCRUM-16",
  );
}

function login(email, password) {
  return postJson(
    "/auth/login",
    {
      email,
      password,
    },
    "SCRUM-18",
  );
}

function postJson(path, body, jira = "setup") {
  return http.post(`${BASE_URL}${path}`, JSON.stringify(body), {
    headers: {
      "Content-Type": "application/json",
    },
    tags: { jira },
  });
}

function getWorkoutDay(dayNumber, headers, jira) {
  return http.get(`${BASE_URL}/workouts/days/${dayNumber}`, {
    headers,
    tags: { jira },
  });
}

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

function uniqueEmail(prefix = "k6") {
  return `${prefix}-${Date.now()}-${__VU}-${__ITER}-${Math.random().toString(16).slice(2)}@example.com`;
}
