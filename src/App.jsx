import { useEffect, useState } from "react";
import { api, API_BASE_URL } from "./lib/api";
import { clearSession, loadSession, saveSession } from "./lib/session";

const cycleLabels = {
  1: "Membros superiores",
  2: "Membros inferiores",
  3: "Cardio",
};

const trainingTypeLabels = {
  membros_superiores: "Membros superiores",
  membros_inferiores: "Membros inferiores",
  cardio: "Cardio",
};

const initialAuthState = {
  name: "",
  email: "",
  password: "",
};

function App() {
  const [mode, setMode] = useState("login");
  const [authForm, setAuthForm] = useState(initialAuthState);
  const [authError, setAuthError] = useState("");
  const [validationErrors, setValidationErrors] = useState([]);
  const [session, setSession] = useState(() => loadSession());
  const [appState, setAppState] = useState({
    loading: Boolean(loadSession()?.token),
    bootError: "",
    user: loadSession()?.user || null,
    todayWorkout: null,
    cycleStatus: null,
    workoutDays: {},
  });
  const [submitting, setSubmitting] = useState(false);
  const [completingWorkout, setCompletingWorkout] = useState(false);
  const [workoutCompletionMessage, setWorkoutCompletionMessage] = useState("");
  const [workoutCompletionError, setWorkoutCompletionError] = useState("");
  const [selectedDay, setSelectedDay] = useState(1);

  useEffect(() => {
    if (!session?.token) {
      return;
    }

    let cancelled = false;

    async function bootstrap() {
      setAppState((current) => ({
        ...current,
        loading: true,
        bootError: "",
      }));
      setWorkoutCompletionMessage("");
      setWorkoutCompletionError("");

      try {
        const [user, todayWorkout, cycleStatus, day1, day2, day3] = await Promise.all([
          api.getCurrentUser(session.token),
          api.getTodayWorkout(session.token),
          api.getCycleStatus(session.token).catch(() => null),
          api.getWorkoutByDay(session.token, 1),
          api.getWorkoutByDay(session.token, 2),
          api.getWorkoutByDay(session.token, 3),
        ]);

        if (cancelled) {
          return;
        }

        const nextState = {
          loading: false,
          bootError: "",
          user,
          todayWorkout,
          cycleStatus: cycleStatus || todayWorkout.cycle,
          workoutDays: {
            1: day1,
            2: day2,
            3: day3,
          },
        };

        setSelectedDay(todayWorkout.cycle.currentDay);
        setAppState(nextState);
        const nextSession = {
          ...session,
          user,
        };
        setSession(nextSession);
        saveSession(nextSession);
      } catch (error) {
        if (cancelled) {
          return;
        }

        clearSession();
        setSession(null);
        setAppState({
          loading: false,
          bootError:
            error.message ||
            "Nao foi possivel carregar seus dados. Verifique a API e tente novamente.",
          user: null,
          todayWorkout: null,
          cycleStatus: null,
          workoutDays: {},
        });
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  function updateField(field, value) {
    setAuthForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setAuthError("");
    setValidationErrors([]);

    try {
      const payload =
        mode === "register"
          ? await api.register({
              name: authForm.name,
              email: authForm.email,
              password: authForm.password,
            })
          : await api.login({
              email: authForm.email,
              password: authForm.password,
            });

      const nextSession = {
        token: payload.accessToken,
        tokenType: payload.tokenType,
        expiresIn: payload.expiresIn,
        user: payload.user,
      };

      saveSession(nextSession);
      setSession(nextSession);
      setAuthForm(initialAuthState);
    } catch (error) {
      setAuthError(error.message);
      setValidationErrors(error.payload?.errors || []);
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    clearSession();
    setSession(null);
    setWorkoutCompletionMessage("");
    setWorkoutCompletionError("");
    setAppState({
      loading: false,
      bootError: "",
      user: null,
      todayWorkout: null,
      cycleStatus: null,
      workoutDays: {},
    });
  }

  async function handleCompleteTodayWorkout() {
    if (!session?.token) {
      return;
    }

    setCompletingWorkout(true);
    setWorkoutCompletionMessage("");
    setWorkoutCompletionError("");

    try {
      const payload = await api.completeTodayWorkout(session.token);

      setSelectedDay(payload.cycle.currentDay);
      setAppState((current) => ({
        ...current,
        user: payload.user || current.user,
        todayWorkout: {
          cycle: payload.cycle,
          workout: payload.workout,
        },
        cycleStatus: payload.cycle,
      }));

      if (payload.user) {
        const nextSession = {
          ...session,
          user: payload.user,
        };
        setSession(nextSession);
        saveSession(nextSession);
      }

      setWorkoutCompletionMessage(
        `${payload.completedWorkout.dayLabel} concluido. Proximo treino: ${payload.workout.name}.`,
      );
    } catch (error) {
      setWorkoutCompletionError(
        error.message || "Nao foi possivel concluir o treino. Tente novamente.",
      );
    } finally {
      setCompletingWorkout(false);
    }
  }

  const currentDay = appState.cycleStatus?.currentDay || 1;
  const selectedWorkout = appState.workoutDays[selectedDay];
  const nextDay = appState.cycleStatus?.nextDay || ((currentDay % 3) + 1);
  const isBootstrappingDashboard = Boolean(session?.token) && (!appState.cycleStatus || appState.loading);

  return (
    <div className="app-shell">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />
      {!session?.token ? (
        <main className="auth-layout" data-cy="auth-layout">
          <section className="hero-panel">
            <div className="brand-mark">B</div>
            <p className="eyebrow">SCRUM-5 MVP</p>
            <h1>Sua rotina de treino em um fluxo simples e direto.</h1>
            <p className="hero-copy">
              Cadastro, login e acompanhamento do ciclo em uma experiencia unica, sem
              navegar por varias paginas.
            </p>

            <div className="hero-highlights">
              <article>
                <span>Dia atual automatico</span>
                <strong>Superiores, inferiores ou cardio sem selecao manual.</strong>
              </article>
              <article>
                <span>Ciclo continuo</span>
                <strong>Depois do Dia 3, o app ja prepara o retorno ao Dia 1.</strong>
              </article>
              <article>
                <span>Consulta rapida</span>
                <strong>Listas objetivas para conferir o treino no meio da academia.</strong>
              </article>
            </div>
          </section>

          <section className="auth-panel">
            <div className="auth-card">
              <div className="auth-toggle">
                <button
                  className={mode === "login" ? "active" : ""}
                  data-cy="auth-mode-login"
                  onClick={() => setMode("login")}
                  type="button"
                >
                  Entrar
                </button>
                <button
                  className={mode === "register" ? "active" : ""}
                  data-cy="auth-mode-register"
                  onClick={() => setMode("register")}
                  type="button"
                >
                  Criar conta
                </button>
              </div>

              <div className="auth-copy">
                <h2>{mode === "login" ? "Acesse seu treino do dia" : "Crie sua conta"}</h2>
                <p>
                  {mode === "login"
                    ? "Use suas credenciais para abrir a dashboard principal."
                    : "Seu cadastro ja define a data base do ciclo de treino."}
                </p>
              </div>

              <form className="auth-form" onSubmit={handleSubmit}>
                {mode === "register" ? (
                  <label>
                    Nome
                    <input
                      data-cy="auth-name"
                      value={authForm.name}
                      onChange={(event) => updateField("name", event.target.value)}
                      placeholder="Maria Silva"
                      required
                      type="text"
                    />
                  </label>
                ) : null}

                <label>
                  E-mail
                  <input
                    data-cy="auth-email"
                    value={authForm.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="maria@example.com"
                    required
                    type="email"
                  />
                </label>

                <label>
                  Senha
                  <input
                    data-cy="auth-password"
                    value={authForm.password}
                    onChange={(event) => updateField("password", event.target.value)}
                    placeholder="Sua senha"
                    required
                    minLength={8}
                    type="password"
                  />
                </label>

                {authError ? <div className="feedback error" data-cy="auth-error">{authError}</div> : null}
                {validationErrors.length ? (
                  <div className="feedback validation" data-cy="auth-validation">
                    {validationErrors.map((item) => (
                      <p key={`${item.field}-${item.message}`}>
                        {item.field}: {item.message}
                      </p>
                    ))}
                  </div>
                ) : null}

                <button className="primary-button" data-cy="auth-submit" disabled={submitting} type="submit">
                  {submitting
                    ? "Enviando..."
                    : mode === "login"
                      ? "Entrar"
                      : "Criar conta"}
                </button>
              </form>

              <div className="api-hint">
                API alvo: <code>{API_BASE_URL}</code>
              </div>
            </div>
          </section>
        </main>
      ) : (
        <main className="dashboard-layout" data-cy="dashboard-layout">
          <header className="topbar">
            <div>
              <p className="eyebrow">B-Gym dashboard</p>
              <h1>
                {appState.user?.name ? `Ola, ${appState.user.name.split(" ")[0]}` : "Seu treino"}
              </h1>
            </div>

            <div className="topbar-actions">
              <div className="topbar-meta">
                <span>{new Date().toLocaleDateString("pt-BR")}</span>
                <strong data-cy="topbar-cycle">
                  {appState.cycleStatus
                    ? `${appState.cycleStatus.dayLabel} de ${trainingTypeLabels[appState.cycleStatus.trainingType]}`
                    : "Carregando ciclo"}
                </strong>
              </div>
              <button className="ghost-button" data-cy="logout-button" onClick={handleLogout} type="button">
                Sair
              </button>
            </div>
          </header>

          {isBootstrappingDashboard ? (
            <section className="loading-card">Carregando seus dados e sincronizando com a API...</section>
          ) : appState.bootError ? (
            <section className="loading-card error-state">
              <h2>Falha ao carregar a dashboard</h2>
              <p>{appState.bootError}</p>
            </section>
          ) : (
            <>
              <section className="cycle-strip">
                {[1, 2, 3].map((day) => (
                  <button
                    key={day}
                    data-cy={`cycle-day-${day}`}
                    className={[
                      "cycle-pill",
                      currentDay === day ? "is-current" : "",
                      selectedDay === day ? "is-selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => setSelectedDay(day)}
                    type="button"
                  >
                    <span>Dia {day}</span>
                    <strong>{cycleLabels[day]}</strong>
                  </button>
                ))}
              </section>

              <section className="dashboard-grid">
                <article className="panel panel-hero" data-cy="today-panel">
                  <div className="panel-header">
                    <div>
                      <p className="eyebrow">Treino do dia</p>
                      <h2 data-cy="today-workout-name">{appState.todayWorkout?.workout.name}</h2>
                    </div>
                    <div className="status-badge" data-cy="today-status">
                      {appState.todayWorkout?.cycle.dayLabel} em andamento
                    </div>
                  </div>

                  <div className="today-summary">
                    <div>
                      <span>Tipo</span>
                      <strong data-cy="today-type">
                        {trainingTypeLabels[appState.todayWorkout?.cycle.trainingType] || "-"}
                      </strong>
                    </div>
                    <div>
                      <span>Inicio do ciclo</span>
                      <strong>{formatDate(appState.todayWorkout?.cycle.cycleStartDate)}</strong>
                    </div>
                    <div>
                      <span>Proximo dia</span>
                      <strong data-cy="today-next-day">
                        Dia {appState.todayWorkout?.cycle.nextDay} - {cycleLabels[nextDay]}
                      </strong>
                    </div>
                    <div>
                      <span>Treinos concluidos</span>
                      <strong data-cy="completed-count">{appState.cycleStatus?.completedWorkoutsCount || 0}</strong>
                    </div>
                  </div>

                  <div className="completion-actions">
                    <button
                      className="primary-button"
                      data-cy="complete-workout"
                      disabled={completingWorkout}
                      onClick={handleCompleteTodayWorkout}
                      type="button"
                    >
                      {completingWorkout ? "Concluindo..." : "Marcar treino como concluido"}
                    </button>
                    {workoutCompletionMessage ? (
                      <div className="feedback success" data-cy="completion-success">{workoutCompletionMessage}</div>
                    ) : null}
                    {workoutCompletionError ? (
                      <div className="feedback error" data-cy="completion-error">{workoutCompletionError}</div>
                    ) : null}
                  </div>

                  <ol className="exercise-list" data-cy="today-exercise-list">
                    {appState.todayWorkout?.workout.exercises.map((exercise) => (
                      <li key={`${exercise.order}-${exercise.name}`}>
                        <div>
                          <span className="exercise-order">{exercise.order}</span>
                          <strong>{exercise.name}</strong>
                        </div>
                        <span>{exercise.duration || "Serie livre"}</span>
                      </li>
                    ))}
                  </ol>
                </article>

                <article className="panel panel-side">
                  <div className="panel-header">
                    <div>
                      <p className="eyebrow">Ciclo automatico</p>
                      <h2>Como o sistema decide seu treino</h2>
                    </div>
                  </div>

                  <div className="info-stack">
                    <div className="info-card" data-cy="automatic-rule">
                      <span>Regra atual</span>
                      <strong>
                        Hoje e {appState.cycleStatus.dayLabel} e o app mapeou para{" "}
                        {trainingTypeLabels[appState.cycleStatus.trainingType]}.
                      </strong>
                    </div>
                    <div className="info-card">
                      <span>Continuidade</span>
                      <strong>
                        O ciclo sempre segue 1, 2, 3 e reinicia automaticamente em 1.
                      </strong>
                    </div>
                    <div className="info-card highlight" data-cy="next-reference">
                      <span>Proxima virada</span>
                      <strong>
                        A proxima referencia sera o Dia {nextDay} com foco em {cycleLabels[nextDay]}.
                      </strong>
                    </div>
                  </div>
                </article>

                <article className="panel panel-browser">
                  <div className="panel-header">
                    <div>
                      <p className="eyebrow">Consulta rapida</p>
                      <h2>Todos os treinos em uma tela</h2>
                    </div>
                    <div className="browser-tabs" data-cy="quick-tabs">
                      {[1, 2, 3].map((day) => (
                        <button
                          key={day}
                          data-cy={`quick-day-${day}`}
                          className={selectedDay === day ? "active" : ""}
                          onClick={() => setSelectedDay(day)}
                          type="button"
                        >
                          Dia {day}
                        </button>
                      ))}
                    </div>
                  </div>

                  {selectedWorkout ? (
                    <div className="browser-content">
                      <div className="browser-summary">
                        <div>
                          <span>Treino selecionado</span>
                          <strong data-cy="quick-workout-name">{selectedWorkout.name}</strong>
                        </div>
                        <div>
                          <span>Categoria</span>
                          <strong data-cy="quick-workout-category">{trainingTypeLabels[selectedWorkout.trainingType]}</strong>
                        </div>
                      </div>

                      <ul className="compact-list" data-cy="quick-exercise-list">
                        {selectedWorkout.exercises.map((exercise) => (
                          <li key={`${selectedWorkout.dayNumber}-${exercise.order}`}>
                            <span>{exercise.order}.</span>
                            <strong>{exercise.name}</strong>
                            <em>{exercise.duration || "Sem tempo sugerido"}</em>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </article>

                <article className="panel panel-profile">
                  <div className="panel-header">
                    <div>
                      <p className="eyebrow">Conta</p>
                      <h2>Resumo do usuario autenticado</h2>
                    </div>
                  </div>

                  <dl className="profile-list">
                    <div>
                      <dt>Nome</dt>
                      <dd>{appState.user?.name}</dd>
                    </div>
                    <div>
                      <dt>E-mail</dt>
                      <dd>{appState.user?.email}</dd>
                    </div>
                    <div>
                      <dt>Cycle start date</dt>
                      <dd>{formatDate(appState.user?.cycleStartDate)}</dd>
                    </div>
                    <div>
                      <dt>Criado em</dt>
                      <dd>{formatDateTime(appState.user?.createdAt)}</dd>
                    </div>
                  </dl>
                </article>
              </section>
            </>
          )}
        </main>
      )}
    </div>
  );
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
}

function formatDateTime(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString("pt-BR");
}

export default App;
