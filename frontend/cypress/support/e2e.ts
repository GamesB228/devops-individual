declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      registerUser(username: string): Chainable<void>;
    }
  }
}

Cypress.Commands.add('registerUser', (username: string) => {
  cy.visit('/register');
  cy.get('[data-cy=reg-username]').type(username);
  cy.get('[data-cy=reg-email]').type(`${username}@example.com`);
  cy.get('[data-cy=reg-password]').type('CypressPass123');
  cy.get('[data-cy=reg-submit]').click();
  cy.url().should('include', '/account');
});

beforeEach(() => {
  cy.clearLocalStorage();
});

export {};
