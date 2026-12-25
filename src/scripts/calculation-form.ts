type ReadValue = (id: string) => number;

function setError(input: HTMLInputElement, invalid: boolean) {
  const message = document.getElementById(input.id + '-error')!;
  message.hidden = !invalid;
  if (invalid) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', message.id);
  } else {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  }
}

export function initCalculationForm(
  form: HTMLFormElement,
  resultFields: Element[],
  calculate: (read: ReadValue) => void,
) {
  const inputs = form.querySelectorAll('input');
  const result = form.querySelector<HTMLElement>('[data-result]')!;
  const pending = form.querySelector<HTMLElement>('[data-pending]')!;

  function read(id: string) {
    const input = form.querySelector<HTMLInputElement>('#' + id)!;
    return Number(input.value.replace(',', '.'));
  }

  function showResult() {
    calculate(read);
    pending.hidden = true;
    result.hidden = false;
  }

  form.addEventListener('input', event => {
    if (event.target instanceof HTMLInputElement) setError(event.target, false);
    result.hidden = true;
    for (const field of resultFields) field.textContent = '';
    pending.hidden = false;
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    let firstInvalid: HTMLInputElement | undefined;
    for (const input of inputs) {
      const invalid = !input.validity.valid;
      setError(input, invalid);
      if (invalid) firstInvalid ??= input;
    }
    if (firstInvalid) return firstInvalid.focus();
    showResult();
    form.dispatchEvent(new Event('calculation-complete'));
  });

  form.querySelector<HTMLButtonElement>('button[type=button]')!.onclick = () => {
    // A native form reset can replace the children of <output> with plain text.
    for (const input of inputs) {
      input.value = input.defaultValue;
      setError(input, false);
    }
    showResult();
  };

  showResult();
  form.hidden = false;
}
