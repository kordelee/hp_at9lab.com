// at9lab 홈페이지 시안 스크립트
(() => {
  /* ---------- 시즌 (메인 배경 + 인사말) ---------- */
  const SEASONS = {
    christmas: {
      image: 'main_christmas',
      greeting: 'We wish you a Merry Christmas!',
      sub: 'and we wish Santa Claus brings us lots of presents.',
    },
    spring: {
      image: 'main_spring',
      greeting: 'Hello, Spring!',            // 임시 문구
      sub: 'New season, new ideas. Let’s grow together.', // 임시 문구
    },
  };

  // 월로 자동 선택: 11~2월 크리스마스/겨울, 그 외 봄 (시즌 이미지가 늘면 여기에 추가)
  function seasonByDate(d = new Date()) {
    const m = d.getMonth() + 1;
    return (m >= 11 || m <= 2) ? 'christmas' : 'spring';
  }

  const pic = document.querySelector('[data-season-picture]');
  const greet = document.querySelector('[data-season-greeting]');
  const sub = document.querySelector('[data-season-sub]');
  const buttons = document.querySelectorAll('.draft-bar [data-season]');

  function applySeason(key) {
    const s = SEASONS[key] || SEASONS.christmas;
    pic.querySelectorAll('source, img').forEach(el => {
      ['srcset', 'src'].forEach(attr => {
        const v = el.getAttribute(attr);
        if (v) el.setAttribute(attr, v.replace(/main_[a-z]+_/g, s.image + '_'));
      });
    });
    greet.textContent = s.greeting;
    sub.textContent = s.sub;
    buttons.forEach(b => b.classList.toggle('is-active', b.dataset.season === key));
  }

  const param = new URLSearchParams(location.search).get('season');
  applySeason(SEASONS[param] ? param : seasonByDate());
  buttons.forEach(b => b.addEventListener('click', () => applySeason(b.dataset.season)));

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

  /* ---------- AX 슬라이더 ---------- */
  const slider = document.querySelector('[data-slider]');
  const track = slider.querySelector('[data-track]');
  const slides = [...track.children];
  const dotsWrap = slider.querySelector('[data-dots]');
  let current = 0;

  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', `${i + 1}단계`);
    d.addEventListener('click', () => go(i));
    dotsWrap.appendChild(d);
  });
  const dots = [...dotsWrap.children];

  function mark(i) {
    current = i;
    slides.forEach((s, k) => s.classList.toggle('is-current', k === i));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
  }
  let programmatic = false, pt;
  function go(i) {
    i = (i + slides.length) % slides.length;
    programmatic = true; clearTimeout(pt); pt = setTimeout(() => { programmatic = false; }, 800);
    track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' });
    mark(i);
  }
  slider.querySelector('[data-prev]').addEventListener('click', () => { go(current - 1); restart(); });
  slider.querySelector('[data-next]').addEventListener('click', () => { go(current + 1); restart(); });

  // 직접 스와이프했을 때 현재 카드 갱신
  let t;
  track.addEventListener('scroll', () => {
    if (programmatic) return;
    clearTimeout(t);
    t = setTimeout(() => {
      const x = track.scrollLeft;
      let best = 0;
      slides.forEach((s, k) => {
        if (Math.abs(s.offsetLeft - slides[0].offsetLeft - x) < Math.abs(slides[best].offsetLeft - slides[0].offsetLeft - x)) best = k;
      });
      // 끝까지 스크롤하면 마지막 카드
      if (x + track.clientWidth >= track.scrollWidth - 4) best = slides.length - 1;
      mark(best);
    }, 80);
  }, { passive: true });

  // 자동 넘김 (화면에 보일 때만)
  let timer;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function restart() {
    clearInterval(timer);
    if (!reduce) timer = setInterval(() => go(current + 1), 4000);
  }
  new IntersectionObserver(([e]) => e.isIntersecting ? restart() : clearInterval(timer), { threshold: .4 }).observe(slider);
  mark(0);
})();
