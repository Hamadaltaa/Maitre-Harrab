(() => {
  document.documentElement.classList.add('js');
  const $ = (s) => document.querySelector(s);
  document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });

  const nav = $('.nav');
  const menu = $('#menu');
  const btn = $('#menu-btn');
  const links = menu ? [...menu.querySelectorAll('a')] : [];

  if (btn && menu) {
    const setMenu = (open) => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
      const room = document.documentElement.scrollHeight - window.innerHeight;
      nav.style.setProperty('--read', room > 0 ? Math.min(1, window.scrollY / room) : 0);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = null;
      links.forEach((link) => {
        const target = document.getElementById(link.hash.slice(1));
        if (target && (atEnd || target.getBoundingClientRect().top < 160)) current = link;
      });
      links.forEach((link) => (link === current ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current')));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const drawn = document.querySelectorAll('.title, .values, .domains');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('seen'); seen.unobserve(en.target); }
    }), { rootMargin: '0px 0px -15% 0px' });
    drawn.forEach((el) => seen.observe(el));
  } else drawn.forEach((el) => el.classList.add('seen'));

  const mapBtn = $('#map-btn');
  if (mapBtn) mapBtn.addEventListener('click', () => {
    const box = $('#map');
    if (!box) return;
    const frame = document.createElement('iframe');
    frame.src = box.dataset.src;
    frame.title = box.dataset.title;
    frame.referrerPolicy = 'no-referrer-when-downgrade';
    box.appendChild(frame);
    mapBtn.remove();
  });

  const form = $('#contact-form');
  if (!form) return;
  const out = $('#feedback');
  let msg = {};
  try { msg = JSON.parse(form.dataset.msg); }
  catch (e) { msg = { err: 'Erreur de configuration du formulaire.', phone: 'Numéro invalide.', ready: '', link: '', subject: '', hello: '' }; }
  if (!out) return;
  form.querySelectorAll('button[type=submit]').forEach((b) => { b.disabled = false; });

  const show = (text, error) => { out.hidden = false; out.className = error ? 'error' : ''; out.textContent = text; };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const el = form.elements;
    const missing = [...el].some((f) => f.required && (f.type === 'checkbox' ? !f.checked : !f.value.trim()));
    if (missing || !el.email.validity.valid) return show(msg.err, true);
    if (!/^\+?[0-9 ().-]{8,20}$/.test(el.phone.value.trim())) return show(msg.phone, true);

    const lines = [msg.hello, ''];
    ['name', 'phone', 'email', 'lang', 'domain', 'slot', 'message'].forEach((key) => {
      const field = el[key], value = field.value.trim();
      if (!value) return;
      const label = field.closest('label').firstChild.textContent.replace('*', '').trim();
      lines.push(label + ' : ' + value);
    });
    const body = lines.join('\n');
    const viaMail = e.submitter && e.submitter.value === 'mail';
    const href = viaMail
      ? 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent(msg.subject) + '&body=' + encodeURIComponent(body)
      : 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(body);

    show(msg.ready + ' ', false);
    const link = document.createElement('a');
    link.href = href; link.textContent = msg.link;
    if (!viaMail) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    out.appendChild(link);
    link.click();
  });
})();
