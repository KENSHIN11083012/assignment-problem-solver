describe('Assignment Problem Solver - E2E', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should load the application', () => {
    cy.contains('Problema de Asignación').should('be.visible');
  });

  it('should render matrix input', () => {
    cy.get('input[type="number"]').should('have.length.greaterThan', 0);
  });

  it('should solve 3x3 problem', () => {
    // El formulario viene pre-llenado con el ejemplo 3x3 (costo esperado = 15)
    cy.contains('Resolver').click();

    cy.contains('Costo Total Mínimo', { timeout: 8000 }).should('be.visible');
    cy.contains('15').should('be.visible');
  });

  it('should load example and solve', () => {
    cy.contains('Fábrica 3x3').click();

    cy.contains('Resolver').click();

    cy.contains('Costo Total Mínimo', { timeout: 8000 }).should('be.visible');
    cy.contains('15').should('be.visible');
  });

  it('should show step navigation after solving', () => {
    cy.contains('Resolver').click();

    cy.contains('Pasos del Algoritmo', { timeout: 8000 }).should('be.visible');
    cy.contains('Anterior').should('be.visible');
    cy.contains('Siguiente').should('be.visible');
  });

  it('should navigate between steps', () => {
    cy.contains('Resolver').click();

    cy.contains('Pasos del Algoritmo', { timeout: 8000 }).should('be.visible');
    cy.contains('1 / ').should('be.visible');

    cy.contains('Siguiente').click();
    cy.contains('2 / ').should('be.visible');

    cy.contains('Anterior').click();
    cy.contains('1 / ').should('be.visible');
  });

  it('should handle invalid matrix (negative values)', () => {
    // Reducir a 2x2
    cy.get('input[min="2"][max="20"]').clear().type('2');

    // Esperar que se re-renderice la tabla 2x2
    cy.get('table input[type="number"]').should('have.length', 4);

    // Ingresar valor negativo en la primera celda
    cy.get('table input[type="number"]').first().clear().type('-5');

    cy.contains('Resolver').click();

    // Debe mostrar mensaje de error
    cy.contains('Error', { timeout: 5000 }).should('be.visible');
  });

  it('should show assignment table with agent/task columns', () => {
    cy.contains('Resolver').click();

    cy.contains('Asignaciones', { timeout: 8000 }).should('be.visible');
    cy.contains('Agente').should('be.visible');
    cy.contains('Tarea').should('be.visible');
    cy.contains('Costo').should('be.visible');
  });
});
