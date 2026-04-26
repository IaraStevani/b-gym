import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import express from "express";

const PORT = Number(process.env.PORT || 8080);
const API_PREFIX = "/api";
const TOKEN_TTL_SECONDS = 3600;
const TOKEN_SECRET = process.env.B_GYM_TOKEN_SECRET || "b-gym-local-dev-secret";

const users = [];
const sessions = new Map();

const workoutPlans = {
  1: {
    id: "day-1",
    dayNumber: 1,
    dayLabel: "Dia 1",
    name: "Treino de membros superiores",
    trainingType: "membros_superiores",
    exercises: [
      { name: "supino reto", order: 1 },
      { name: "puxada frontal", order: 2 },
      { name: "desenvolvimento de ombros", order: 3 },
      { name: "rosca biceps", order: 4 },
      { name: "triceps pulley", order: 5 },
      { name: "abdominal", order: 6 },
    ],
  },
  2: {
    id: "day-2",
    dayNumber: 2,
    dayLabel: "Dia 2",
    name: "Treino de membros inferiores",
    trainingType: "membros_inferiores",
    exercises: [
      { name: "agachamento", order: 1 },
      { name: "leg press", order: 2 },
      { name: "cadeira extensora", order: 3 },
      { name: "cadeira flexora", order: 4 },
      { name: "elevacao pelvica", order: 5 },
      { name: "panturrilha em pe", order: 6 },
    ],
  },
  3: {
    id: "day-3",
    dayNumber: 3,
    dayLabel: "Dia 3",
    name: "Treino de cardio",
    trainingType: "cardio",
    exercises: [
      { name: "esteira", order: 1, duration: "20 minutos" },
      { name: "bicicleta ergometrica", order: 2, duration: "15 minutos" },
      { name: "corda", order: 3, duration: "10 minutos" },
      { name: "burpee", order: 4, duration: "3 series" },
    ],
  },
};

const app = express();

app.use((request, response, next) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (request.method === "OPTIONS") {
    response.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json({ limit: "1mb" }));

app.post(`${API_PREFIX}/auth/register`, (request, response) => {
  const validationErrors = validateRegisterPayload(request.body);
  if (validationErrors.length > 0) {
    response.status(400).json({
      message: "Dados de entrada invalidos",
      errors: validationErrors,
    });
    return;
  }

  const normalizedEmail = request.body.email.trim().toLowerCase();
  const existingUser = users.find((user) => user.email.toLowerCase() === normalizedEmail);

  if (existingUser) {
    response.status(409).json({ message: "Ja existe usuario com o e-mail informado." });
    return;
  }

  const now = new Date();
  const user = {
    id: randomUUID(),
    name: request.body.name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(request.body.password),
    cycleStartDate: formatDate(now),
    currentDayNumber: 1,
    completedWorkouts: [],
    lastWorkoutCompletedAt: null,
    createdAt: now.toISOString(),
  };

  users.push(user);
  response.status(201).json(createAuthResponse(user));
});

app.post(`${API_PREFIX}/auth/login`, (request, response) => {
  const validationErrors = validateLoginPayload(request.body);
  if (validationErrors.length > 0) {
    response.status(400).json({
      message: "Dados de entrada invalidos",
      errors: validationErrors,
    });
    return;
  }

  const normalizedEmail = request.body.email.trim().toLowerCase();
  const user = users.find((entry) => entry.email.toLowerCase() === normalizedEmail);

  if (!user || !verifyPassword(request.body.password, user.passwordHash)) {
    response.status(401).json({ message: "Credenciais invalidas" });
    return;
  }

  response.status(200).json(createAuthResponse(user));
});

app.get(`${API_PREFIX}/users/me`, authenticate, (request, response) => {
  response.status(200).json(sanitizeUser(request.user));
});

app.get(`${API_PREFIX}/workouts/today`, authenticate, (request, response) => {
  const cycle = getCycleStatus(request.user);
  response.status(200).json({
    cycle,
    workout: workoutPlans[cycle.currentDay],
  });
});

app.get(`${API_PREFIX}/workouts/cycle`, authenticate, (request, response) => {
  response.status(200).json(getCycleStatus(request.user));
});

app.post(`${API_PREFIX}/workouts/today/complete`, authenticate, (request, response) => {
  const cycle = getCycleStatus(request.user);
  const workout = workoutPlans[cycle.currentDay];
  const completedAt = new Date();
  const completion = {
    id: randomUUID(),
    workoutId: workout.id,
    dayNumber: cycle.currentDay,
    dayLabel: cycle.dayLabel,
    name: workout.name,
    trainingType: workout.trainingType,
    completedAt: completedAt.toISOString(),
  };

  request.user.completedWorkouts = Array.isArray(request.user.completedWorkouts)
    ? request.user.completedWorkouts
    : [];
  request.user.completedWorkouts.push(completion);
  request.user.lastWorkoutCompletedAt = completion.completedAt;
  request.user.currentDayNumber = cycle.nextDay;

  const nextCycle = getCycleStatus(request.user);
  response.status(200).json({
    message: "Treino concluido com sucesso.",
    completedWorkout: completion,
    cycle: nextCycle,
    workout: workoutPlans[nextCycle.currentDay],
    user: sanitizeUser(request.user),
  });
});

app.get(`${API_PREFIX}/workouts/days/:dayNumber`, authenticate, (request, response) => {
  const dayNumber = Number(request.params.dayNumber);

  if (!workoutPlans[dayNumber]) {
    response.status(400).json({ message: "Dia do ciclo invalido." });
    return;
  }

  response.status(200).json(workoutPlans[dayNumber]);
});

app.use(`${API_PREFIX}`, (request, response) => {
  response.status(404).json({ message: "Rota nao encontrada." });
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    response.status(400).json({ message: "JSON invalido." });
    return;
  }

  console.error(error);
  response.status(500).json({ message: "Erro interno do servidor." });
});

app.listen(PORT, () => {
  console.log(`B-Gym API listening on http://localhost:${PORT}${API_PREFIX}`);
});

function authenticate(request, response, next) {
  const authorization = request.headers.authorization || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    response.status(401).json({ message: "Token ausente ou invalido" });
    return;
  }

  const session = sessions.get(match[1]);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(match[1]);
    response.status(401).json({ message: "Token ausente ou invalido" });
    return;
  }

  const user = users.find((entry) => entry.id === session.userId);
  if (!user) {
    sessions.delete(match[1]);
    response.status(401).json({ message: "Token ausente ou invalido" });
    return;
  }

  request.user = user;
  next();
}

function createAuthResponse(user) {
  const token = issueToken(user.id);
  return {
    user: sanitizeUser(user),
    accessToken: token,
    tokenType: "Bearer",
    expiresIn: TOKEN_TTL_SECONDS,
  };
}

function issueToken(userId) {
  const tokenSeed = `${userId}:${Date.now()}:${randomUUID()}`;
  const token = createHmac("sha256", TOKEN_SECRET).update(tokenSeed).digest("hex");
  sessions.set(token, {
    userId,
    expiresAt: Date.now() + TOKEN_TTL_SECONDS * 1000,
  });
  return token;
}

function getCycleStatus(user) {
  const currentDate = new Date();
  const currentDay = getCurrentCycleDay(user, currentDate);
  const nextDay = (currentDay % 3) + 1;
  const workout = workoutPlans[currentDay];

  return {
    currentDay,
    dayLabel: `Dia ${currentDay}`,
    trainingType: workout.trainingType,
    cycleStartDate: user.cycleStartDate,
    referenceDate: formatDate(currentDate),
    nextDay,
    lastWorkoutCompletedAt: user.lastWorkoutCompletedAt || null,
    completedWorkoutsCount: Array.isArray(user.completedWorkouts)
      ? user.completedWorkouts.length
      : 0,
  };
}

function getCurrentCycleDay(user, currentDate) {
  if (workoutPlans[user.currentDayNumber]) {
    return user.currentDayNumber;
  }

  const cycleStartDate = user.cycleStartDate;
  const startDate = new Date(`${cycleStartDate}T00:00:00Z`);
  const today = new Date(Date.UTC(currentDate.getUTCFullYear(), currentDate.getUTCMonth(), currentDate.getUTCDate()));
  const start = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate()));
  const diffDays = Math.max(0, Math.floor((today.getTime() - start.getTime()) / 86400000));
  return (diffDays % 3) + 1;
}

function validateRegisterPayload(payload) {
  const errors = [];
  if (!isObject(payload)) {
    return [{ field: "body", message: "Corpo da requisicao invalido." }];
  }

  if (!payload.name || String(payload.name).trim().length < 3) {
    errors.push({ field: "name", message: "nome deve ter ao menos 3 caracteres" });
  }

  if (!isValidEmail(payload.email)) {
    errors.push({ field: "email", message: "e-mail invalido" });
  }

  if (typeof payload.password !== "string" || payload.password.length < 8) {
    errors.push({ field: "password", message: "senha deve ter ao menos 8 caracteres" });
  }

  return errors;
}

function validateLoginPayload(payload) {
  const errors = [];
  if (!isObject(payload)) {
    return [{ field: "body", message: "Corpo da requisicao invalido." }];
  }

  if (!isValidEmail(payload.email)) {
    errors.push({ field: "email", message: "e-mail invalido" });
  }

  if (typeof payload.password !== "string" || payload.password.length === 0) {
    errors.push({ field: "password", message: "senha e obrigatoria" });
  }

  return errors;
}

function hashPassword(password) {
  return createHash("sha256").update(password).digest("hex");
}

function verifyPassword(password, storedHash) {
  const expected = Buffer.from(storedHash, "hex");
  const actual = Buffer.from(hashPassword(password), "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    cycleStartDate: user.cycleStartDate,
    currentDayNumber: getCurrentCycleDay(user, new Date()),
    lastWorkoutCompletedAt: user.lastWorkoutCompletedAt || null,
    completedWorkoutsCount: Array.isArray(user.completedWorkouts)
      ? user.completedWorkouts.length
      : 0,
    createdAt: user.createdAt,
  };
}

function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function formatDate(value) {
  return value.toISOString().slice(0, 10);
}
