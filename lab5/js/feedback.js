class Feedback {
  constructor(name, email, consent) {
    this.name = name;
    this.email = email;
    this.consent = consent;
  }
}

const form = document.querySelector('#feedback-form');
const status = document.querySelector('#feedback-status');
const submitButton = form.querySelector('button[type="submit"]');
const fields = {
  name: form.elements.name,
  email: form.elements.email,
  consent: form.elements.consent
};

function validationMessage(field) {
  if (field === fields.name) {
    if (!field.value.trim()) return 'Введите имя.';
    if (field.value.trim().length < 2) return 'Имя должно содержать хотя бы 2 символа.';
  }

  if (field === fields.email) {
    if (!field.value.trim()) return 'Введите электронную почту.';
    if (!field.checkValidity()) return 'Введите корректный адрес почты.';
  }

  if (field === fields.consent && !field.checked) {
    return 'Подтвердите согласие на обработку данных.';
  }

  return '';
}

function validateField(field) {
  const message = validationMessage(field);
  document.querySelector(`#${field.id}-hint`).textContent = message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
  return !message;
}

function updateField(field) {
  validateField(field);
  status.textContent = '';
  delete status.dataset.state;
}

fields.name.addEventListener('input', () => updateField(fields.name));
fields.email.addEventListener('input', () => updateField(fields.email));
fields.consent.addEventListener('change', () => updateField(fields.consent));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  status.textContent = '';
  delete status.dataset.state;

  const invalidFields = Object.values(fields).filter((field) => !validateField(field));
  if (invalidFields.length) {
    invalidFields[0].focus();
    status.textContent = 'Исправьте ошибки в форме.';
    status.dataset.state = 'error';
    return;
  }

  const feedback = new Feedback(
    fields.name.value.trim(),
    fields.email.value.trim(),
    fields.consent.checked
  );

  submitButton.disabled = true;
  status.textContent = 'Отправляем обращение…';

  try {
    const response = await fetch('http://localhost:8000/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(feedback)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    status.textContent = 'Обращение отправлено. Спасибо!';
    form.reset();
    Object.values(fields).forEach((field) => {
      field.removeAttribute('aria-invalid');
      document.querySelector(`#${field.id}-hint`).textContent = '';
    });
  } catch (error) {
    console.error('Не удалось отправить обращение:', error);
    status.textContent = 'Не удалось отправить обращение. Проверьте соединение и попробуйте ещё раз.';
    status.dataset.state = 'error';
  } finally {
    submitButton.disabled = false;
  }
});
