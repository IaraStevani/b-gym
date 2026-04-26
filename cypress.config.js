import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    env: {
      apiUrl: "http://localhost:8080/api",
    },
    specPattern: "test/web/cypress/e2e/**/*.cy.js",
    supportFile: "test/web/cypress/support/e2e.js",
    video: false,
    screenshotsFolder: "test/web/cypress/screenshots",
  },
});
