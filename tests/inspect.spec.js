const { test } = require('@playwright/test');

const LOGIN_URL = 'https://demo.yo-kart.com/admin/admin-guest/login-form';

test('Inspect page structure for selectors', async ({ page }) => {

  await page.goto(LOGIN_URL);

  const inputs = await page.locator('input').all();
  console.log(`Inputs: ${inputs.length}`);

  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i];

    console.log({
      type: await input.getAttribute('type'),
      name: await input.getAttribute('name'),
      id: await input.getAttribute('id'),
      placeholder: await input.getAttribute('placeholder'),
    });
  }

  const labels = await page.locator('label').all();
  console.log(`Labels: ${labels.length}`);

  for (let i = 0; i < labels.length; i++) {
    console.log(await labels[i].textContent());
  }

  const buttons = await page.locator('button').all();
  console.log(`Buttons: ${buttons.length}`);

  for (let i = 0; i < buttons.length; i++) {
    console.log(await buttons[i].textContent());
  }

});