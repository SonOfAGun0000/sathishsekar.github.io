const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
 const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
   if (!entry.isIntersecting) return;
   entry.target.classList.remove('reveal-pending');
   entry.target.classList.add('active');
   observer.unobserve(entry.target);
  });
 });
 reveals.forEach(el => { el.classList.add('reveal-pending'); observer.observe(el); });
}
// Keyboard users must never focus content that is still waiting to reveal.
document.addEventListener('focusin', event => event.target.closest('.reveal')?.classList.remove('reveal-pending'));

const loader = document.getElementById('loader');
document.querySelectorAll('a[href]').forEach(link => {
 const href = link.getAttribute('href');
 if (!href || href.startsWith('#') || link.origin !== location.origin || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
 link.addEventListener('click', event => {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || !loader || reducedMotion.matches) return;
  event.preventDefault();
  loader.classList.add('active');
  const delay = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--duration-page')) || 180;
  setTimeout(() => { location.href = link.href; }, delay);
 });
});
window.addEventListener('pageshow', () => loader?.classList.remove('active'));

const popup = document.getElementById('popup');
let popupTrigger;
let previousOverflow;
let inertSiblings = [];
function openPopup(service) {
 const serviceName = document.getElementById('serviceName');
 const waLink = document.getElementById('waLink');
 if (!popup || !serviceName || !waLink) return;
 popupTrigger = document.activeElement;
 previousOverflow = document.body.style.overflow;
 serviceName.textContent = service;
 waLink.href = 'https://wa.me/918807678247?text=Hi Sathish, I’m interested in your ' + encodeURIComponent(service) + ' service.';
 popup.style.display = 'flex';
 // Inert the dialog’s siblings at each level, without disabling its ancestor main.
 for (let node = popup; node.parentElement && node !== document.body; node = node.parentElement) {
  for (const sibling of node.parentElement.children) {
   if (sibling !== node && sibling.tagName !== 'SCRIPT') {
    inertSiblings.push([sibling, sibling.inert]);
    sibling.inert = true;
   }
  }
 }
 document.body.style.overflow = 'hidden';
 popup.querySelector('button').focus();
}
function closePopup() {
 if (!popup || popup.style.display !== 'flex') return;
 popup.style.display = 'none';
 inertSiblings.forEach(([el, wasInert]) => { el.inert = wasInert; });
 inertSiblings = [];
 document.body.style.overflow = previousOverflow;
 if (popupTrigger?.isConnected) popupTrigger.focus();
}
if (popup) {
 popup.addEventListener('click', event => { if (event.target === popup) closePopup(); });
 popup.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); closePopup(); }
  if (event.key !== 'Tab') return;
  const controls = popup.querySelectorAll('button, a[href]');
  const first = controls[0], last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
 });
}
