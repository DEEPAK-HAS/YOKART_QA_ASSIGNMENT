const { test, expect } = require('@playwright/test');

const LOGIN_URL = 'https://demo.yo-kart.com/admin/admin-guest/login-form';

test('Inspect page structure for selectors', async ({ page }) => {
  await page.goto(LOGIN_URL);
  
  // Log all inputs
  const inputs = await page.locator('input').all();
  console.log(`Found ${inputs.length} input elements`);
  
  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i];
    const type = await input.getAttribute('type');
    const name = await input.getAttribute('name');
    const id = await input.getAttribute('id');
    const placeholder = await input.getAttribute('placeholder');
    const value = await input.inputValue();
    console.log(`Input ${i}: type=${type}, name=${name}, id=${id}, placeholder=${placeholder}, value=${value}`);
  }
  
  // Try to find labels
  const labels = await page.locator('label').all();
  console.log(`Found ${labels.length} label elements`);
  
  for (let i = 0; i < labels.length; i++) {
    const label = labels[i];
    const text = await label.textContent();
    const htmlFor = await label.getAttribute('for');
    console.log(`Label ${i}: text="${text}", for="${htmlFor}"`);
  }
  
  // Try to find buttons
  const buttons = await page.locator('button').all();
  console.log(`Found ${buttons.length} button elements`);
  
  for (let i = 0; i < buttons.length; i++) {
    const btn = buttons[i];
    const text = await btn.textContent();
    const type = await btn.getAttribute('type');
    console.log(`Button ${i}: text="${text}", type="${type}"`);
  }
});
