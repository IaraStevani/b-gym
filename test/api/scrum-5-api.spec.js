import { expect } from "chai";
import { spawn } from "node:child_process";
import http from "node:http";
import request from "supertest";

const TEST_PORT = Number(process.env.B_GYM_API_TEST_PORT || 18080);
const API_BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;
const api = request(API_BASE_URL);

let apiProcess;

describe("SCRUM-5 - Casos de Testes de API", function () {
  before(async function () {
    apiProcess = spawn(process.execPath, ["server/api-server.js"], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        PORT: String(TEST_PORT),
        B_GYM_TOKEN_SECRET: "b-gym-api-test-secret",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });

    let startupError = "";
    apiProcess.stderr.on("data", (chunk) => {
      startupError += chunk.toString();
    });

    await waitForApi();

    if (apiProcess.exitCode !== null) {
      throw new Error(`API de teste encerrou durante o startup: ${startupError}`);
    }
  });

  after(function () {
    if (apiProcess && apiProcess.exitCode === null) {
      apiProcess.kill();
    }
  });

  it("SCRUM-15 - Impedir cadastro com campo obrigatório ausente", async function () {
    const response = await api.post("/auth/register").send({
      email: uniqueEmail(),
      password: "MinhaSenha@123",
    });

    expect(response.status).to.equal(400);
    expect(response.body.message).to.equal("Dados de entrada invalidos");
    expect(response.body.errors).to.deep.include({
      field: "name",
      message: "nome deve ter ao menos 3 caracteres",
    });
  });

  it("SCRUM-16 - Cadastrar usuário com dados válidos", async function () {
    const email = uniqueEmail();
    const response = await registerUser({ email });

    expect(response.status).to.equal(201);
    expect(response.body).to.include({
      tokenType: "Bearer",
      expiresIn: 3600,
    });
    expect(response.body.accessToken).to.be.a("string").and.not.empty;
    expect(response.body.user).to.include({
      name: "Maria Silva",
      email,
      currentDayNumber: 1,
      completedWorkoutsCount: 0,
    });
    expect(response.body.user.id).to.be.a("string").and.not.empty;
    expect(response.body.user.cycleStartDate).to.match(/^\d{4}-\d{2}-\d{2}$/);
    expect(response.body.user.createdAt).to.be.a("string").and.not.empty;
  });

  it("SCRUM-17 - Impedir cadastro com e-mail já existente", async function () {
    const email = uniqueEmail();
    await registerUser({ email });

    const response = await api.post("/auth/register").send({
      name: "Maria Silva",
      email,
      password: "MinhaSenha@123",
    });

    expect(response.status).to.equal(409);
    expect(response.body.message).to.match(/Ja existe usuario com o e-mail informado\.?/);
  });

  it("SCRUM-18 - Realizar login com credenciais válidas", async function () {
    const email = uniqueEmail();
    const password = "MinhaSenha@123";
    await registerUser({ email, password });

    const response = await api.post("/auth/login").send({ email, password });

    expect(response.status).to.equal(200);
    expect(response.body.tokenType).to.equal("Bearer");
    expect(response.body.accessToken).to.be.a("string").and.not.empty;
    expect(response.body.user.email).to.equal(email);
  });

  it("SCRUM-19 - Impedir login com credenciais inválidas", async function () {
    const email = uniqueEmail();
    await registerUser({ email, password: "MinhaSenha@123" });

    const response = await api.post("/auth/login").send({
      email,
      password: "SenhaIncorreta",
    });

    expect(response.status).to.equal(401);
    expect(response.body).to.deep.equal({ message: "Credenciais invalidas" });
  });

  it("SCRUM-20 - Consultar perfil do usuário autenticado", async function () {
    const email = uniqueEmail();
    const auth = await createAuthenticatedUser({ email });

    const response = await api.get("/users/me").set("Authorization", `Bearer ${auth.accessToken}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      id: auth.user.id,
      name: "Maria Silva",
      email,
      currentDayNumber: 1,
      completedWorkoutsCount: 0,
    });
    expect(response.body).to.not.have.property("passwordHash");
  });

  it("SCRUM-21 - Impedir consulta de perfil sem token", async function () {
    const response = await api.get("/users/me");

    expect(response.status).to.equal(401);
    expect(response.body).to.deep.equal({ message: "Token ausente ou invalido" });
  });

  it("SCRUM-22 - Consultar treino do dia atual para usuário autenticado", async function () {
    const auth = await createAuthenticatedUser();

    const response = await api.get("/workouts/today").set("Authorization", `Bearer ${auth.accessToken}`);

    expect(response.status).to.equal(200);
    expect(response.body.cycle).to.include({
      currentDay: 1,
      dayLabel: "Dia 1",
      trainingType: "membros_superiores",
      nextDay: 2,
    });
    expect(response.body.workout).to.include({
      id: "day-1",
      dayNumber: 1,
      dayLabel: "Dia 1",
      name: "Treino de membros superiores",
      trainingType: "membros_superiores",
    });
    expect(response.body.workout.exercises).to.deep.include({
      name: "supino reto",
      order: 1,
    });
  });

  it("SCRUM-23 - Validar bloqueio da consulta de treino do dia sem autenticação", async function () {
    const response = await api.get("/workouts/today");

    expect(response.status).to.equal(401);
    expect(response.body).to.deep.equal({ message: "Token ausente ou invalido" });
  });

  it("SCRUM-24 - Consultar estado atual do ciclo de treino", async function () {
    const auth = await createAuthenticatedUser();

    const response = await api.get("/workouts/cycle").set("Authorization", `Bearer ${auth.accessToken}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      currentDay: 1,
      dayLabel: "Dia 1",
      trainingType: "membros_superiores",
      nextDay: 2,
    });
    expect(response.body.cycleStartDate).to.match(/^\d{4}-\d{2}-\d{2}$/);
    expect(response.body.referenceDate).to.match(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("SCRUM-25 - Validar reinício automático do ciclo após o Dia 3", async function () {
    const auth = await createAuthenticatedUser();
    const bearer = `Bearer ${auth.accessToken}`;

    await api.post("/workouts/today/complete").set("Authorization", bearer).expect(200);
    await api.post("/workouts/today/complete").set("Authorization", bearer).expect(200);

    const response = await api.get("/workouts/cycle").set("Authorization", bearer);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      currentDay: 3,
      dayLabel: "Dia 3",
      trainingType: "cardio",
      nextDay: 1,
      completedWorkoutsCount: 2,
    });
  });

  it("SCRUM-26 - Consultar treino fixo por dia válido do ciclo", async function () {
    const auth = await createAuthenticatedUser();

    const response = await api.get("/workouts/days/1").set("Authorization", `Bearer ${auth.accessToken}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      id: "day-1",
      dayNumber: 1,
      dayLabel: "Dia 1",
      name: "Treino de membros superiores",
      trainingType: "membros_superiores",
    });
    expect(response.body.exercises).to.deep.include({
      name: "supino reto",
      order: 1,
    });
  });

  it("SCRUM-27 - Consultar treino fixo de membros inferiores no Dia 2", async function () {
    const auth = await createAuthenticatedUser();

    const response = await api.get("/workouts/days/2").set("Authorization", `Bearer ${auth.accessToken}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      id: "day-2",
      dayNumber: 2,
      dayLabel: "Dia 2",
      name: "Treino de membros inferiores",
      trainingType: "membros_inferiores",
    });
    expect(response.body.exercises).to.deep.include({
      name: "agachamento",
      order: 1,
    });
  });

  it("SCRUM-28 - Consultar treino fixo de cardio no Dia 3", async function () {
    const auth = await createAuthenticatedUser();

    const response = await api.get("/workouts/days/3").set("Authorization", `Bearer ${auth.accessToken}`);

    expect(response.status).to.equal(200);
    expect(response.body).to.include({
      id: "day-3",
      dayNumber: 3,
      dayLabel: "Dia 3",
      name: "Treino de cardio",
      trainingType: "cardio",
    });
    expect(response.body.exercises).to.deep.include({
      name: "esteira",
      order: 1,
      duration: "20 minutos",
    });
  });

  it("SCRUM-29 - Impedir consulta de treino com dia do ciclo inválido", async function () {
    const auth = await createAuthenticatedUser();

    const response = await api.get("/workouts/days/4").set("Authorization", `Bearer ${auth.accessToken}`);

    expect(response.status).to.equal(400);
    expect(response.body.message).to.match(/Dia do ciclo invalido\.?/);
  });

  it("SCRUM-30 - Impedir consulta de treino por dia sem autenticação", async function () {
    const response = await api.get("/workouts/days/1");

    expect(response.status).to.equal(401);
    expect(response.body).to.deep.equal({ message: "Token ausente ou invalido" });
  });
});

async function createAuthenticatedUser(overrides = {}) {
  const response = await registerUser(overrides);
  expect(response.status).to.equal(201);
  return response.body;
}

function registerUser(overrides = {}) {
  return api.post("/auth/register").send({
    name: "Maria Silva",
    email: uniqueEmail(),
    password: "MinhaSenha@123",
    ...overrides,
  });
}

function uniqueEmail() {
  const random = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `maria.${random}@example.com`;
}

function waitForApi() {
  const deadline = Date.now() + 10000;

  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get(`${API_BASE_URL}/workouts/today`, (response) => {
        response.resume();
        if (response.statusCode === 401) {
          resolve();
          return;
        }

        retry();
      });

      request.on("error", retry);
      request.setTimeout(500, () => {
        request.destroy();
        retry();
      });
    };

    const retry = () => {
      if (Date.now() > deadline) {
        reject(new Error(`API de teste nao respondeu em ${API_BASE_URL}`));
        return;
      }

      setTimeout(check, 100);
    };

    check();
  });
}
