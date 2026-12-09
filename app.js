'use strict';
document.getElementById('year').textContent = new Date().getFullYear();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const progressBar = document.querySelector('.scroll-progress');
let scrollFrame = false;
function updateProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${maxScroll > 0 ? Math.min(100, Math.max(0, window.scrollY / maxScroll * 100)) : 0}%`;
  scrollFrame = false;
}
window.addEventListener('scroll', () => {
  if (!scrollFrame) { scrollFrame = true; requestAnimationFrame(updateProgress); }
}, {passive: true});
window.addEventListener('resize', updateProgress, {passive: true});
updateProgress();
if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
  document.documentElement.classList.add('js-motion');
}
if (window.matchMedia('(pointer: fine)').matches && !reducedMotion) {
  const glow = document.querySelector('.pointer-glow');
  document.addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }, {passive: true});
}
let toastTimeout;
function toast(message) {
  const element = document.querySelector('.toast');
  element.textContent = message; element.classList.add('visible');
  clearTimeout(toastTimeout); toastTimeout = setTimeout(() => element.classList.remove('visible'), 3500);
}
document.querySelector('.share').addEventListener('click', async () => {
  if (location.protocol === 'file:') { toast('مشاركة الرابط تتوفر بعد نشر الموقع على الإنترنت'); return; }
  const data = {title: 'كروم | KAROM', text: 'كود. محتوى. أثر. اكتشف عالم كروم', url: location.href.split('#')[0]};
  try {
    if (navigator.share) { await navigator.share(data); }
    else if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(data.url); toast('تم نسخ رابط الموقع'); }
    else { window.prompt('انسخ رابط الموقع وشاركه:', data.url); }
  } catch (error) { if (error.name !== 'AbortError') toast('تعذر إكمال المشاركة، انسخ الرابط من شريط العنوان'); }
});
