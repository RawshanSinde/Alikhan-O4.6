const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://127.0.0.1:9003",
    supportFile: false,
    specPattern: 'tests/frontend/cypress/integration/**/*.js'
  }
})
