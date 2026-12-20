const form = document.querySelector<HTMLFormElement>('#calculator')!;
const inputs = Array.from(form.querySelectorAll('input'));
const result = form.querySelector<HTMLElement>('[data-result]')!;
const pending = form.querySelector<HTMLElement>('[data-pending]')!;
const heading = form.querySelector<HTMLElement>('[data-heading]')!;
const month = form.querySelector('[data-month]')!;
const year = form.querySelector('[data-year]')!;
const hours = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });

function formatHours(value: number) {
  if (value > 0 && value < 0.01) return '< ' + hours.format(0.01) + ' h';
  return hours.format(value) + ' h';
}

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

function calculate() {
  const [count, before, after] = inputs.map(input => Number(input.value.replace(',', '.')));
  // Compare hundredths of a minute before rounding the monthly and annual estimates.
  const difference = count * (Math.round(before * 100) - Math.round(after * 100));
  const key = difference > 0 ? 'saved' : difference < 0 ? 'added' : 'same';
  heading.textContent = heading.dataset[key]!;
  month.textContent = formatHours(Math.abs(difference) / 6000);
  year.textContent = formatHours(Math.abs(difference) * 12 / 6000);
  pending.hidden = true;
  result.hidden = false;
}

form.addEventListener('input', event => {
  if (event.target instanceof HTMLInputElement) setError(event.target, false);
  result.hidden = true;
  month.textContent = year.textContent = heading.textContent = '';
  pending.hidden = false;
});

form.onsubmit = event => {
  event.preventDefault();
  for (const input of inputs) setError(input, !input.validity.valid);
  const invalid = inputs.find(input => !input.validity.valid);
  if (invalid) return invalid.focus();
  calculate();
};

form.querySelector<HTMLButtonElement>('button[type=button]')!.onclick = () => {
  // A native form reset can replace the children of <output> with plain text.
  for (const input of inputs) {
    input.value = input.defaultValue;
    setError(input, false);
  }
  calculate();
};

calculate();
form.hidden = false;
