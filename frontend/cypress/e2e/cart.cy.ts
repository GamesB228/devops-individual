describe('Кошик', () => {
  it('додає товари, змінює кількість і рахує суму', () => {
    cy.visit('/');
    cy.contains('[data-cy=product-card]', 'JBL Charge 5').find('[data-cy=add-to-cart]').click();
    cy.contains('[data-cy=product-card]', 'Philips Airfryer').find('[data-cy=add-to-cart]').click();
    cy.get('[data-cy=cart-count]').should('have.text', '2');

    cy.get('[data-cy=nav-cart]').click();
    cy.get('[data-cy=cart-row]').should('have.length', 2);
    cy.get('[data-cy=cart-total]').should('contain', '11 798');

    cy.contains('[data-cy=cart-row]', 'JBL').find('[data-cy=qty]').clear().type('2').blur();
    cy.get('[data-cy=cart-total]').should('contain', '18 097');

    cy.contains('[data-cy=cart-row]', 'Philips').find('[data-cy=remove]').click();
    cy.get('[data-cy=cart-row]').should('have.length', 1);
  });

  it('порожній кошик', () => {
    cy.visit('/cart');
    cy.get('[data-cy=cart-empty]').should('be.visible');
  });
});
