// Без cy.intercept: Cypress сам повторює перевірки should(), доки дані не завантажаться
describe('Каталог товарів', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('[data-cy=product-card]').should('have.length', 12);
  });

  it('показує всі товари з бекенду', () => {
    cy.get('[data-cy=count]').should('contain', '12');
  });

  it('фільтрує за категорією', () => {
    cy.get('[data-cy=category]').select('Ноутбуки');
    cy.get('[data-cy=product-card]').should('have.length', 3);
    cy.get('[data-cy=count]').should('contain', '3');
  });

  it('шукає за назвою і скидає фільтри', () => {
    cy.get('[data-cy=search]').type('Samsung{enter}');
    cy.get('[data-cy=product-card]').should('have.length', 2);
    cy.get('[data-cy=reset]').click();
    cy.get('[data-cy=product-card]').should('have.length', 12);
  });

  it('фільтрує за ціною та сортує за спаданням', () => {
    cy.get('[data-cy=price-max]').type('10000');
    cy.get('[data-cy=apply]').click();
    cy.get('[data-cy=product-card]').should('have.length', 2);
    cy.get('[data-cy=ordering]').select('Спочатку дорожчі');
    cy.get('[data-cy=product-card]').first().should('contain', 'JBL Charge 5');
  });

  it('позначає товари, яких немає в наявності', () => {
    cy.contains('[data-cy=product-card]', 'Sony WH-1000XM5')
      .find('[data-cy=out-of-stock]')
      .should('exist');
  });

  it('відкриває сторінку товару', () => {
    cy.contains('[data-cy=product-link]', 'Lenovo LOQ 15AHP9').click();
    cy.url().should('include', '/product/lenovo-loq-15ahp9');
    cy.get('[data-cy=product-name]').should('have.text', 'Lenovo LOQ 15AHP9');
  });
});
