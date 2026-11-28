import { test, expect } from '@playwright/test';

test('flujo E2E: login, crear producto, IN, OUT y verificar stock/alerta', async ({ page }) => {
  // Acepta automáticamente cualquier diálogo nativo (confirmaciones/alertas) durante el test
  page.on('dialog', (dialog) => dialog.accept());

  // SKU dinámico (timestamp) para que el test no choque con datos ya existentes
  const sku = `E2E-${Date.now()}`;
  const stockInicial = 15;
  const stockMinimo = 5;
  const cantidadIN = 5; // 15 + 5 = 20
  const cantidadOUT = 18; // 20 - 18 = 2 (queda por debajo del mínimo => debe generar alerta)
  const stockEsperado = stockInicial + cantidadIN - cantidadOUT;

  // 1) Login como admin
  await page.goto('http://localhost:3080/');
  await page.getByRole('textbox', { name: 'Usuario' }).fill('admin');
  await page.getByRole('textbox', { name: 'Contraseña' }).fill('Admin123!');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  // 2) Crear producto con SKU único
  await page.getByRole('button', { name: '+ Producto' }).click();
  await page.getByRole('textbox', { name: 'SKU' }).fill(sku);
  await page.getByRole('textbox', { name: 'Nombre' }).fill('Producto E2E automatizado');
  await page.getByRole('combobox', { name: 'Categoría' }).fill('Pruebas');
  await page.getByRole('spinbutton', { name: 'Precio (COP)' }).fill('10000');
  await page.getByRole('spinbutton', { name: 'Stock inicial' }).fill(String(stockInicial));
  await page.getByRole('spinbutton', { name: 'Stock mínimo' }).fill(String(stockMinimo));
  await page.getByRole('textbox', { name: 'Ubicación' }).fill('Bodega E2E');
  await page.getByRole('button', { name: 'Guardar' }).click();

  // Confirmar que el producto quedó creado y visible en el listado
  await page.getByRole('button', { name: 'Productos' }).click();
  await expect(page.locator('tr:visible').filter({ hasText: sku }).first()).toBeVisible();

  // 3) Registrar movimiento IN
  await page.getByRole('button', { name: 'Movimientos' }).click();
  await page.getByRole('button', { name: '+ Movimiento' }).click();

  let dialogoMovimiento = page.locator('#movement-dialog');
  let selectProducto = dialogoMovimiento.locator('select').first();
  let valorOpcion = await selectProducto.locator('option', { hasText: sku }).getAttribute('value');
  await selectProducto.selectOption(valorOpcion!);
  await dialogoMovimiento.getByRole('spinbutton', { name: 'Cantidad' }).fill(String(cantidadIN));
  await dialogoMovimiento.getByRole('textbox', { name: 'Motivo' }).fill('Compra - prueba E2E');
  await dialogoMovimiento.getByRole('button', { name: 'Registrar' }).click();

  // 4) Registrar movimiento OUT (deja el stock por debajo del mínimo)
  await page.getByRole('button', { name: '+ Movimiento' }).click();

  dialogoMovimiento = page.locator('#movement-dialog');
  selectProducto = dialogoMovimiento.locator('select').first();
  valorOpcion = await selectProducto.locator('option', { hasText: sku }).getAttribute('value');
  await selectProducto.selectOption(valorOpcion!);
  await dialogoMovimiento.locator('select').nth(1).selectOption('OUT'); // segundo select = Tipo
  await dialogoMovimiento.getByRole('spinbutton', { name: 'Cantidad' }).fill(String(cantidadOUT));
  await dialogoMovimiento.getByRole('textbox', { name: 'Motivo' }).fill('Entrega - prueba E2E');
  await dialogoMovimiento.getByRole('button', { name: 'Registrar' }).click();

  // 5) Verificar que el stock mostrado en Productos sea el esperado
  await page.getByRole('button', { name: 'Productos' }).click();
  const filaProducto = page.locator('tr:visible').filter({ hasText: sku }).first();
  await expect(filaProducto).toContainText(String(stockEsperado));

  // 6) Si el stock queda por debajo del mínimo, debe aparecer en Alertas
  if (stockEsperado <= stockMinimo) {
    await page.getByRole('button', { name: 'Alertas' }).click();
    await expect(page.locator('td.sku:visible').filter({ hasText: sku }).first()).toBeVisible();
  }
});