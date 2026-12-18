describe('Реєстрація, оформлення та оплата замовлення', () => {
  const username = `cy_${Date.now()}`;

  it('гостя перенаправляє на вхід при оформленні', () => {
    cy.visit('/checkout');
    cy.url().should('include', '/login');
  });

  it('невірний пароль показує помилку', () => {
    cy.visit('/login');
    cy.get('[data-cy=username]').type('nobody');
    cy.get('[data-cy=password]').type('wrongpassword');
    cy.get('[data-cy=login-submit]').click();
    cy.get('[data-cy=login-error]').should('be.visible');
  });

  it('повний сценарій покупки з успішною оплатою', () => {
    cy.registerUser(username);
    cy.get('[data-cy=no-orders]').should('exist');

    cy.visit('/product/jbl-charge-5');
    cy.get('[data-cy=add-to-cart]').click();
    cy.get('[data-cy=added]').should('be.visible');
    cy.visit('/cart');
    cy.get('[data-cy=to-checkout]').click();

    cy.get('[data-cy=full-name]').type('Антон Гавриленко');
    cy.get('[data-cy=phone]').type('+380501112233');
    cy.get('[data-cy=address]').type('Київ, вул. Володимирська, 60');
    cy.get('[data-cy=card]').type('4242 4242 4242 4242');
    cy.get('[data-cy=pay]').click();

    cy.get('[data-cy=order-success]').should('be.visible');
    cy.get('[data-cy=payment-ref]').invoke('text').should('match', /^PAY-/);
    cy.get('[data-cy=cart-count]').should('have.text', '0');

    cy.get('[data-cy=nav-account]').click();
    cy.get('[data-cy=order-row]').should('have.length', 1).and('contain', 'Оплачене');
  });

  it('відхилена картка показує помилку і не очищає кошик', () => {
    cy.registerUser(`${username}_d`);
    cy.visit('/product/philips-airfryer-xl-hd9270');
    cy.get('[data-cy=add-to-cart]').click();
    cy.visit('/checkout');
    cy.get('[data-cy=full-name]').type('Тест Відмова');
    cy.get('[data-cy=phone]').type('+380500000000');
    cy.get('[data-cy=address]').type('Київ');
    cy.get('[data-cy=card]').type('4000 0000 0000 0002');
    cy.get('[data-cy=pay]').click();
    cy.get('[data-cy=checkout-error]').should('contain', 'відхилено');
    cy.get('[data-cy=cart-count]').should('have.text', '1');
  });
});
