import { expect, type Page } from '@playwright/test'

/** Reset app state (roots, trust) and make sure the backend is running. */
export async function resetBackend(page: Page) {
  const res = await page.request.get('/__ctl/reset')
  expect(res.ok()).toBeTruthy()
}

export async function fakeHome(page: Page): Promise<string> {
  const res = await page.request.get('/health')
  return (await res.json()).home as string
}

export async function openApp(page: Page) {
  await page.goto('/')
  await page.waitForFunction(() => (window as any).__hsReady === true)
  await expect(page.getByRole('status')).toContainText(/Backend connected|백엔드 연결됨/)
}

/** Add the fixtures folder as a deck root via the typed-path fallback (picker is disabled in e2e). */
export async function addFixtureRoot(page: Page) {
  const home = await fakeHome(page)
  await page.getByRole('button', { name: /^Register folder$|^폴더 등록$/ }).click()
  const input = page.getByPlaceholder('~/Documents/decks')
  await input.fill(`${home}/decks`)
  await page.getByRole('button', { name: /^Add$|^추가$/ }).click()
  await expect(page.getByRole('option', { name: /acme-quarterly/ })).toBeVisible()
}

export async function selectDeck(page: Page, name: string) {
  // Picking a deck collapses the Decks section; reopen it when switching decks.
  // The collapse happens a moment after a pick, so reading aria-expanded once can
  // race it (read "open", then the option hides under us). Try the option; if it
  // is not clickable within a short grace period, open the section and retry.
  const decksHeader = page.getByRole('button', { name: /^▸?\s*(Decks|덱)/ }).first()
  if ((await decksHeader.count()) && (await decksHeader.getAttribute('aria-expanded')) === 'false') await decksHeader.click()
  const option = page.getByRole('option', { name: new RegExp(name) })
  try {
    await option.click({ timeout: 3000 })
  } catch {
    await decksHeader.click()
    await option.click()
  }
  // Slides section opens and thumbnails render.
  await expect(page.locator('#slides-body')).toBeVisible()
}
