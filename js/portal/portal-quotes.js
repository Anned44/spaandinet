const QUOTES = [
  { text: 'Mientras se aplaza la vida, pasa.', author: 'Séneca' },
  { text: 'No sufras por lo imaginado.', author: 'Marco Aurelio' },
  { text: 'Confina tu atención al presente.', author: 'Marco Aurelio' },
  { text: 'El obstáculo es el camino.', author: 'Marco Aurelio' }
];

export function initPortalQuotes() {
  const el = document.getElementById('heroQuote');
  if (!el) return;

  let quoteIdx = (new Date().getDate() + Math.floor(new Date().getHours() / 4)) % QUOTES.length;

  const renderQuote = (fade = false) => {
    const q = QUOTES[quoteIdx];
    if (fade) {
      el.style.transition = 'opacity 0.22s ease, transform 0.22s ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(-4px)';
      setTimeout(() => {
        el.textContent = `${q.text} — ${q.author}`;
        el.style.opacity = '.72';
        el.style.transform = 'translateY(0)';
      }, 220);
    } else {
      el.textContent = `${q.text} — ${q.author}`;
      el.style.opacity = '.72';
    }
  };

  el.addEventListener('click', () => {
    quoteIdx = (quoteIdx + 1) % QUOTES.length;
    renderQuote(true);
  });

  renderQuote();
  setInterval(() => {
    quoteIdx = (quoteIdx + 1) % QUOTES.length;
    renderQuote(true);
  }, 10000);
}
