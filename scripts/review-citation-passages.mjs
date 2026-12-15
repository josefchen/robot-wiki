import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { publishedModules } from '../data/modules.ts';
import { startStaticExportServer } from '../tests/e2e/static-export-server.ts';

// Run in the browser. Each activation follows native links in the exported
// article. A matching ID can still be inside a hidden comparison column.
function followPassages(ids) {
  const findings = [];
  for (const id of ids) {
    const mark = document.getElementById('cite-' + id);
    const entry = document.getElementById('ref-' + id);
    const back = entry?.querySelector('[data-reference-passage]');
    if (mark?.getAttribute('href') !== '#ref-' + id || back?.getAttribute('href') !== '#cite-' + id) {
      findings.push({ id, problem: 'Missing passage or reference link' });
      continue;
    }
    mark.click();
    if (document.querySelector(':target') !== entry || document.activeElement !== entry || !back.getClientRects().length) {
      findings.push({ id, problem: 'The full reference did not receive focus or show the return link' });
      continue;
    }
    back.click();
    const box = mark.getBoundingClientRect();
    if (document.activeElement !== mark || !box.width || !box.height || box.bottom <= 0 || box.top >= innerHeight) {
      findings.push({ id, problem: 'The cited passage was hidden, outside the viewport or unfocused' });
    }
    const cell = mark.closest('td');
    const table = cell?.closest('[data-passage-columns] table');
    const header = table?.tHead?.rows[0]?.cells[cell.cellIndex];
    if (table) {
      const heading = header?.getBoundingClientRect();
      const siteHeader = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
      if (!heading?.height || heading.top < siteHeader - 1 || heading.bottom > innerHeight || box.bottom <= heading.bottom) {
        findings.push({ id, problem: 'The column heading or its cited value was obscured' });
      }
    }
  }
  return findings;
}

// A source beside a quiz answer is also a reading path. Open the native
// comparison with and without a prior choice. Keep the figure outside the
// text comparison because its readout can legitimately repeat a number.
export function checkAnswerComparisons() {
  const findings = [];
  const visible = node => Boolean(node?.getClientRects().length);
  const text = node => node.innerText.replace(/\s+/g, ' ').trim();
  const questions = document.querySelectorAll('section[data-self-check], section[data-predict]');
  for (const section of questions) {
    const fieldset = section.querySelector('fieldset');
    const id = fieldset?.querySelector('legend')?.textContent ?? 'Missing question';
    const issue = problem => findings.push({ id, problem });
    const summary = fieldset?.querySelector('details[data-reveal] > summary');
    const choices = [...(fieldset?.querySelectorAll('input[type=radio]') ?? [])];
    if (!summary || choices.length !== 3) {
      issue('Expected three choices and a native comparison');
      continue;
    }
    const reasons = [...fieldset.querySelectorAll('[data-reason]')];
    const feedback = () => [...fieldset.querySelectorAll('[data-native-choice-feedback], [data-choice-feedback]')]
      .filter(node => visible(node) && text(node));
    for (const choice of [null, ...choices]) {
      if (choice) choice.click();
      const selected = feedback();
      if (reasons.some(visible) || selected.length !== Number(Boolean(choice))) {
        issue('The closed question must explain only the selected answer');
      }
      // Ignore scrolling and shifts in figures above the question.
      const offset = () => summary.getBoundingClientRect().top - fieldset.getBoundingClientRect().top;
      const top = offset();
      summary.click();
      if (Math.abs(top - offset()) > 1) issue('The comparison control moved');
      if (feedback().length || reasons.filter(visible).length !== 3 ||
          reasons.filter(node => node.dataset.correct === 'true').length !== 1) {
        issue('Expected three explanations, one best answer and no repeated feedback');
      }
      // "Ten" and "0.25" can legitimately recur inside an explanation.
      const lines = fieldset.innerText.split(/\n+/).map(line => line.replace(/\s+/g, ' ').trim());
      for (const radio of choices) {
        const label = radio.labels[0];
        const reason = label?.nextElementSibling;
        if (!visible(label) || reason?.dataset.reason !== radio.value || !text(reason)) {
          issue('Explanation missing or beside the wrong answer for ' + radio.value);
          continue;
        }
        if (lines.filter(line => line === text(label)).length !== 1) issue('Repeated choice in comparison for ' + radio.value);
        for (const source of reason.querySelectorAll('a')) {
          if (!visible(source) || !source.hash || !document.getElementById(decodeURIComponent(source.hash.slice(1)))) {
            issue('Unreachable evidence for ' + radio.value);
          }
        }
      }
      summary.click();
      if (choice && (!choice.checked || feedback().length !== 1)) issue('Closing lost the choice or explanation');
    }
  }
  return { count: questions.length, findings };
}

async function readAtWidth(browser, origin, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, javaScriptEnabled: false, reducedMotion: 'reduce' });
  try {
    const routes = [];
    const findings = [];
    for (const { domain, slug } of publishedModules()) {
      const route = `/${domain}/${slug}/`;
      let page = await context.newPage();
      const response = await page.goto(origin + route);
      if (!response?.ok()) throw new Error(route + ' could not load');
      const ids = await page.locator('[data-reference-id][data-further-reading="false"]').evaluateAll(entries =>
        entries.map(entry => entry.dataset.referenceId));
      if (!ids.length) throw new Error(route + ' has no cited entries to check');
      const answers = await page.evaluate(checkAnswerComparisons);
      findings.push(...answers.findings.map(problem => ({ route, ...problem })));
      routes.push({ route, passages: ids.length, questions: answers.count });
      // A fresh document between groups keeps the browser from coalescing a
      // burst of fragment history writes into a different reading path.
      for (let start = 0; start < ids.length; start += 24) {
        if (start) {
          await page.close();
          page = await context.newPage();
          await page.goto(origin + route);
        }
        const problems = await page.evaluate(followPassages, ids.slice(start, start + 24));
        findings.push(...problems.map(problem => ({ route, ...problem })));
      }
      await page.close();
    }
    return { width, routes, passages: routes.reduce((count, row) => count + row.passages, 0),
      questions: routes.reduce((count, row) => count + row.questions, 0), findings };
  } finally {
    await context.close();
  }
}

export async function reviewCitationPassages(widths = [390, 1280]) {
  if (!existsSync('out/index.html')) return { status: 'unverified', detail: 'Static export missing' };
  const server = await startStaticExportServer('out');
  let browser;
  try {
    browser = await chromium.launch();
    const origin = `http://127.0.0.1:${server.port}`;
    return { status: 'checked', viewports: await Promise.all(widths.map(width => readAtWidth(browser, origin, width))) };
  } catch (error) {
    return { status: 'unverified', detail: error.message };
  } finally {
    await browser?.close();
    await server.stop();
  }
}
