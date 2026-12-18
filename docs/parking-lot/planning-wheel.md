# Planning Wheel Parking Lot

Parked 2026-12-18 at Mark's request. This is a reference snapshot, not an active site section. It depends on the site's Tailwind/DaisyUI theme, `content.categories`, HTML-escaping helper `e`, `requiredElement`, consultation dialog, and menu helpers. Reintegrate the click-handler branches with the host page rather than adding a second competing handler.

The category data remains in [site-content.json](../../src/site-content.json). The active system text has since changed; restore or adapt these original fields when reusing the wheel:

```json
{
  "eyebrow": "Every Decision, Connected",
  "title": "How our System leads to a Full Financial Plan.",
  "body": "More than a meeting: A system, a plan, a complete picture supporting your goals.",
  "center": "The Provident System",
  "hint": "Choose a category to explore how it fits into your financial picture."
}
```

## Layout

```ts
const wheelPositions = [
  'left-[24.544%] top-[24.544%]',
  'left-[75.456%] top-[24.544%]',
  'left-[24.544%] top-[75.456%]',
  'left-[75.456%] top-[75.456%]',
];
const planningHint = () => `<p class="flex min-h-full items-center justify-center text-center text-2xl leading-tight sm:text-[1.75rem]">${e(content.system.hint)}</p>`;

const planningWheel = `
  <section id="system" aria-labelledby="system-title" class="scroll-mt-40 bg-mist px-6 py-20 text-navy lg:px-12 lg:py-28">
    <div class="mx-auto max-w-[100rem]">
      <div class="text-center">
        <h2 id="system-title" class="font-serif text-4xl leading-tight lg:text-5xl">${e(content.system.title)}</h2>
        <p class="mt-4 text-xl font-semibold">${e(content.system.eyebrow)}</p>
        <p class="mt-3 text-base leading-8">${e(content.system.body)}</p>
      </div>
      <div class="mt-10">
        <div id="planning-wheel" aria-label="Financial Planning Categories" class="relative mx-auto w-full max-w-[52rem]">
          <div class="relative aspect-square w-full">
            <div data-wheel-ring aria-hidden="true" class="pointer-events-none absolute inset-[14%] rounded-full border border-navy/40"></div>
            ${content.categories.map((category, index) => `<button type="button" data-category="${index}" aria-controls="planning-detail" aria-pressed="false" class="btn btn-primary absolute z-10 aspect-square h-auto min-h-0 w-[31%] max-w-40 -translate-x-1/2 -translate-y-1/2 whitespace-normal rounded-full border-2 border-gold p-1 text-center text-[clamp(0.375rem,calc(4.5vw-0.25rem),1rem)] hover:border-gold aria-pressed:bg-gold aria-pressed:text-navy sm:p-3 sm:text-lg md:w-[20%] md:max-w-none lg:text-xl ${wheelPositions[index] ?? ''}">${e(category.name)}</button>`).join('')}
          </div>
          <div class="mx-auto flex w-full max-w-md flex-col items-center text-center md:absolute md:left-[29%] md:top-[29%] md:w-[42%] md:max-w-none">
            <div id="planning-detail" role="region" aria-labelledby="planning-title" aria-live="polite" aria-atomic="true" class="relative flex aspect-square min-h-0 w-full flex-col items-center rounded-full border-2 border-gold bg-white text-navy">
              <div class="mt-[1%] flex w-[56%] shrink-0 justify-center rounded-[50%] bg-navy py-2.5 text-white">
                <h3 id="planning-title" class="w-4/5 text-center font-serif text-base leading-tight sm:text-lg lg:text-xl">${e(content.system.center)}</h3>
              </div>
              <div id="planning-description" role="region" aria-label="Planning Details" tabindex="0" class="mt-2 mb-[10%] min-h-0 w-[106.6%] flex-1 overflow-y-auto overscroll-contain rounded-box border-2 border-gold bg-white p-3 text-left text-xs leading-5 text-navy ring-[0.4px] ring-gold sm:w-[130%] sm:text-sm md:mb-[16%] md:w-[219.5%]">
                ${planningHint()}
              </div>
            </div>
            <button type="button" id="planning-ask" data-consult class="btn btn-primary mt-4 h-auto min-h-12 whitespace-normal border-2 border-gold px-6 py-3 text-sm hover:border-gold md:px-3 md:text-xs">${e(content.consultation.cta)} <span aria-hidden="true">↗</span></button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
```

## Selection and consultation behavior

```ts
let selectedCategory: number | undefined;
const planningDescription = requiredElement('#planning-description', HTMLDivElement);
const renderPlanningDetails = (category: typeof content.categories[number]) => `
  <p class="mb-2 text-xs">Scroll to see more, if needed.</p>
  <h4 class="font-semibold">Characteristics</h4>
  ${category.characteristicsIntro ? `<p>${e(category.characteristicsIntro)}</p>` : ''}
  <ul class="list-disc pl-5">${category.characteristics.map(item => `<li>${e(item)}</li>`).join('')}</ul>
  <h4 class="mt-3 font-semibold">Frequency</h4>
  <p>${e(category.frequency)}</p>
  <h4 class="mt-3 font-semibold">Cost</h4>
  <p>${e(category.cost)}</p>`;
const resetPlanningSelection = () => {
  if (selectedCategory === undefined) return;
  selectedCategory = undefined;
  requiredElement('#planning-title', HTMLHeadingElement).textContent = content.system.center;
  planningDescription.innerHTML = planningHint();
  planningDescription.scrollTop = 0;
  document.querySelectorAll<HTMLButtonElement>('#planning-wheel [data-category]').forEach(control => {
    control.setAttribute('aria-pressed', 'false');
  });
};

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest('nav a[href^="#"]')) closeMenus();
  const target = event.target.closest<HTMLButtonElement>('button');
  if (target?.dataset.category === undefined && target?.id !== 'planning-ask' && !event.target.closest('#planning-description')) resetPlanningSelection();
  if (!event.target.closest('nav details')) closeMenus();
  if (!target) return;
  if (target.hasAttribute('data-consult')) {
    const topic = requiredElement('#consult-topic', HTMLSelectElement);
    topic.value = target.id === 'planning-ask' && selectedCategory !== undefined
      ? content.categories[selectedCategory]!.name
      : 'A Complete Financial Plan';
    resetPlanningSelection();
    information.close();
    closeMenus();
    consultation.showModal();
    return;
  }
  const categoryIndex = target.dataset.category;
  if (categoryIndex !== undefined) {
    const index = Number(categoryIndex);
    const category = content.categories[index];
    if (!category) throw new Error(`Unknown planning category: ${categoryIndex}`);
    if (selectedCategory === index && target.closest('#planning-wheel')) {
      resetPlanningSelection();
      return;
    }
    selectedCategory = index;
    requiredElement('#planning-title', HTMLHeadingElement).textContent = category.name;
    planningDescription.innerHTML = renderPlanningDetails(category);
    planningDescription.scrollTop = 0;
    document.querySelectorAll<HTMLButtonElement>('#planning-wheel [data-category]').forEach(control => {
      control.setAttribute('aria-pressed', String(control.dataset.category === categoryIndex));
    });
    closeMenus();
    if (target.closest('nav')) {
      requiredElement('#system', HTMLElement).scrollIntoView({ behavior: 'instant', block: 'start' });
      document.querySelector<HTMLButtonElement>(`#planning-wheel [data-category="${index}"]`)?.focus({ preventScroll: true });
    }
  }
});
```
