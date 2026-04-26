function apiUrl(path = "") {
  return `${Cypress.env("apiUrl")}${path}`;
}

function uniqueUser(overrides = {}) {
  const stamp = `${Date.now()}-${Cypress._.random(100000, 999999)}`;
  return {
    name: "Usuario Cypress",
    email: `cypress-${stamp}@example.com`,
    password: "Senha1234",
    ...overrides,
  };
}

Cypress.Commands.add("createUser", (overrides = {}) => {
  const user = uniqueUser(overrides);

  return cy
    .request("POST", apiUrl("/auth/register"), {
      name: user.name,
      email: user.email,
      password: user.password,
    })
    .then((response) => ({
      ...user,
      token: response.body.accessToken,
      session: response.body,
    }));
});

Cypress.Commands.add("loginByUi", (user) => {
  cy.visit("/");
  cy.get("[data-cy=auth-mode-login]").click();
  cy.get("[data-cy=auth-email]").clear().type(user.email);
  cy.get("[data-cy=auth-password]").clear().type(user.password, { log: false });
  cy.get("[data-cy=auth-submit]").click();
  cy.get("[data-cy=dashboard-layout]").should("be.visible");
  cy.get("[data-cy=today-panel]").should("be.visible");
});

Cypress.Commands.add("completeWorkoutByApi", (token) => {
  return cy.request({
    method: "POST",
    url: apiUrl("/workouts/today/complete"),
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
});

beforeEach(() => {
  cy.clearLocalStorage();
  cy.clearCookies();
});
