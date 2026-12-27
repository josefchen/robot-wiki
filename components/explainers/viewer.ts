import { explainerBrand as brand } from './brand';
import {
  EXPLAINER_ORDER,
  type ExplainerInstance,
  type ExplainerModule,
} from './catalog';
import { conceptText, EXPLAINER_WORDS, STEP_TITLES, stepPoster, type ExplainerId } from './words';

type Box = { x: number; y: number; w: number; h: number };
type KitStage = {
  clear: () => void;
  dispose: () => void;
  warm: () => Promise<void>;
  paused: boolean;
  moving: boolean;
  frames: number;
  subject: unknown[] | null;
  subjectBox: () => Box | null;
  stopCamera: () => void;
  exploded: { state: () => { id: string; name: string; explode: number }[] } | null;
};
type KitUI = { predictEl: HTMLElement; _pending: (() => void) | null; reset: () => void };

const GL_ATTRIBUTES: WebGLContextAttributes = { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true };
// How close to the viewport the stage must come before the 3D scene loads.
const NEAR_MARGIN_PX = 300;
const NO_WEBGL = 'This browser cannot show 3D. Each step below still explains the idea in words.';
const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Drives one explainer at a time inside `root`: the rail marks the open
 * scene, the step rail walks its steps, and the summary, self-check and
 * "How this was made" fold fill from the scene module. The hash names the
 * open scene so every explainer is deep-linkable.
 *
 * Until the 3D scene runs, the stage shows the explainer's poster and the
 * steps read as text. The scene, the 3D kit and the page's one WebGL context
 * load only once the stage comes near the viewport or the reader picks an
 * explainer, and under reduced motion only once the reader presses Start.
 *
 * Another page can embed one explainer (`embed`, home's featured scene). It
 * opens that explainer whatever the hash says, and waits for Start as under
 * reduced motion, so the embedding page loads no 3D kit before the reader
 * asks for it. Its header, pager and "How this was made" fold may be left
 * out of the markup.
 */
export type ExplainerEmbed = {
  scene: ExplainerId;
  /** What each still shows until the scene runs, in place of the steps (EXPLAINER_MOUNTS). */
  stills?: readonly string[];
};

export async function startExplainers(
  root: HTMLElement,
  embed?: ExplainerEmbed,
): Promise<() => void> {
  const $ = <T extends HTMLElement = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-x="${name}"]`)!;
  const optional = (name: string) => root.querySelector<HTMLElement>(`[data-x="${name}"]`);
  const guideHeading = embed ? null : optional('question');
  const stageEl = $('stage');
  const status = $('status');
  const poster = $<HTMLImageElement>('poster');
  const startBtn = $<HTMLButtonElement>('start');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stage: KitStage | null = null;
  let ui: KitUI | null = null;
  let stageReady: Promise<KitStage | null> | null = null;
  let webgl = true;
  let started = !reduce && !embed;
  let live = false;
  let openId: ExplainerId = EXPLAINER_ORDER[0].id;
  // The token of the open() call that is bringing its explainer to life, so it is not started twice.
  let mounting = -1;
  const nearViewport = () => {
    const r = stageEl.getBoundingClientRect();
    return r.bottom > -NEAR_MARGIN_PX && r.top < window.innerHeight + NEAR_MARGIN_PX;
  };
  let near = nearViewport();

  // The first call probes for WebGL with the canvas the renderer then uses, so the page never holds two contexts.
  function ensureStage() {
    stageReady ??= (async () => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', GL_ATTRIBUTES);
      if (!context) {
        webgl = false;
        return null;
      }
      const kit = await import('./kit.js');
      await nextTask();
      // Disposed while the kit loaded (a reader who left, or React's StrictMode remount): build nothing.
      if (closed) {
        context.getExtension('WEBGL_lose_context')?.loseContext();
        return null;
      }
      stage = new kit.Stage(stageEl, { brand, canvas, context, paused: true }) as KitStage;
      ui = new kit.TeachUI($('explainer'), { brand }) as unknown as KitUI;
      return stage;
    })().catch(() => {
      webgl = false;
      return null;
    });
    return stageReady;
  }

  function showPoster(show: boolean) {
    stageEl.dataset.mode = show ? 'poster' : 'live';
    startBtn.hidden = !show || !webgl || started;
  }
  const dots = $('dots');
  const prev = $<HTMLButtonElement>('prev');
  const next = $<HTMLButtonElement>('next');
  let inst: ExplainerInstance | null = null;
  let writtenSteps: readonly string[] = [];
  let cur = 0;
  let token = 0;
  let closed = false;
  let entering = false;

  function renderDots() {
    // Remounting the same scene after Start must preserve keyboard focus. Two
    // different lessons can have the same number of steps but different previews.
    if (dots.dataset.lesson === openId && dots.children.length === inst?.steps.length) return;
    dots.dataset.lesson = openId;
    const previews = dots.classList.contains('previews');
    dots.replaceChildren(
      ...(inst?.steps ?? []).map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        const title = STEP_TITLES[openId][i];
        if (previews) {
          const image = document.createElement('img');
          image.alt = '';
          image.src = stepPoster(openId, i);
          image.width = 320;
          image.height = 200;
          b.append(image, title);
          b.setAttribute('aria-label', `Step ${i + 1}, ${title}`);
        } else {
          b.textContent = String(i + 1);
          b.setAttribute('aria-label', `Step ${i + 1}`);
          b.setAttribute('aria-description', title);
          b.title = title;
        }
        b.setAttribute('aria-pressed', 'false');
        brand.selection(b);
        b.addEventListener('click', () => {
          void go(i);
          if (previews && stageEl.getBoundingClientRect().top < 0) {
            stageEl.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
        });
        return b;
      }),
    );
  }

  function setPoster(id: ExplainerId, step: number, text: string) {
    const src = stepPoster(id, step);
    // Reassigning an unchanged src can interrupt a pending decode during hydration.
    if (poster.getAttribute('src') !== src) poster.src = src;
    poster.alt = text;
  }

  function showStep(i: number, text: string, count: number) {
    cur = i;
    // The same still serves print, reduced motion before Start and the no-WebGL path.
    setPoster(openId, i, text);
    dots.querySelectorAll('button').forEach((b, k) => {
      b.setAttribute('aria-pressed', String(k === i));
      b.classList.toggle('done', k < i);
    });
    $('stepText').textContent = text;
    prev.disabled = i === 0;
    next.textContent = i === count - 1 ? 'Done' : 'Next';
    $('summary').hidden = i !== count - 1;
  }

  async function go(i: number) {
    if (mounting === token && !live) {
      // The written lesson stays usable while the scene loads. Open its latest step when ready.
      if (i >= 0 && i < writtenSteps.length) showStep(i, writtenSteps[i], writtenSteps.length);
      return;
    }
    if (!inst || i < 0 || i >= inst.steps.length) return;
    const my = ++token;
    await inst.steps[cur]?.leave?.();
    if (my !== token) return;
    if (ui) {
      ui.predictEl.hidden = true;
      ui.predictEl.replaceChildren();
      ui._pending = null;
    }
    showStep(i, inst.steps[i].text, inst.steps.length);
    if (stage) {
      stage.subject = null;
      stage.stopCamera();
    }
    entering = true;
    try {
      await inst.steps[i].enter?.();
    } catch (e) {
      console.error(e);
    }
    if (my === token) entering = false;
  }

  const onPrev = () => void go(cur - 1);
  const onNext = () => {
    if (live && ui?._pending) return ui._pending();
    if (cur < (inst?.steps.length ?? writtenSteps.length) - 1) void go(cur + 1);
    else $('summary').scrollIntoView({ block: 'nearest', behavior: reduce ? 'instant' : 'smooth' });
  };
  prev.addEventListener('click', onPrev);
  next.addEventListener('click', onNext);

  function pagerLink(entry: { id: string; label: string }, lab: string) {
    const a = document.createElement('a');
    a.href = `#${entry.id}`;
    brand.link(a);
    const span = document.createElement('span');
    span.className = 'lab';
    span.textContent = lab;
    a.append(span, entry.label);
    return a;
  }

  // The "How this was made" fold comes from the scene module, so in poster mode it loads when opened.
  // An embed in an article frame has no marked fold: there the fold is the details element around `how`.
  const howFold =
    root.querySelector<HTMLDetailsElement>('[data-explainer-fold="how"]') ??
    optional('how')?.closest('details') ??
    null;
  let howFor = '';
  async function fillHow(entry: (typeof EXPLAINER_ORDER)[number], mod?: ExplainerModule) {
    if (howFor === entry.id || !optional('how')) return;
    const loaded = mod ?? (await entry.load()).default;
    const how = optional('how');
    if (entry.id !== openId || !how) return;
    howFor = entry.id;
    how.innerHTML = embed ? (loaded.howInArticle ?? loaded.how) : loaded.how;
    how.querySelectorAll('a').forEach((a) => {
      brand.link(a);
      if (a.target === '_blank') a.rel = 'noopener noreferrer';
    });
  }
  const onHowToggle = () => {
    const entry = EXPLAINER_ORDER.find(({ id }) => id === openId);
    if (howFold?.open && entry) void fillHow(entry).catch(() => {});
  };
  howFold?.addEventListener('toggle', onHowToggle);

  // The list stays open until the viewer is ready. With no script the same
  // anchors go directly to the written versions, even on a narrow screen.
  const rail = root.querySelector<HTMLElement>('nav.rail');
  const picker = optional('lessonPicker');
  const closePicker = () => picker?.setAttribute('aria-expanded', 'false');
  const togglePicker = () => picker?.setAttribute('aria-expanded', String(picker.getAttribute('aria-expanded') !== 'true'));
  const onRailKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && picker?.getAttribute('aria-expanded') === 'true') {
      closePicker();
      picker.focus();
    }
  };
  const onRailClick = (event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        !(event.target instanceof Element) || !event.target.closest('[data-rail-id]') ||
        picker?.getAttribute('aria-expanded') !== 'true') return;
    closePicker();
    guideHeading?.focus({ preventScroll: true });
  };
  picker?.addEventListener('click', togglePicker);
  rail?.addEventListener('keydown', onRailKey);
  rail?.addEventListener('click', onRailClick);

  async function open(requested: string, at = 0) {
    const entry = EXPLAINER_ORDER.find(({ id }) => id === requested) ?? EXPLAINER_ORDER[0];
    const my = ++token;
    if (entry.id !== openId && reduce) started = false;
    openId = entry.id;
    const words = EXPLAINER_WORDS[entry.id];
    writtenSteps = embed?.stills ?? words.steps;
    cur = Math.min(at, writtenSteps.length - 1);
    const runs = webgl && started && near;
    if (runs) mounting = my;
    if (guideHeading) guideHeading.id = entry.id;
    root.querySelectorAll<HTMLElement>('[data-rail-id]').forEach((a) => {
      const current = a.dataset.railId === entry.id;
      a.toggleAttribute('data-current', current);
      if (current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    if (picker) {
      $('lessonName').textContent = entry.label;
      $('lessonCount').textContent = `${EXPLAINER_ORDER.indexOf(entry) + 1} of ${EXPLAINER_ORDER.length}`;
      picker.hidden = false;
    }
    const old = inst;
    inst = null;
    live = false;
    try {
      await old?.dispose?.();
    } catch {}
    stage?.clear();
    ui?.reset();
    setPoster(entry.id, cur, writtenSteps[cur]);
    if (howFor !== entry.id) optional('how')?.replaceChildren();
    showPoster(true);
    status.hidden = !runs;
    status.textContent = 'Loading…';
    const st = runs ? await ensureStage() : null;
    if (st) await nextTask();
    const mod: ExplainerModule | null = st ? (await entry.load()).default : null;
    if (my !== token || closed) return;
    if (!webgl) {
      status.hidden = false;
      status.textContent = NO_WEBGL;
    }
    const question = optional('question');
    if (question) question.textContent = words.question;
    $('sentence').textContent = words.takeaway;
    const concept = $('concept');
    const { term, href } = words.concept;
    const { before: lead, after: tail } = conceptText(words.concept);
    const link = document.createElement('a');
    link.href = href;
    link.textContent = term;
    brand.link(link);
    concept.replaceChildren(lead, link, `${tail}.`);
    $('checkQ').textContent = words.selfCheck.q;
    $('checkA').textContent = words.selfCheck.a;
    const armCalculation = optional('armCalculation');
    if (armCalculation) armCalculation.hidden = entry.id !== 'arm';
    if (mod || howFold?.open) void fillHow(entry, mod ?? undefined).catch(() => {});
    const idx = EXPLAINER_ORDER.indexOf(entry);
    const before = EXPLAINER_ORDER[idx - 1];
    const after = EXPLAINER_ORDER[idx + 1];
    optional('pagerPrev')?.replaceChildren(...(before ? [pagerLink(before, 'Previous')] : []));
    optional('pagerNext')?.replaceChildren(...(after ? [pagerLink(after, 'Next')] : []));
    if (!st || !mod || !ui) {
      inst = { steps: writtenSteps.map((text) => ({ text })) };
      renderDots();
      mounting = -1;
      return go(cur);
    }
    // The scene builds behind its poster without drawing, and its shaders compile before the first
    // frame. Each piece runs in its own task so mounting never holds the page for long.
    st.paused = true;
    try {
      await nextTask();
      inst = await mod.mount(st, ui, { inArticle: Boolean(embed) });
      await nextTask();
      if (my === token && !closed) await st.warm();
    } catch (e) {
      console.error(e);
      status.textContent = 'This scene could not load.';
      return;
    } finally {
      if (my === token) st.paused = false;
    }
    if (my !== token || closed) return;
    live = true;
    status.hidden = true;
    showPoster(false);
    renderDots();
    await go(Math.min(cur, inst.steps.length - 1));
  }

  // Bring the open explainer to life where the reader is, once it may run.
  const goLive = () => {
    if (!live && mounting !== token && webgl && started && near) void open(openId, cur);
  };
  const viewObserver = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      goLive();
    },
    { rootMargin: `${NEAR_MARGIN_PX}px 0px` },
  );
  viewObserver.observe(stageEl);
  const onStart = () => {
    started = true;
    near = true;
    goLive();
  };
  startBtn.addEventListener('click', onStart);

  const onHash = () => {
    const id = location.hash.slice(1);
    if (id && !EXPLAINER_ORDER.some(entry => entry.id === id)) return;
    near = true;
    void open(id);
    const explainer = $('explainer');
    const clearance = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (explainer.getBoundingClientRect().top < clearance) explainer.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  // Until the viewer starts, native fragments lead straight to the written lessons.
  // Once it takes over, the active viewer heading owns the same shareable address.
  const writtenHeadings = root.querySelectorAll<HTMLElement>('[data-explainer-text] > h4[id]');
  // Client navigation can install the fragment before these headings
  // exist. The browser then has a hash but no CSS :target.
  const initialTarget = [...writtenHeadings].find(heading => heading.id === location.hash.slice(1));
  const writtenFold = root.querySelector<HTMLDetailsElement>('[data-explainer-words] > details');
  const textWasOpen = writtenFold?.open;
  for (const heading of writtenHeadings) heading.removeAttribute('id');
  if (!embed) {
    window.addEventListener('hashchange', onHash);
    if (writtenFold && location.hash !== '#explainers-as-text') writtenFold.open = false;
    if (initialTarget && guideHeading && textWasOpen) {
      guideHeading.textContent = initialTarget.textContent;
      guideHeading.focus({ preventScroll: true });
      // Let the route finish positioning the fragment and the closed
      // text fold. Its old scroll offset can hide the question under the bar.
      const fragment = location.hash;
      requestAnimationFrame(() => {
        if (closed || location.hash !== fragment) return;
        const top = guideHeading.getBoundingClientRect().top;
        const clearance = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        if (top < clearance || top >= window.innerHeight) {
          guideHeading.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
    }
  }
  const hook = {
    go: (i: number) => go(i),
    start: onStart,
    get id() { return openId; },
    get steps() { return inst?.steps.length ?? 0; },
    get ready() { return inst !== null; },
    get live() { return live; },
    get busy() { return entering; },
    get moving() { return stage?.moving ?? false; },
    get frames() { return stage?.frames ?? 0; },
    get stage() { return stage; },
    get subject() { return stage?.subjectBox() ?? null; },
    get parts() { return stage?.exploded?.state() ?? null; },
  };
  (window as unknown as { __explainer?: typeof hook }).__explainer = hook;
  void open(embed?.scene ?? location.hash.slice(1));

  return () => {
    closed = true;
    token += 1;
    viewObserver.disconnect();
    picker?.removeEventListener('click', togglePicker);
    rail?.removeEventListener('keydown', onRailKey);
    rail?.removeEventListener('click', onRailClick);
    if (picker) picker.hidden = true;
    startBtn.removeEventListener('click', onStart);
    howFold?.removeEventListener('toggle', onHowToggle);
    window.removeEventListener('hashchange', onHash);
    guideHeading?.removeAttribute('id');
    if (writtenFold && textWasOpen !== undefined) writtenFold.open = textWasOpen;
    for (const heading of writtenHeadings) heading.id = heading.parentElement!.dataset.explainerText!;
    prev.removeEventListener('click', onPrev);
    next.removeEventListener('click', onNext);
    void Promise.resolve(inst?.dispose?.()).catch(() => {});
    if (stage) stage.dispose();
    else void stageReady?.then((pending) => pending?.dispose());
  };
}
