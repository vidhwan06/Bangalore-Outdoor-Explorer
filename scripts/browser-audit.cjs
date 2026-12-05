/*
 * Lightweight runtime audit for the locally running BOE application.
 * Run from the repository root: node scripts/browser-audit.cjs
 * Requires Playwright to be available to Node (no installation is performed).
 */
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const BASE_URL = process.env.BOE_AUDIT_URL || 'http://localhost:3000';
const OUT_DIR = path.resolve('browser-audit');
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];
const startedAt = new Date().toISOString();
const report = {
  startedAt,
  baseUrl: BASE_URL,
  browser: 'Chromium',
  viewports: VIEWPORTS,
  pages: [],
  functionalScenarios: [],
  issues: [],
  execution: { status: 'running' },
};

function recordScenario(name, status, details = {}) {
  report.functionalScenarios.push({ name, status, ...details });
}

async function attachPageDiagnostics(page, viewportName) {
  const diagnostics = {
    viewport: viewportName,
    console: [],
    pageErrors: [],
    failedRequests: [],
    httpErrors: [],
  };
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      diagnostics.console.push({ type: message.type(), text: message.text(), url: message.location().url });
    }
  });
  page.on('pageerror', (error) => diagnostics.pageErrors.push({ message: error.message, stack: error.stack }));
  page.on('requestfailed', (request) => diagnostics.failedRequests.push({
    url: request.url(),
    method: request.method(),
    failure: request.failure()?.errorText || 'unknown',
  }));
  page.on('response', (response) => {
    if (response.status() >= 400) {
      diagnostics.httpErrors.push({ url: response.url(), status: response.status() });
    }
  });
  return diagnostics;
}

async function inspectPage(page, name, diagnostics) {
  const inspection = await page.evaluate(() => {
    const brokenImages = [...document.images]
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => ({ src: image.currentSrc || image.src, alt: image.alt }));
    const links = [...document.querySelectorAll('a[href]')].map((anchor) => ({
      text: (anchor.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 100),
      href: anchor.href,
      target: anchor.target,
    }));
    const fontStatuses = [...document.fonts].map((font) => ({ family: font.family, status: font.status }));
    const iconText = [...document.querySelectorAll('.material-symbols-outlined')].map((node) => ({
      text: (node.textContent || '').trim(),
      fontFamily: getComputedStyle(node).fontFamily,
      rect: (() => { const r = node.getBoundingClientRect(); return { x:r.x, y:r.y, width:r.width, height:r.height }; })(),
    }));
    const overflow = {
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
      horizontal: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
    const clippedOrOverlapping = [];
    for (const element of document.querySelectorAll('button, input, select, a[role="button"]')) {
      const r = element.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const style = getComputedStyle(element);
      const text = (element.innerText || element.getAttribute('aria-label') || '').trim();
      if (r.left < 0 || r.right > document.documentElement.clientWidth || r.top < 0 || r.bottom > innerHeight) {
        clippedOrOverlapping.push({ text: text.slice(0, 80), issue: 'outside viewport', rect: { x:r.x,y:r.y,width:r.width,height:r.height } });
      }
      if (style.overflow === 'hidden' && element.scrollWidth > element.clientWidth) {
        clippedOrOverlapping.push({ text: text.slice(0, 80), issue: 'content clipped', rect: { x:r.x,y:r.y,width:r.width,height:r.height } });
      }
    }
    const controls = [...document.querySelectorAll('input, select, button')].map((element) => ({
      tag: element.tagName.toLowerCase(),
      label: element.getAttribute('aria-label') || element.labels?.[0]?.innerText || element.innerText || '',
      type: element.getAttribute('type'),
      value: element.value,
      rect: (() => { const r = element.getBoundingClientRect(); return { x:r.x,y:r.y,width:r.width,height:r.height }; })(),
    }));
    return {
      title: document.title,
      url: location.href,
      headings: [...document.querySelectorAll('h1,h2,h3')].map((h) => h.innerText.trim()),
      brokenImages,
      links,
      fontStatuses,
      iconText,
      overflow,
      clippedOrOverlapping,
      controls,
      mapElements: [...document.querySelectorAll('.leaflet-container, [aria-label="Map"]')].map((el) => ({
        className: el.className?.toString(),
        rect: (() => { const r = el.getBoundingClientRect(); return { x:r.x,y:r.y,width:r.width,height:r.height }; })(),
        markerCount: el.querySelectorAll('.leaflet-marker-icon').length,
      })),
    };
  });
  const entry = { name, ...inspection, diagnostics };
  report.pages.push(entry);
  return entry;
}

async function goAndCapture(page, name, viewportName, diagnostics) {
  let navigationError = null;
  try {
    await page.goto(`${BASE_URL}${name}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1200);
  } catch (error) {
    navigationError = error.message;
  }
  const entry = await inspectPage(page, name, diagnostics);
  entry.navigationError = navigationError;
  const safe = name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
  await page.screenshot({ path: path.join(OUT_DIR, `${viewportName}-${safe}.png`), fullPage: true }).catch(() => {});
  return entry;
}

async function clickIfVisible(page, role, name) {
  const locator = page.getByRole(role, { name, exact: true }).first();
  if (await locator.count() && await locator.isVisible().catch(() => false)) {
    await locator.click({ timeout: 5000 });
    return true;
  }
  return false;
}

async function runFunctionalChecks(browser, viewport) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
  const page = await context.newPage();
  const diagnostics = await attachPageDiagnostics(page, viewport.name);
  const snapshotBefore = report.pages.length;
  try {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(800);
    const search = page.locator('input[name="q"]');
    if (await search.count()) {
      await search.fill('Nandi Hills');
      await search.press('Enter');
      await page.waitForURL(/\/explore/, { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const q = new URL(page.url()).searchParams.get('q');
      const inputQuery = await page.getByLabel('Search destinations').inputValue().catch(() => null);
      recordScenario(`${viewport.name}: homepage search Nandi Hills`, q === 'Nandi Hills' && inputQuery?.toLowerCase().includes('nandi'), {
        url: page.url(), queryParam: q, explorerInput: inputQuery,
      });

      const explorerSearch = page.getByLabel('Search destinations');
      if (await explorerSearch.count()) {
        await explorerSearch.fill('Skandagiri');
        await page.getByRole('button', { name: /search places/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        recordScenario(`${viewport.name}: search Skandagiri`, true, {
          query: await explorerSearch.inputValue().catch(() => null),
          resultHeadings: await page.locator('h2').allInnerTexts().catch(() => []),
        });
      } else {
        recordScenario(`${viewport.name}: search Skandagiri`, 'untested', { reason: 'Search destinations control not found' });
      }

      for (const [label, value] of [['Category', 'TREK'], ['Difficulty', '3'], ['Search radius', '50000']]) {
        const control = page.getByLabel(label);
        if (await control.count()) {
          await control.selectOption(value).catch(async () => control.fill(value).catch(() => {}));
          recordScenario(`${viewport.name}: set ${label}`, true, { value });
        } else {
          recordScenario(`${viewport.name}: set ${label}`, 'untested', { reason: 'Control not found' });
        }
      }
      await page.getByRole('button', { name: /search places/i }).click().catch(() => {});
      await page.waitForTimeout(1200);
      await inspectPage(page, `functional-explore-${viewport.name}`, diagnostics);

      const resultLink = page.locator('a[href^="/places/"]').first();
      if (await resultLink.count()) {
        const href = await resultLink.getAttribute('href');
        await resultLink.click().catch(() => {});
        await page.waitForTimeout(800);
        recordScenario(`${viewport.name}: open a destination detail`, page.url().includes('/places/'), { href, url: page.url() });
      } else {
        recordScenario(`${viewport.name}: open a destination detail`, 'untested', { reason: 'No place result link currently rendered' });
      }
    } else {
      recordScenario(`${viewport.name}: homepage search Nandi Hills`, 'failed', { reason: 'Homepage q input missing' });
    }

    for (const detailPath of ['/places/nandi-hills', '/places/nandi-hills-trek', '/places/skandagiri', '/places/savandurga']) {
      const response = await page.goto(`${BASE_URL}${detailPath}`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
      await page.waitForTimeout(600);
      recordScenario(`${viewport.name}: detail route ${detailPath}`, Boolean(response && response.status() < 400), {
        status: response?.status() ?? null,
        finalUrl: page.url(),
        headings: await page.locator('h1,h2').allInnerTexts().catch(() => []),
      });
      await inspectPage(page, detailPath, diagnostics);
    }

    await page.goto(`${BASE_URL}/explore`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(500);
    recordScenario(`${viewport.name}: navigation back to Explore`, new URL(page.url()).pathname === '/explore', { url: page.url() });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
    recordScenario(`${viewport.name}: navigation back to homepage`, new URL(page.url()).pathname === '/', { url: page.url() });
  } catch (error) {
    recordScenario(`${viewport.name}: functional audit`, 'failed', { error: error.message });
  } finally {
    await context.close();
  }
  return report.pages.slice(snapshotBefore);
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
      const page = await context.newPage();
      const diagnostics = await attachPageDiagnostics(page, viewport.name);
      for (const route of ['/', '/explore', '/places/nandi-hills', '/places/skandagiri', '/places/savandurga']) {
        await goAndCapture(page, route, viewport.name, diagnostics);
      }
      await context.close();
      await runFunctionalChecks(browser, viewport);
    }
  } finally {
    await browser.close();
  }

  const now = new Date();
  report.execution = {
    status: 'completed',
    finishedAt: now.toISOString(),
    durationSeconds: Math.round((now.getTime() - new Date(startedAt).getTime()) / 1000),
  };
  report.issues = report.pages.flatMap((page) => {
    const issues = [];
    if (page.overflow.horizontal) issues.push({ id: 'RUNTIME-OVERFLOW', severity: 'P2', page: page.name, evidence: page.overflow });
    if (page.brokenImages.length) issues.push({ id: 'RUNTIME-BROKEN-IMAGE', severity: 'P2', page: page.name, evidence: page.brokenImages });
    if (page.navigationError) issues.push({ id: 'RUNTIME-NAVIGATION', severity: 'P1', page: page.name, evidence: page.navigationError });
    if (page.diagnostics.pageErrors.length) issues.push({ id: 'RUNTIME-JS-EXCEPTION', severity: 'P1', page: page.name, evidence: page.diagnostics.pageErrors });
    if (page.diagnostics.httpErrors.length) issues.push({ id: 'RUNTIME-HTTP-ERROR', severity: 'P2', page: page.name, evidence: page.diagnostics.httpErrors });
    if (page.diagnostics.failedRequests.length) issues.push({ id: 'RUNTIME-REQUEST-FAILURE', severity: 'P2', page: page.name, evidence: page.diagnostics.failedRequests });
    if (page.clippedOrOverlapping.length) issues.push({ id: 'RUNTIME-CLIPPED-CONTROL', severity: 'P2', page: page.name, evidence: page.clippedOrOverlapping });
    return issues;
  });
  await fs.writeFile(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));
  const summary = {
    execution: report.execution,
    pageCount: report.pages.length,
    issueCount: report.issues.length,
    scenarioCount: report.functionalScenarios.length,
    scenarios: report.functionalScenarios,
    issueSummary: report.issues.map(({ id, severity, page }) => ({ id, severity, page })),
  };
  await fs.writeFile(path.join(OUT_DIR, 'summary.json'), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

main().catch(async (error) => {
  report.execution = { status: 'failed', finishedAt: new Date().toISOString(), error: error.message };
  await fs.mkdir(OUT_DIR, { recursive: true }).catch(() => {});
  await fs.writeFile(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2)).catch(() => {});
  console.error(`Browser audit could not start/complete: ${error.message}`);
  process.exitCode = 1;
});
