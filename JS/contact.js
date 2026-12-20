const contactForm = document.getElementById('contactForm');
const contactStatus = document.getElementById('contact-status');
const contactSubmit = contactForm.querySelector('button[type="submit"]');
let contactSubmitting = false;
function contactFeedback(message) {
 contactStatus.textContent = message;
 contactStatus.hidden = false;
}
contactForm.addEventListener('invalid', event => {
 contactFeedback(event.target.name === 'phone' ? 'Enter a phone number with 7–15 digits and an optional country code, or leave this optional field blank.' : 'Please complete the required fields and enter a valid email address.');
}, true);
contactForm.addEventListener('input', event => event.target.removeAttribute('aria-invalid'));
// Without fetch/FormData, the unchanged native POST mechanism remains available.
if ('fetch' in window && 'FormData' in window && 'AbortController' in window) {
 contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (contactSubmitting) return;
  if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }
  contactSubmitting = true;
  contactSubmit.disabled = true;
  contactSubmit.textContent = 'Submitting…';
  contactForm.setAttribute('aria-busy', 'true');
  contactForm.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  contactFeedback('Submitting your message…');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
   const response = await fetch(contactForm.action, {
    method: 'POST', body: new FormData(contactForm),
    headers: { Accept: 'application/json' }, signal: controller.signal
   });
   const data = await response.json();
   if (response.ok && data.ok === true) {
    contactForm.reset();
    contactFeedback('Thank you. Your message has been submitted successfully.');
   } else {
    const errors = Array.isArray(data.errors) ? data.errors : [];
    let firstInvalid;
    errors.forEach(error => {
     if (!['name', 'email', 'phone', 'message'].includes(error.field)) return;
     const field = contactForm.elements.namedItem(error.field);
     field.setAttribute('aria-invalid', 'true');
     firstInvalid ||= field;
    });
    const details = errors.map(error => typeof error.message === 'string' ? error.message : '').filter(Boolean).join(' ');
    contactFeedback(details || 'Your submission was not confirmed. Your message is still here. Check before retrying, or use the email link below.');
    firstInvalid?.focus();
   }
  } catch {
   contactFeedback('We could not confirm your submission. Your message is still here. Please check before retrying, or use the email link below.');
  } finally {
   clearTimeout(timeout);
   contactSubmitting = false;
   contactSubmit.disabled = false;
   contactSubmit.textContent = 'Submit';
   contactForm.removeAttribute('aria-busy');
  }
 });
}
