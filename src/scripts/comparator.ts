export function initComparator() {
  const form = document.querySelector<HTMLFormElement>('#comparator');
  if (!form) return;
  const inputs = Array.from(form.querySelectorAll('input'));
  const result = form.querySelector<HTMLElement>('[data-result]')!;
  const pending = form.querySelector<HTMLElement>('[data-pending]')!;
  const heading = form.querySelector<HTMLElement>('[data-heading]')!;
  const keepEl = form.querySelector('[data-keep]')!;
  const switchEl = form.querySelector('[data-switch]')!;
  const diffEl = form.querySelector('[data-diff]')!;
  const paybackEl = form.querySelector<HTMLElement>('[data-payback]')!;
  const fmt = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });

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
    const [currentMonthly, currentAdjust, newMonthly, migration, trainingHours, hourlyCost] =
      inputs.map(input => Math.round(Number(input.value.replace(',', '.')) * 100));
    const keepCents = currentMonthly * 12 + currentAdjust;
    const trainingCents = Math.round((trainingHours * hourlyCost) / 100);
    const switchCents = newMonthly * 12 + migration + trainingCents;
    const diffCents = switchCents - keepCents;
    const key = diffCents > 0 ? 'more' : diffCents < 0 ? 'cheaper' : 'same';

    heading.textContent = heading.dataset[key]!;
    keepEl.textContent = fmt.format(keepCents / 100);
    switchEl.textContent = fmt.format(switchCents / 100);
    diffEl.textContent = fmt.format(Math.abs(diffCents) / 100);

    const upfrontGap = migration + trainingCents - currentAdjust;
    const monthlySaving = currentMonthly - newMonthly;
    if (diffCents > 0 && monthlySaving > 0) {
      const months = Math.ceil(upfrontGap / monthlySaving);
      paybackEl.textContent = paybackEl.dataset.template!.replace('{months}', String(months));
      paybackEl.hidden = false;
    } else if (diffCents > 0) {
      paybackEl.textContent = paybackEl.dataset.none!;
      paybackEl.hidden = false;
    } else {
      paybackEl.textContent = '';
      paybackEl.hidden = true;
    }

    pending.hidden = true;
    result.hidden = false;
  }

  form.addEventListener('input', event => {
    if (event.target instanceof HTMLInputElement) setError(event.target, false);
    result.hidden = true;
    heading.textContent = keepEl.textContent = switchEl.textContent = diffEl.textContent = paybackEl.textContent = '';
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
    for (const input of inputs) {
      input.value = input.defaultValue;
      setError(input, false);
    }
    calculate();
  };

  calculate();
  form.hidden = false;
}
