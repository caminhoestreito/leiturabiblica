const WHATSAPP_NUMBER = '5546999880881';

const clean = (value) => String(value ?? '').trim();

export function validateData(data) {
  const errors = {};
  if (!clean(data.nome)) errors.nome = 'Informe seu nome.';
  if (!clean(data.cidade)) errors.cidade = 'Informe sua cidade e estado.';
  if (!clean(data.contato)) errors.contato = 'Informe seu WhatsApp ou telefone.';
  return errors;
}

export function buildWhatsAppUrl(data) {
  const errors = validateData(data);
  if (Object.keys(errors).length) {
    throw new Error('Preencha os campos obrigatórios antes de continuar.');
  }

  const lines = [
    'Olá, Luan! Gostaria de participar gratuitamente do grupo de leitura bíblica do Caminho Estreito.',
    '',
    `*Nome:* ${clean(data.nome)}`,
    `*Cidade/UF:* ${clean(data.cidade)}`,
    `*Meu contato:* ${clean(data.contato)}`,
  ];

  if (clean(data.origem)) lines.push(`*Como conheci o Caminho Estreito:* ${clean(data.origem)}`);
  if (clean(data.expectativa)) lines.push(`*O que espero da leitura:* ${clean(data.expectativa)}`);

  lines.push('', 'Podem me enviar as orientações para entrar no grupo?');
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function setupForm() {
  const form = document.querySelector('#join-form');
  if (!form) return;

  const requiredNames = ['nome', 'cidade', 'contato'];

  const clearError = (name) => {
    const field = form.elements[name];
    const error = document.querySelector(`#erro-${name}`);
    field?.removeAttribute('aria-invalid');
    if (error) error.textContent = '';
  };

  requiredNames.forEach((name) => {
    form.elements[name]?.addEventListener('input', () => clearError(name));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const errors = validateData(data);
    requiredNames.forEach(clearError);

    const firstInvalid = requiredNames.find((name) => errors[name]);
    if (firstInvalid) {
      for (const [name, message] of Object.entries(errors)) {
        const field = form.elements[name];
        const error = document.querySelector(`#erro-${name}`);
        field?.setAttribute('aria-invalid', 'true');
        if (error) error.textContent = message;
      }
      form.elements[firstInvalid]?.focus();
      return;
    }

    window.location.assign(buildWhatsAppUrl(data));
  });
}

function setupReveals() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  items.forEach((item) => observer.observe(item));
}

if (typeof document !== 'undefined') {
  setupForm();
  setupReveals();
}
