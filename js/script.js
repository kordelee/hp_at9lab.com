// at9lab 홈페이지 시안 스크립트
(() => {
  /* ---------- 오프닝 ---------- */
  const root = document.documentElement;
  if (root.classList.contains('intro')) {
    const headerLogo = document.querySelector('.site-header .logo img');
    const curtain = document.createElement('div');
    curtain.className = 'intro-curtain';
    curtain.innerHTML = '<div class="intro-curtain__half intro-curtain__half--top"></div><div class="intro-curtain__half intro-curtain__half--bottom"></div>';
    const logo = document.createElement('img');
    logo.className = 'intro-logo';
    logo.src = headerLogo.getAttribute('src');
    logo.alt = '';
    document.body.append(curtain, logo);
    root.classList.add('intro-ready');
    requestAnimationFrame(() => requestAnimationFrame(() => logo.classList.add('is-in')));

    setTimeout(() => {
      // 로고를 헤더 로고 자리로 이동 (FLIP)
      const to = headerLogo.getBoundingClientRect();
      const from = logo.getBoundingClientRect();
      logo.style.transition = 'none';
      logo.style.left = from.left + 'px';
      logo.style.top = from.top + 'px';
      logo.style.transform = 'none';
      void logo.offsetWidth;
      logo.style.transition = '';
      logo.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.height / from.height})`;
      curtain.classList.add('is-open');
      root.classList.add('intro-flying');
      root.classList.remove('intro', 'intro-ready'); // 메인 애니메이션 시작
    }, 1200);

    setTimeout(() => {
      root.classList.remove('intro-flying');
      curtain.remove();
      logo.remove();
      try { sessionStorage.setItem('at9-intro', '1'); } catch (e) {}
    }, 2300);
  }

  /* ---------- 시즌 (메인 배경 + 인사말) ---------- */
  const SEASONS = {
    christmas: {
      image: 'main_christmas',
      greeting: 'We wish you a Merry Christmas!',
      sub: 'and we wish Santa Claus brings us lots of presents.',
    },
    newyear: {
      image: 'main_newyear',
      greeting: 'Happy New Year!',
      sub: 'May the new year bring you joy, health, and lots of new ideas.',
    },
    spring: {
      image: 'main_spring',
      greeting: 'Hello, Spring!',            // 임시 문구
      sub: 'New season, new ideas. Let’s grow together.', // 임시 문구
    },
  };

  // 날짜로 자동 선택: 11/1~12/25 크리스마스, 12/26~2월 새해, 3~5월 봄 (6~10월은 이미지 준비 전까지 봄 임시 사용)
  function seasonByDate(d = new Date()) {
    const m = d.getMonth() + 1, day = d.getDate();
    if (m === 11 || (m === 12 && day <= 25)) return 'christmas';
    if (m === 12 || m <= 2) return 'newyear';
    return 'spring';
  }

  const pic = document.querySelector('[data-season-picture]');
  const greet = document.querySelector('[data-season-greeting]');
  const sub = document.querySelector('[data-season-sub]');

  function applySeason(key) {
    const s = SEASONS[key] || SEASONS.christmas;
    pic.querySelectorAll('source, img').forEach(el => {
      ['srcset', 'src'].forEach(attr => {
        const v = el.getAttribute(attr);
        if (v) el.setAttribute(attr, v.replace(/main_[a-z]+_/g, s.image + '_'));
      });
    });
    greet.textContent = s.greeting;
    const heroEl = pic.closest('.hero');
    Object.keys(SEASONS).forEach(k => heroEl.classList.toggle('season-' + k, k === key));
    sub.textContent = s.sub;
  }

  const param = new URLSearchParams(location.search).get('season');
  applySeason(SEASONS[param] ? param : seasonByDate());

  /* ---------- 헤더: 스크롤 시 배경, 어두운 섹션 위에서 흰 로고 ---------- */
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero');
  function onScroll() {
    header.classList.toggle('is-solid', window.scrollY > hero.offsetHeight - 80);
  }
  header.classList.add('on-dark');
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 모바일 메뉴 ---------- */
  const toggle = document.querySelector('.nav-toggle');
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => {
    document.body.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- AX 아코디언 ---------- */
  const items = [...document.querySelectorAll('[data-acc] .acc__item')];
  function openItem(item) {
    items.forEach(it => {
      const on = it === item;
      it.classList.toggle('is-open', on);
      it.querySelector('.acc__head').setAttribute('aria-expanded', String(on));
    });
  }
  const canHover = matchMedia('(hover: hover) and (min-width: 768px)');
  items.forEach(it => {
    it.querySelector('.acc__head').addEventListener('click', () => openItem(it));
    it.addEventListener('mouseenter', () => { if (canHover.matches) openItem(it); });
  });

  /* ---------- RAG 활용 사례 탭 (자동 순환) ---------- */
  const caseBox = document.querySelector('[data-cases]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (caseBox) {
    const tabs = [...caseBox.querySelectorAll('[data-case]')];
    const panels = [...caseBox.querySelectorAll('[data-case-panel]')];
    let cur = 0, caseTimer;
    // 답변 타자 효과: 질문 → 답변이 한 글자씩 → 출처는 마지막에
    let typeTimer;
    panels.forEach(p => {
      const a = p.querySelector('.chat-mock__a');
      const textNode = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      p._full = textNode.textContent.trim();
      p._text = textNode;
    });
    const typeOut = p => {
      clearInterval(typeTimer);
      const src = p.querySelector('.src');
      if (reduce) { p._text.textContent = p._full + ' '; src.classList.add('is-in'); return; }
      p._text.textContent = '';
      src.classList.remove('is-in');
      p.classList.remove('is-typing'); void p.offsetWidth; p.classList.add('is-typing');
      let n = 0;
      setTimeout(() => {
        typeTimer = setInterval(() => {
          n += 1;
          p._text.textContent = p._full.slice(0, n);
          if (n >= p._full.length) { clearInterval(typeTimer); p._text.textContent = p._full + ' '; src.classList.add('is-in'); }
        }, 35);
      }, 500);
    };
    const show = i => {
      cur = i;
      tabs.forEach((t, k) => { t.classList.toggle('is-active', k === i); t.setAttribute('aria-selected', String(k === i)); });
      panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
      typeOut(panels[i]);
    };
    const loop = () => { clearInterval(caseTimer); if (!reduce) caseTimer = setInterval(() => show((cur + 1) % tabs.length), 6000); };
    tabs.forEach((t, k) => t.addEventListener('click', () => { show(k); loop(); }));
    let started = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!started) { started = true; show(cur); } loop(); }
      else clearInterval(caseTimer);
    }, { threshold: .3 }).observe(caseBox);
  }

  /* ---------- 스크롤 등장 ---------- */
  const revealTargets = document.querySelectorAll(
    'main > section:not(.hero) .eyebrow, main > section:not(.hero) .section-title:not([data-words]), main > section:not(.hero) .lead,' +
    ' .mv article, .acc, .service__card, .chat-mock, .stylekai .facts, .stylekai .btn, .contact__mail, .contact__addr');
  if (!reduce && 'IntersectionObserver' in window) {
    revealTargets.forEach(el => {
      const sib = [...el.parentElement.children].filter(c => c.matches && [...revealTargets].includes(c));
      el.style.setProperty('--d', (sib.indexOf(el) * 0.08) + 's');
      el.classList.add('reveal');
    });
    const ro = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
    }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach(el => ro.observe(el));
  }

  /* ---------- 현재 섹션 메뉴 하이라이트 ---------- */
  const navLinks = [...document.querySelectorAll('.nav a')];
  const sectionsForNav = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  function markNav() {
    const y = window.scrollY + window.innerHeight * 0.4;
    let current = null;
    sectionsForNav.forEach(sec => { if (sec.offsetTop <= y) current = sec; });
    navLinks.forEach(a => a.classList.toggle('is-current', current && a.getAttribute('href') === '#' + current.id));
  }
  window.addEventListener('scroll', markNav, { passive: true });
  markNav();

  /* ---------- 반짝임 (About 별) ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  document.querySelectorAll('[data-sparkles]').forEach(box => {
    const city = box.dataset.sparkles === 'city';
    const n = city ? 22 : 36;
    for (let k = 0; k < n; k++) {
      const i = document.createElement('i');
      i.style.left = rand(3, 97) + '%';
      i.style.top = (city ? rand(40, 95) : rand(3, 95)) + '%';
      i.style.setProperty('--s', (city ? rand(3, 6) : rand(1.5, 3.5)).toFixed(1) + 'px');
      i.style.setProperty('--t', rand(city ? 3 : 2.5, city ? 6 : 5).toFixed(2) + 's');
      i.style.setProperty('--d', rand(0, 5).toFixed(2) + 's');
      i.style.setProperty('--o', rand(.5, 1).toFixed(2));
      box.appendChild(i);
    }
  });

  /* ---------- About 헤드라인 한 단어씩 ---------- */
  document.querySelectorAll('[data-words]').forEach(h => {
    let idx = 0;
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span');
          w.className = 'w' + (/^dreams/i.test(part) ? ' w--glow' : '');
          w.textContent = part;
          w.style.setProperty('--d', (idx++ * 0.12) + 's');
          frag.appendChild(w);
        });
        c.replaceWith(frag);
      }
    });
    walk(h);
    if (reduce || !('IntersectionObserver' in window)) { h.classList.add('is-in'); return; }
    const wo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { h.classList.add('is-in'); wo.disconnect(); } }, { threshold: .4 });
    wo.observe(h);
  });

})();
