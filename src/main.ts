import './style.css';
import content from './site-content.json';
import { buildConsultationEmail } from './consultation-email.ts';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('The application mount point is missing.');

const escape = (value: string) => value.replace(/[&<>"']/g, character => {
  const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return entities[character] ?? character;
});
const e = escape;
const localMedia = (path: string) => {
  if (!/^\/assets\/[a-zA-Z0-9/_ .-]+$/.test(path) || path.includes('..')) {
    throw new Error(`Media must use a local /assets/ path: ${path}`);
  }
  return e(path);
};
const button = (gold = false) => `<button type="button" data-consult class="btn ${gold ? 'btn-accent' : 'btn-primary'} min-h-12 h-auto whitespace-normal px-6 py-3 text-sm">${e(content.consultation.cta)} <span aria-hidden="true">↗</span></button>`;
const logo = () => `<a href="#home" aria-label="${e(content.brand.name)} ${e(content.brand.subtitle)} home" data-brand-logo data-loaded="false" class="group flex shrink-0 items-center gap-2 text-navy sm:gap-3">
  <span class="relative size-10 shrink-0 sm:size-12">
    <img src="/assets/logo-border.png" alt="" class="absolute inset-0 size-full -translate-y-1 scale-95 opacity-0 transition duration-700 ease-out group-data-[loaded=true]:translate-y-0 group-data-[loaded=true]:scale-100 group-data-[loaded=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none">
    <img src="/assets/logo-tree.png" alt="" class="absolute inset-0 size-full translate-y-2 scale-75 opacity-0 transition duration-700 ease-out delay-75 group-data-[loaded=true]:translate-y-0 group-data-[loaded=true]:scale-100 group-data-[loaded=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none">
  </span>
  <img src="/assets/logo-wordmark.png" alt="" class="h-10 w-24 shrink-0 translate-y-2 object-contain opacity-0 transition duration-500 ease-out delay-150 group-data-[loaded=true]:translate-y-0 group-data-[loaded=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none sm:h-12 sm:w-40">
</a>`;
const wheelPositions = [
  'md:left-[41%] md:top-0',
  'md:right-[3%] md:top-[19%]',
  'md:right-0 md:top-[57%]',
  'md:right-[12%] md:bottom-0',
  'md:left-[12%] md:bottom-0',
  'md:left-0 md:top-[57%]',
  'md:left-[3%] md:top-[19%]',
];
const renderSocial = (links: readonly { label: string; url: string; icon: string }[]) => links.map(link => {
  if (!link.url.startsWith('https://')) throw new Error('Social links must use HTTPS.');
  return `<a class="link inline-flex items-center gap-2 underline-offset-4" href="${e(link.url)}" target="_blank" rel="noopener noreferrer"><img src="${localMedia(link.icon)}" alt="" class="size-4"> ${e(link.label)}</a>`;
}).join('');
const renderDisclaimer = () => content.footer.disclaimer.map(paragraph => `<p>${paragraph.map(part => {
  if (!('href' in part)) return e(part.text);
  if (typeof part.href !== 'string' || !part.href.startsWith('https://')) throw new Error('Disclaimer links must use HTTPS.');
  return `<a class="underline underline-offset-2" href="${e(part.href)}" target="_blank" rel="noopener noreferrer">${e(part.text)}</a>`;
}).join('')}</p>`).join('');
const consultationExpectations = () => `<h3 class="font-serif text-2xl">${e(content.consultation.expectationsTitle)}</h3>
  <ol class="mt-5 list-decimal space-y-3 pl-5 text-sm leading-6">${content.consultation.expectations.map(item => `<li>${e(item)}</li>`).join('')}</ol>
  <p class="mt-5 font-semibold">${e(content.consultation.reassurance)}</p>
  <p class="mt-3 text-xs leading-5">${e(content.consultation.placeholderNote)}</p>`;
const strategyVideos = content.strategy.videos.filter(video => video.src);

app.innerHTML = `
  <a href="#main" class="btn btn-primary fixed -top-24 left-4 z-50 focus:top-4">Skip to Content</a>
  <header class="sticky top-0 z-30 border-b border-navy/20 bg-mist">
    <div class="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-2 px-3 py-4 sm:gap-4 sm:px-5 lg:px-12">
      ${logo()}
      <nav aria-label="Main Navigation" class="order-3 flex w-full justify-center gap-6 md:order-none md:w-auto lg:gap-10">
        <details class="dropdown">
          <summary class="cursor-pointer py-2 text-sm font-semibold">About Us <span aria-hidden="true" class="ml-2">⌄</span></summary>
          <ul class="menu dropdown-content z-40 mt-3 w-56 rounded-box bg-paper p-2 text-navy shadow-xl">
            ${content.navigation.about.map(label => label === 'Who We Serve' || label === 'Our Process' || label === 'Our Team'
              ? `<li><a href="#${label === 'Who We Serve' ? 'who-we-serve' : label === 'Our Process' ? 'principles' : 'team'}">${e(label)}</a></li>`
              : `<li><button data-information="${e(label)}">${e(label)}</button></li>`).join('')}
          </ul>
        </details>
        <details class="dropdown dropdown-end">
          <summary class="cursor-pointer py-2 text-sm font-semibold">${e(content.navigation.workLabel)} <span aria-hidden="true" class="ml-2">⌄</span></summary>
          <ul class="menu dropdown-content z-40 mt-3 w-56 rounded-box bg-paper p-2 text-navy shadow-xl">
            ${content.categories.map((category, index) => `<li><button data-category="${index}">${e(category.name)}</button></li>`).join('')}
          </ul>
        </details>
      </nav>
      <div class="hidden sm:block">${button()}</div>
      <button type="button" data-consult class="btn btn-primary h-auto min-h-11 w-32 whitespace-normal px-3 py-2 text-xs sm:hidden">${e(content.consultation.cta)} <span aria-hidden="true">↗</span></button>
    </div>
  </header>
  <main id="main">
    <section id="home" aria-labelledby="hero-title" class="relative isolate flex min-h-[85svh] scroll-mt-32 items-center overflow-hidden bg-navy text-white [clip-path:inset(0)]">
      <div class="pointer-events-none absolute inset-0 -z-20 overflow-hidden motion-safe:md:fixed">
        <img src="${localMedia(content.hero.poster)}" alt="" class="h-full w-full object-cover">
        ${content.hero.video ? `<video id="ocean-film" muted loop playsinline preload="metadata" poster="${localMedia(content.hero.poster)}" aria-hidden="true" class="absolute inset-0 h-full w-full object-cover"><source src="${localMedia(content.hero.video)}"></video>` : ''}
      </div>
      <div class="absolute inset-0 -z-10 bg-navy/80"></div>
      <div class="mx-auto w-full max-w-screen-2xl px-6 py-28 md:px-16 lg:py-36">
        <p class="mb-8 text-xs font-semibold uppercase tracking-[0.25em] text-gold">${e(content.hero.eyebrow)}</p>
        <h1 id="hero-title" class="max-w-5xl font-serif text-4xl leading-tight sm:text-5xl lg:text-7xl">${e(content.hero.title)}</h1>
        <p class="mt-7 max-w-2xl text-lg leading-8 sm:text-xl">${e(content.hero.supporting)}</p>
        <h2 class="mt-8 font-serif text-xl sm:text-2xl">${e(content.hero.subtitle)}</h2>
        <div class="mt-10">${button(true)}</div>
        <p class="mt-4 text-sm">${e(content.consultation.reassurance)}</p>
        <a href="#system" class="mt-16 inline-flex items-center gap-4 text-xs font-semibold uppercase tracking-widest">Explore the Full Picture <span aria-hidden="true">↓</span></a>
      </div>
      <p id="hero-media-note" role="status" class="absolute bottom-5 right-6 max-w-64 text-right text-xs text-white">${e(content.hero.mediaNote)}</p>
    </section>

    ${strategyVideos.length > 1 ? `<section id="strategy" aria-labelledby="strategy-title" class="scroll-mt-40 bg-mist px-6 py-20 text-navy lg:px-16 lg:py-28">
      <div class="mx-auto max-w-6xl text-center">
        <h2 id="strategy-title" class="mx-auto max-w-4xl font-serif text-4xl leading-tight lg:text-5xl"><em class="text-gold [-webkit-text-stroke:2px_var(--color-navy)] [paint-order:stroke_fill]">${e(content.strategy.emphasis)}</em> ${e(content.strategy.title)}</h2>
        <p class="mt-7 text-lg">${e(content.strategy.intro)}</p>
        <div class="mt-14 grid gap-8 text-left ${strategyVideos.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}">
          ${strategyVideos.map((video, index) => `
            <article class="group">
              <div class="relative overflow-hidden rounded-sm bg-navy">
                <video controls playsinline preload="none" poster="${localMedia(video.poster)}" aria-label="${e(video.title)}" class="aspect-video w-full"><source src="${localMedia(video.src)}"></video>
              </div>
              <div class="mt-5 flex items-baseline gap-3"><span class="text-xs font-semibold">0${index + 1}</span><h3 class="font-serif text-2xl">${e(video.title)}</h3></div>
              <p class="mt-3 max-w-sm text-sm leading-relaxed">${e(video.subtitle)}</p>
              <p class="mt-5 border-t border-navy/30 pt-3 text-xs font-semibold uppercase tracking-widest">The White Board Series</p>
            </article>`).join('')}
        </div>
      </div>
    </section>` : ''}

    <section id="principles" aria-labelledby="principles-title" class="grid scroll-mt-40 bg-navy text-white md:grid-cols-[35fr_65fr]">
      <img src="${localMedia(content.principles.image)}" alt="${e(content.principles.imageAlt)}" loading="lazy" class="h-full max-h-[38rem] min-h-80 w-full object-cover object-top md:max-h-none">
      <div class="self-center px-6 py-20 md:px-12 lg:px-20 lg:py-28">
        <p class="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">${e(content.principles.eyebrow)}</p>
        <h2 id="principles-title" class="max-w-3xl font-serif text-4xl leading-tight lg:text-5xl">${e(content.principles.title)}</h2>
        <ol class="mt-10 grid gap-x-8 sm:grid-cols-2">
          ${content.principles.items.map((item, index) => `<li class="flex gap-4 border-t border-white/30 py-5"><span class="text-sm text-gold">0${index + 1}</span><div><h3 class="font-serif text-xl">${e(item.title)}</h3><p class="mt-3 text-sm leading-6">${e(item.body)}</p></div></li>`).join('')}
        </ol>
        <p class="mt-5 text-xs leading-5">${e(content.principles.placeholderNote)}</p>
      </div>
    </section>

    <section id="system" aria-labelledby="system-title" class="scroll-mt-40 bg-mist px-6 py-20 text-navy lg:px-12 lg:py-28">
      <div class="mx-auto grid max-w-[100rem] items-center gap-8 xl:grid-cols-[35fr_65fr]">
        <div class="max-w-xl lg:pl-5 xl:self-start xl:pt-16">
          <p class="mb-5 text-xs font-semibold uppercase tracking-[0.2em]">${e(content.system.eyebrow)}</p>
          <h2 id="system-title" class="font-serif text-4xl leading-tight lg:text-5xl">${e(content.system.title)}</h2>
          <p class="mt-7 text-base leading-8">${e(content.system.body)}</p>
        </div>
        <div id="planning-wheel" aria-label="Financial Planning Categories" class="relative mx-auto grid w-full max-w-[52rem] grid-cols-2 gap-4 md:block md:aspect-square">
          <div aria-hidden="true" class="pointer-events-none absolute inset-16 hidden rounded-full border border-navy/40 md:block"></div>
          <div class="z-10 col-span-2 flex w-full max-w-md flex-col items-center justify-self-center text-center md:absolute md:inset-x-[22%] md:top-[22%] md:w-[56%] md:max-w-none">
            <div id="planning-detail" role="region" aria-labelledby="planning-title" aria-live="polite" aria-atomic="true" class="flex aspect-square w-full flex-col items-center justify-center rounded-full border-2 border-gold bg-white p-6 text-navy md:p-8">
              <h3 id="planning-title" class="font-serif text-2xl lg:text-3xl">${e(content.system.center)}</h3>
              <p id="planning-description" class="mt-4 max-w-72 text-sm leading-6">${e(content.system.hint)}</p>
            </div>
            <button type="button" id="planning-ask" data-consult class="btn btn-primary mt-4 h-auto min-h-12 whitespace-normal border-2 border-gold px-6 py-3 text-sm hover:border-gold">${e(content.consultation.cta)} <span aria-hidden="true">↗</span></button>
          </div>
          ${content.categories.map((category, index) => `<button type="button" data-category="${index}" aria-controls="planning-detail" aria-pressed="false" class="btn btn-primary z-10 aspect-square h-auto min-h-0 w-full max-w-40 self-center justify-self-center whitespace-normal rounded-full border-2 border-gold p-3 text-center text-xs hover:border-gold aria-pressed:bg-gold aria-pressed:text-navy md:absolute md:w-[18%] md:max-w-none ${wheelPositions[index] ?? ''}">${e(category.name)}</button>`).join('')}
        </div>
      </div>
    </section>

    <section id="who-we-serve" aria-labelledby="audiences-title" class="scroll-mt-40 bg-mist px-6 pb-20 text-navy lg:px-16 lg:pb-28">
      <div class="mx-auto max-w-6xl">
        <h2 id="audiences-title" class="font-serif text-4xl lg:text-5xl">${e(content.audiences.title)}</h2>
        <p class="mt-5 max-w-2xl leading-7">${e(content.audiences.intro)}</p>
        <div class="mt-10 grid gap-8 md:grid-cols-3">
          ${content.audiences.items.map(item => `<article class="border-t-2 border-gold pt-6"><h3 class="font-serif text-2xl">${e(item.title)}</h3><p class="mt-4 leading-7">${e(item.body)}</p></article>`).join('')}
        </div>
      </div>
    </section>

    <section id="team" aria-labelledby="team-title" class="scroll-mt-40 bg-navy px-6 py-20 text-white lg:px-16 lg:py-28">
      <div class="mx-auto max-w-6xl">
        <h2 id="team-title" class="max-w-3xl font-serif text-4xl leading-tight lg:text-5xl">${e(content.team.title)}</h2>
        <p class="mt-5 max-w-2xl leading-7">${e(content.team.intro)}</p>
        <div class="mt-12 grid gap-8 lg:grid-cols-2">
          ${content.team.members.map(member => `
            <article class="overflow-hidden rounded-box bg-paper text-navy">
              <img src="${localMedia(member.image)}" alt="${e(member.imageAlt)}" loading="lazy" class="aspect-[2/3] w-full object-cover object-top">
              <div class="bg-paper p-6 sm:p-8">
                <h3 class="font-serif text-2xl">${e(member.name)}${member.credentials ? ` ${e(member.credentials)}` : ''}</h3>
                ${member.cfpId ? `<p class="mt-2 text-sm">CFP ID: ${e(member.cfpId)}</p>` : ''}
                <p class="mt-2 font-semibold">${e(member.role)}</p>
                <p class="mt-5 leading-7">${e(member.bio)}</p>
                ${member.certificate ? `<details class="mt-6 border-t border-navy/20 pt-4">
                  <summary class="cursor-pointer font-semibold">${e(content.team.certificateLabel)}</summary>
                  <img src="${localMedia(member.certificate)}" alt="${e(member.certificateAlt)}" loading="lazy" class="mt-4 max-h-96 w-full object-contain">
                </details>` : ''}
              </div>
            </article>`).join('')}
        </div>
      </div>
    </section>

    <section id="consultation-invitation" aria-labelledby="closing-title" class="relative isolate scroll-mt-40 overflow-hidden bg-paper px-6 py-28 text-navy lg:py-40">
      <img src="${localMedia(content.closing.image)}" alt="${e(content.closing.imageAlt)}" loading="lazy" class="absolute inset-0 -z-20 h-full w-full object-cover">
      <div class="absolute inset-0 -z-10 bg-paper/80"></div>
      <div class="mx-auto max-w-3xl text-center">
        <h2 id="closing-title" class="font-serif text-4xl leading-tight lg:text-6xl">${e(content.closing.title)}</h2>
        <div class="mx-auto mt-10 max-w-xl rounded-box bg-white p-6 text-left sm:p-8">${consultationExpectations()}</div>
        <div class="mt-10">${button()}</div>
      </div>
    </section>
  </main>

  <footer id="contact" class="scroll-mt-40 bg-mist px-6 py-14 text-navy lg:px-16">
    <div class="mx-auto max-w-6xl">
      <div class="grid gap-10 border-b border-navy/30 pb-12 md:grid-cols-2 lg:grid-cols-3">
        <div>${logo()}<p class="mt-6 max-w-64 text-sm leading-6">${e(content.footer.tagline)}</p></div>
        <div><h2 class="text-sm font-semibold">Connect With Us</h2><a class="mt-5 block break-words text-sm underline underline-offset-4" href="mailto:${e(content.brand.email)}">${e(content.brand.email)}</a><address class="mt-3 text-sm not-italic">${e(content.brand.address)}</address><div class="mt-6">${button()}</div></div>
        <div><h2 class="text-sm font-semibold">Follow Along</h2><div class="mt-5 flex flex-col gap-3 text-sm">${content.footer.socialLinks.length ? renderSocial(content.footer.socialLinks) : `<p class="leading-6">${e(content.footer.socialPending)}</p>`}</div></div>
      </div>
      <h2 class="mt-8 text-xs font-semibold uppercase tracking-widest">Disclaimer</h2>
      <div class="mt-3 max-w-6xl space-y-3 text-[11px] leading-5">${renderDisclaimer()}</div>
      <p class="mt-6 text-xs">© ${new Date().getFullYear()} ${e(content.brand.name)} ${e(content.brand.subtitle)}</p>
    </div>
  </footer>

  <dialog id="consultation" aria-labelledby="consultation-title" aria-describedby="consultation-help" class="modal">
    <div class="modal-box max-w-lg bg-paper text-navy">
      <form method="dialog"><button class="btn btn-circle btn-ghost btn-sm absolute right-3 top-3" aria-label="Close Consultation Dialog">✕</button></form>
      <p class="mb-3 text-xs font-semibold uppercase tracking-widest">${e(content.brand.name)}</p>
      <h2 id="consultation-title" class="pr-6 font-serif text-3xl">${e(content.consultation.title)}</h2>
      <p id="consultation-help" class="mt-4 text-sm leading-6">${e(content.consultation.help)}</p>
      <div class="mt-6 border-y border-navy/20 py-5">${consultationExpectations()}</div>
      <form id="consultation-form" class="mt-6 grid gap-4">
        <label class="grid gap-2 text-sm font-semibold" for="consult-name">Full Name<input id="consult-name" name="name" autocomplete="name" required maxlength="100" class="input input-bordered w-full border-navy/50 bg-white text-navy"></label>
        <label class="grid gap-2 text-sm font-semibold" for="consult-email">Email Address<input id="consult-email" name="email" type="email" autocomplete="email" required maxlength="254" class="input input-bordered w-full border-navy/50 bg-white text-navy"></label>
        <label class="grid gap-2 text-sm font-semibold" for="consult-topic">Area of Interest<select id="consult-topic" name="topic" class="select select-bordered w-full border-navy/50 bg-white text-navy"><option>A Complete Financial Plan</option>${content.categories.map(category => `<option>${e(category.name)}</option>`).join('')}</select></label>
        <label class="grid gap-2 text-sm font-semibold" for="consult-message">Anything Else? (Optional)<textarea id="consult-message" name="message" rows="3" maxlength="400" class="textarea textarea-bordered w-full border-navy/50 bg-white text-navy"></textarea></label>
        <button type="submit" class="btn btn-primary mt-2">Open Email Draft <span aria-hidden="true">↗</span></button>
        <p id="email-status" role="status" class="text-sm leading-6"></p>
        <a id="email-fallback" class="hidden break-words text-sm underline" href="mailto:${e(content.brand.email)}">Email ${e(content.brand.email)} Directly</a>
      </form>
    </div>
    <form method="dialog" class="modal-backdrop"><button>Close</button></form>
  </dialog>
  <dialog id="information" aria-labelledby="information-title" class="modal">
    <div class="modal-box bg-paper text-navy">
      <form method="dialog"><button class="btn btn-circle btn-ghost btn-sm absolute right-3 top-3" aria-label="Close Information Dialog">✕</button></form>
      <h2 id="information-title" class="pr-6 font-serif text-3xl"></h2>
      <p id="information-body" class="mt-5 leading-7"></p>
      <div class="mt-8">${button()}</div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>Close</button></form>
  </dialog>`;

function requiredElement<T extends Element>(selector: string, constructor: { new (...args: never[]): T }): T {
  const element = document.querySelector(selector);
  if (!(element instanceof constructor)) throw new Error(`Missing required element: ${selector}`);
  return element;
}
const consultation = requiredElement('#consultation', HTMLDialogElement);
const information = requiredElement('#information', HTMLDialogElement);
const form = requiredElement('#consultation-form', HTMLFormElement);
const status = requiredElement('#email-status', HTMLParagraphElement);
const fallback = requiredElement('#email-fallback', HTMLAnchorElement);
const closeMenus = () => document.querySelectorAll<HTMLDetailsElement>('nav details').forEach(menu => { menu.open = false; });
let selectedCategory: number | undefined;

document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  if (event.target.closest('nav a[href^="#"]')) closeMenus();
  const target = event.target.closest<HTMLButtonElement>('button');
  if (!event.target.closest('nav details')) closeMenus();
  if (!target) return;
  if (target.hasAttribute('data-consult')) {
    const topic = requiredElement('#consult-topic', HTMLSelectElement);
    topic.value = target.id === 'planning-ask' && selectedCategory !== undefined
      ? content.categories[selectedCategory]!.name
      : 'A Complete Financial Plan';
    information.close();
    closeMenus();
    consultation.showModal();
    return;
  }
  const categoryIndex = target.dataset.category;
  const infoKey = target.dataset.information;
  let title: string | undefined;
  let body: string | undefined;
  if (categoryIndex !== undefined) {
    const index = Number(categoryIndex);
    const category = content.categories[index];
    if (!category) throw new Error(`Unknown planning category: ${categoryIndex}`);
    selectedCategory = index;
    requiredElement('#planning-title', HTMLHeadingElement).textContent = category.name;
    requiredElement('#planning-description', HTMLParagraphElement).textContent = category.description;
    document.querySelectorAll<HTMLButtonElement>('#planning-wheel [data-category]').forEach(control => {
      control.setAttribute('aria-pressed', String(control.dataset.category === categoryIndex));
    });
    closeMenus();
    if (target.closest('nav')) {
      requiredElement('#system', HTMLElement).scrollIntoView({ behavior: 'instant', block: 'start' });
      document.querySelector<HTMLButtonElement>(`#planning-wheel [data-category="${index}"]`)?.focus({ preventScroll: true });
    }
    return;
  } else if (infoKey && Object.hasOwn(content.information, infoKey)) {
    title = infoKey;
    body = content.information[infoKey as keyof typeof content.information];
  }
  if (title && body) {
    requiredElement('#information-title', HTMLHeadingElement).textContent = title;
    requiredElement('#information-body', HTMLParagraphElement).textContent = body;
    closeMenus();
    information.showModal();
  }
});
document.querySelectorAll<HTMLDetailsElement>('nav details').forEach(menu => {
  menu.addEventListener('toggle', () => {
    if (menu.open) document.querySelectorAll<HTMLDetailsElement>('nav details').forEach(other => {
      if (other !== menu) other.open = false;
    });
  });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeMenus();
    if (consultation.open) consultation.close();
    if (information.open) information.close();
  }
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const name = String(data.get('name') ?? '').trim();
  if (!name) {
    requiredElement('#consult-name', HTMLInputElement).setCustomValidity('Please enter your name.');
    form.reportValidity();
    return;
  }
  const href = buildConsultationEmail(content.brand.email, {
    name,
    email: String(data.get('email') ?? ''),
    topic: String(data.get('topic') ?? ''),
    message: String(data.get('message') ?? ''),
  });
  fallback.href = href;
  fallback.classList.remove('hidden');
  status.textContent = 'Your email app was requested. This is a draft, not a sent message. If no app opened, use the email link below or copy the contact address.';
  window.location.href = href;
});
requiredElement('#consult-name', HTMLInputElement).addEventListener('input', event => {
  if (event.target instanceof HTMLInputElement) event.target.setCustomValidity('');
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) film?.pause();
  else if (film) void playOcean();
});
const brandLogos = document.querySelectorAll<HTMLAnchorElement>('[data-brand-logo]');
if (reducedMotion.matches) {
  brandLogos.forEach(brandLogo => { brandLogo.dataset.loaded = 'true'; });
} else {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      brandLogos.forEach(brandLogo => { brandLogo.dataset.loaded = 'true'; });
    });
  });
}
const film = document.querySelector<HTMLVideoElement>('#ocean-film');
const mediaNote = requiredElement('#hero-media-note', HTMLParagraphElement);
async function playOcean() {
  if (!film) return;
  try {
    await film.play();
    if (reducedMotion.matches) {
      film.pause();
      return;
    }
    mediaNote.textContent = '';
  } catch (error) {
    film.pause();
    mediaNote.textContent = 'The ocean film could not play. Showing the local illustration.';
    console.error('Ocean film playback failed.', error);
  }
}
if (film) {
  film.addEventListener('error', () => {
    film.pause();
    mediaNote.textContent = 'The ocean film could not load. Showing the local illustration.';
  }, true);
  if (!reducedMotion.matches) void playOcean();
}
