describe("SCRUM-5 - Casos de Testes WEB", () => {
  it("SCRUM-31 - cria conta com dados validos", () => {
    const stamp = Date.now();

    cy.visit("/");
    cy.get("[data-cy=auth-mode-register]").click();
    cy.get("[data-cy=auth-name]").type("Maria Cypress");
    cy.get("[data-cy=auth-email]").type(`maria-${stamp}@example.com`);
    cy.get("[data-cy=auth-password]").type("Senha1234", { log: false });
    cy.get("[data-cy=auth-submit]").click();

    cy.get("[data-cy=dashboard-layout]").should("be.visible");
    cy.get("[data-cy=today-workout-name]").should("contain", "Treino de membros superiores");
    cy.window()
      .its("localStorage.b-gym-session")
      .should("be.a", "string")
      .and("contain", "Maria Cypress");
  });

  it("SCRUM-32 - exibe validacao ao criar conta com dados invalidos", () => {
    cy.visit("/");
    cy.get("[data-cy=auth-mode-register]").click();
    cy.get("[data-cy=auth-name]").type("A");
    cy.get("[data-cy=auth-email]").type(`invalido-${Date.now()}@example.com`);
    cy.get("[data-cy=auth-password]").type("Senha1234", { log: false });
    cy.get("[data-cy=auth-submit]").click();

    cy.get("[data-cy=auth-validation]").should("contain", "name: nome deve ter ao menos 3 caracteres");
    cy.get("[data-cy=dashboard-layout]").should("not.exist");
    cy.window().its("localStorage.b-gym-session").should("be.undefined");
  });

  it("SCRUM-33 - realiza login com credenciais validas", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);
      cy.get("[data-cy=today-panel]").should("contain", "Treino do dia");
      cy.get("[data-cy=today-workout-name]").should("contain", "Treino de membros superiores");
    });
  });

  it("SCRUM-34 - bloqueia login com credenciais invalidas", () => {
    cy.visit("/");
    cy.get("[data-cy=auth-email]").type("usuario-inexistente@example.com");
    cy.get("[data-cy=auth-password]").type("Senha1234", { log: false });
    cy.get("[data-cy=auth-submit]").click();

    cy.get("[data-cy=auth-error]").should("contain", "Credenciais invalidas");
    cy.get("[data-cy=dashboard-layout]").should("not.exist");
    cy.window().its("localStorage.b-gym-session").should("be.undefined");
  });

  it("SCRUM-35 - exibe treino do dia apos login", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=today-workout-name]").should("contain", "Treino de membros superiores");
      cy.get("[data-cy=today-type]").should("contain", "Membros superiores");
      cy.get("[data-cy=today-next-day]").should("contain", "Dia 2 - Membros inferiores");
      cy.get("[data-cy=today-exercise-list] li").should("have.length", 6);
    });
  });

  it("SCRUM-36 - identifica automaticamente o dia atual do ciclo", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=cycle-day-1]").should("have.class", "is-current").and("have.class", "is-selected");
      cy.get("[data-cy=topbar-cycle]").should("contain", "Dia 1 de Membros superiores");
      cy.get("[data-cy=automatic-rule]").should("contain", "Hoje e Dia 1");
      cy.get("[data-cy=automatic-rule]").should("contain", "Membros superiores");
    });
  });

  it("SCRUM-37 - marca treino como concluido e avanca ciclo", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=completed-count]").should("contain", "0");
      cy.get("[data-cy=complete-workout]").click();
      cy.get("[data-cy=completion-success]").should(
        "contain",
        "Dia 1 concluido. Proximo treino: Treino de membros inferiores.",
      );
      cy.get("[data-cy=completed-count]").should("contain", "1");
      cy.get("[data-cy=today-workout-name]").should("contain", "Treino de membros inferiores");
      cy.get("[data-cy=today-next-day]").should("contain", "Dia 3 - Cardio");
    });
  });

  it("SCRUM-38 - reinicia ciclo para Dia 1 apos Dia 3", () => {
    cy.createUser().then((user) => {
      cy.completeWorkoutByApi(user.token);
      cy.completeWorkoutByApi(user.token);
      cy.loginByUi(user);

      cy.get("[data-cy=topbar-cycle]").should("contain", "Dia 3 de Cardio");
      cy.get("[data-cy=complete-workout]").click();
      cy.get("[data-cy=completion-success]").should(
        "contain",
        "Dia 3 concluido. Proximo treino: Treino de membros superiores.",
      );
      cy.get("[data-cy=today-workout-name]").should("contain", "Treino de membros superiores");
      cy.get("[data-cy=today-next-day]").should("contain", "Dia 2 - Membros inferiores");
    });
  });

  it("SCRUM-39 - consulta lista simples dos exercicios do treino atual", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=today-exercise-list] li").eq(0).should("contain", "1").and("contain", "supino reto");
      cy.get("[data-cy=today-exercise-list] li").eq(5).should("contain", "6").and("contain", "abdominal");
      cy.get("[data-cy=today-exercise-list]").should("contain", "Serie livre");
    });
  });

  it("SCRUM-40 - consulta rapidamente treinos dos Dias 1, 2 e 3", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=quick-day-1]").click();
      cy.get("[data-cy=quick-workout-name]").should("contain", "Treino de membros superiores");
      cy.get("[data-cy=quick-workout-category]").should("contain", "Membros superiores");

      cy.get("[data-cy=quick-day-2]").click();
      cy.get("[data-cy=quick-workout-name]").should("contain", "Treino de membros inferiores");
      cy.get("[data-cy=quick-workout-category]").should("contain", "Membros inferiores");

      cy.get("[data-cy=quick-day-3]").click();
      cy.get("[data-cy=quick-workout-name]").should("contain", "Treino de cardio");
      cy.get("[data-cy=quick-workout-category]").should("contain", "Cardio");
      cy.get("[data-cy=quick-exercise-list]").should("contain", "esteira");
    });
  });

  it("SCRUM-41 - valida treino fixo de membros superiores no Dia 1", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=quick-day-1]").click();
      cy.get("[data-cy=quick-workout-name]").should("contain", "Treino de membros superiores");
      cy.get("[data-cy=quick-workout-category]").should("contain", "Membros superiores");
      cy.get("[data-cy=quick-exercise-list]").should("contain", "supino reto").and("contain", "triceps pulley");
    });
  });

  it("SCRUM-42 - valida treino fixo de membros inferiores no Dia 2", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=quick-day-2]").click();
      cy.get("[data-cy=quick-workout-name]").should("contain", "Treino de membros inferiores");
      cy.get("[data-cy=quick-workout-category]").should("contain", "Membros inferiores");
      cy.get("[data-cy=quick-exercise-list]").should("contain", "agachamento").and("contain", "panturrilha em pe");
    });
  });

  it("SCRUM-43 - valida treino fixo de cardio no Dia 3", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=quick-day-3]").click();
      cy.get("[data-cy=quick-workout-name]").should("contain", "Treino de cardio");
      cy.get("[data-cy=quick-workout-category]").should("contain", "Cardio");
      cy.get("[data-cy=quick-exercise-list]").should("contain", "esteira");
      cy.get("[data-cy=quick-exercise-list]").should("contain", "20 minutos").and("contain", "15 minutos");
    });
  });

  it("SCRUM-44 - encerra sessao do usuario", () => {
    cy.createUser().then((user) => {
      cy.loginByUi(user);

      cy.get("[data-cy=logout-button]").click();
      cy.get("[data-cy=auth-layout]").should("be.visible");
      cy.get("[data-cy=dashboard-layout]").should("not.exist");
      cy.window().its("localStorage.b-gym-session").should("be.undefined");
    });
  });
});
