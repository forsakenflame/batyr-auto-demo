/* Пароль на вход в демо-сайт.
   Это «замок на двери», а не сейф: сайт статический (GitHub Pages), поэтому знающий человек может его обойти.
   Сам пароль здесь не хранится, только его отпечаток SHA-256. Сменить пароль:
     printf 'НОВЫЙ_ПАРОЛЬ' | shasum -a 256
   и вставить результат в HASH ниже (у всех, кто уже входил, сайт спросит новый пароль).
   Подключается в <head> до стилей, чтобы сайт не мелькал до ввода пароля. */
(() => {
  'use strict';
  const HASH = '5c505da502ecf790fd690a48dd5806acf511e3503fe433a920d0307daf0f43e3';
  const LS = 'ba:pass';
  const root = document.documentElement;
  let saved = '';
  try { saved = localStorage.getItem(LS) || ''; } catch (e) {}
  if (saved === HASH) return;

  root.classList.add('ra-locked');
  const css = document.createElement('style');
  css.textContent = `
    html.ra-locked, html.ra-locked body { overflow: hidden; }
    html.ra-locked body > :not(#gate) { visibility: hidden; }
    #gate { position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; padding: 24px;
      background: radial-gradient(90% 60% at 50% 0%, #3a1715 0%, transparent 65%), #0f0d0d; color: #f4efee;
      font: 400 16px/1.5 'Geologica', system-ui, -apple-system, sans-serif; -webkit-tap-highlight-color: transparent;
      touch-action: none; overscroll-behavior: contain;
      transition: opacity .5s cubic-bezier(0.23, 1, 0.32, 1); }
    #gate.is-out { opacity: 0; pointer-events: none; }
    #gate * { box-sizing: border-box; }
    .gate__box { width: min(360px, 100%); text-align: center; animation: gateIn .6s cubic-bezier(0.23, 1, 0.32, 1) both; }
    @keyframes gateIn { from { opacity: 0; transform: translateY(10px) scale(.98); } }
    .gate__logo { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; font-size: 15px; letter-spacing: .08em; margin-bottom: 26px; }
    .gate__logo svg { width: 38px; height: 38px; }
    .gate__logo b { color: #e3302a; font-weight: 600; }
    .gate__t { font-size: clamp(24px, 6vw, 30px); font-weight: 700; letter-spacing: -.02em; line-height: 1.15; margin: 0 0 8px; text-wrap: balance; }
    .gate__s { color: #aea3a1; margin: 0 0 22px; }
    .gate__f { display: grid; gap: 10px; }
    .gate__in { width: 100%; height: 54px; border-radius: 14px; border: 1px solid rgba(236, 214, 210, .14); background: #1b1718; color: inherit;
      font: inherit; font-size: 17px; text-align: center; letter-spacing: .06em; outline: none; caret-color: #e3302a;
      transition: border-color .15s, box-shadow .15s; }
    .gate__in::placeholder { color: #7f7270; letter-spacing: 0; }
    .gate__in:focus { border-color: #e3302a; box-shadow: 0 0 0 3px rgba(227, 48, 42, .2); outline: none; }
    .gate__f.is-bad .gate__in { border-color: #ff7a7a; }
    .gate__f.is-shake { animation: gateShake .4s cubic-bezier(.36, .07, .19, .97); }
    @keyframes gateShake { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
    .gate__btn { height: 54px; border: 0; border-radius: 999px; background: #e3302a; color: #ffffff; font: inherit; font-size: 17px; font-weight: 700;
      cursor: pointer; transition: background-color .15s, transform .12s cubic-bezier(0.23, 1, 0.32, 1); box-shadow: 0 10px 30px -10px rgba(227, 48, 42, .6); }
    .gate__btn:active { transform: scale(.97); }
    .gate__btn:focus-visible, .gate__lang button:focus-visible { outline: 2px solid #e3302a; outline-offset: 3px; }
    .gate__err { min-height: 22px; color: #ff9b9b; font-size: 14px; margin: 2px 0 0; }
    .gate__lang { display: inline-flex; gap: 4px; margin-top: 18px; padding: 4px; border-radius: 999px; border: 1px solid rgba(236, 214, 210, .12); }
    .gate__lang button { min-width: 48px; min-height: 36px; border: 0; border-radius: 999px; background: none; color: #aea3a1; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
    .gate__lang button[aria-pressed="true"] { background: #241e1f; color: #f4efee; }
    @media (hover: hover) {
      .gate__btn:hover { background: #f04a40; }
      .gate__lang button:hover { color: #f4efee; }
    }
    @media (prefers-reduced-motion: reduce) {
      .gate__box { animation: none; }
      .gate__f.is-shake { animation: none; }
    }`;
  document.head.appendChild(css);

  const T = {
    ru: { t: 'Демо-версия сайта', s: 'Вход по паролю', ph: 'Пароль', go: 'Войти', bad: 'Неверный пароль', empty: 'Введите пароль' },
    kk: { t: 'Сайттың демо-нұсқасы', s: 'Құпия сөзбен кіру', ph: 'Құпия сөз', go: 'Кіру', bad: 'Құпия сөз қате', empty: 'Құпия сөзді енгізіңіз' }
  };
  let lang = 'ru';
  try { if (localStorage.getItem('ba:lang') === 'kk') lang = 'kk'; } catch (e) {}

  const sha = async (s) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  const build = () => {
    const g = document.createElement('div');
    g.id = 'gate';
    g.setAttribute('role', 'dialog');
    g.setAttribute('aria-modal', 'true');
    g.setAttribute('aria-labelledby', 'gateT');
    g.innerHTML = `
      <div class="gate__box">
        <div class="gate__logo">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46.5" fill="#fff" stroke="#e3302a" stroke-width="6"/> <g fill="#e3302a" stroke="#e3302a" stroke-linecap="round" stroke-linejoin="round"> <path stroke-width="1" d="M29 53 C33 49 42 48.5 52 49 C57 49.3 61 48 63.5 45 C65 41 67 37 70 34.5 L69.5 30.5 L72.5 33 C75.5 34 78.5 37 80.5 41 C81.5 43 81 44.8 79 44.6 L74.5 43.5 C72.8 46.5 71 50 69.5 54 C68.5 58 66 61 61.5 62.5 C55 64.2 45 64 37 62.5 C32 61.6 28.5 58.5 29 53 Z"/> <path stroke-width="0" d="M30 54 C24 52 18 53.5 13 58 C12 59 12.5 60 14 59.6 C19 58.4 24 58.5 30.5 59.5 Z"/> <path fill="none" stroke-width="4.2" d="M64 58 L72 63 L80 61.5"/> <path fill="none" stroke-width="4.2" d="M60 61 L65 69 L72.5 73"/> <path fill="none" stroke-width="4.2" d="M38 61 L29 66 L20 66"/> <path fill="none" stroke-width="4.2" d="M42 62 L36 70 L29.5 76"/> <path stroke-width="1" d="M47.5 49.5 C47 44 48 40 50.5 36.5 C52 34.8 54.6 35 55.6 37 C56.4 41 56 45.5 55.5 50 Z"/> <path stroke-width="0" d="M54.5 47 L58.5 55 L56 56 L51.5 49 Z"/> <circle stroke-width="0" cx="53" cy="30.6" r="4"/> <path stroke-width="0" d="M49.2 29.6 C49.4 25 52 23 55 23.6 L58.6 21.4 L57 25.6 C57.6 27 57.4 28.4 56.8 29.6 Z"/> </g> <g fill="none" stroke="#e3302a" stroke-linecap="round"> <path stroke-width="2.4" d="M41 21 C33 27 32.5 39 38.5 46.5"/> <path stroke-width=".9" d="M41 21 L38.5 46.5"/> <path stroke-width="1.9" d="M54.5 38.5 L31.5 34.4"/> <path stroke-width="2.6" d="M54.6 39.2 L39.6 35.6"/> </g> <path fill="#e3302a" d="M30.6 31.6 L25.6 33.4 L30 36.8 Z"/></svg>
          <span>BATYR<b> AUTO</b></span>
        </div>
        <h1 class="gate__t" id="gateT"></h1>
        <p class="gate__s" id="gateS"></p>
        <form class="gate__f" id="gateF" novalidate>
          <input class="gate__in" id="gateIn" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">
          <button class="gate__btn" id="gateGo" type="submit"></button>
          <p class="gate__err" id="gateErr" role="alert"></p>
        </form>
        <div class="gate__lang" role="group" aria-label="Язык / Тіл">
          <button type="button" data-l="ru">RU</button><button type="button" data-l="kk">KZ</button>
        </div>
      </div>`;
    document.body.appendChild(g);
    const $ = (id) => g.querySelector('#' + id);
    const form = $('gateF'), inp = $('gateIn'), err = $('gateErr');
    let errKey = '';
    const paint = () => {
      const t = T[lang];
      $('gateT').textContent = t.t; $('gateS').textContent = t.s;
      inp.placeholder = t.ph; inp.setAttribute('aria-label', t.ph);
      $('gateGo').textContent = t.go;
      err.textContent = errKey ? t[errKey] : '';
      g.querySelectorAll('[data-l]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
      root.lang = lang === 'kk' ? 'kk' : 'ru';
    };
    paint();
    g.querySelector('.gate__lang').addEventListener('click', (e) => {
      const b = e.target.closest('[data-l]');
      if (!b) return;
      lang = b.dataset.l;
      // язык запоминается так же, как переключателем на сайте; сайт сам подхватит его после входа
      try { localStorage.setItem('ba:lang', lang); } catch (er) {}
      const siteBtn = document.querySelector(`.lang__btn[data-lang="${lang}"]`);
      if (siteBtn) siteBtn.click();
      paint();
    });
    inp.addEventListener('input', () => { form.classList.remove('is-bad'); errKey = ''; err.textContent = ''; });
    const fail = (k) => {
      errKey = k; paint();
      form.classList.add('is-bad');
      form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake');
      inp.focus(); inp.select();
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = inp.value.trim();
      if (!v) { fail('empty'); return; }
      let h = '';
      try { h = await sha(v); } catch (er) {}
      if (h !== HASH) { fail('bad'); return; }
      try { localStorage.setItem(LS, HASH); } catch (er) {}
      inp.blur();
      window.scrollTo(0, 0);
      root.classList.remove('ra-locked');
      g.classList.add('is-out');
      document.dispatchEvent(new Event('ba:unlock'));
      setTimeout(() => g.remove(), 600);
    });
    // фокус в поле только на компьютере: на телефоне клавиатура сразу закрыла бы пол-экрана
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) inp.focus();
  };
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build, { once: true });
})();
