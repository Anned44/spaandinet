export function initPortalAnimations() {
  if (!window.gsap) return;

  window.gsap.set('.hero-quote', { opacity: 0, y: -10 });
  window.gsap.set('.hero-title', { opacity: 0, scale: 0.95 });
  window.gsap.set('.hero-kicker, .hero-divider, .hero-footer, .hero-note', { opacity: 0, y: 10 });
  window.gsap.set('.space-card', { opacity: 0, y: 20 });
  window.gsap.set('.spaces-band', { opacity: 0, y: 40 });

  const tl = window.gsap.timeline({ defaults: { ease: 'power2.out' } });
  tl.to('.hero-quote', { opacity: 0.72, y: 0, duration: 0.8 }, 0.2)
    .to('.hero-title', { opacity: 1, scale: 1, duration: 1.2 }, 0.1)
    .to('.hero-kicker, .hero-divider, .hero-footer, .hero-note', { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.4)
    .to('.spaces-band', { opacity: 1, y: 0, duration: 0.6 }, 0.5)
    .to('.space-card', { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 0.6);
}
