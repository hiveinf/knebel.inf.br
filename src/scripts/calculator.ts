import { initCalculationForm } from './calculation-form';

export function initCalculator() {
  const form = document.querySelector<HTMLFormElement>('#calculator');
  if (!form) return;
  const heading = form.querySelector<HTMLElement>('[data-heading]')!;
  const month = form.querySelector('[data-month]')!;
  const year = form.querySelector('[data-year]')!;
  const hours = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });

  function formatHours(value: number) {
    if (value > 0 && value < 0.01) return '< ' + hours.format(0.01) + ' h';
    return hours.format(value) + ' h';
  }

  initCalculationForm(form, [heading, month, year], read => {
    const count = read('count');
    const before = read('before');
    const after = read('after');
    // Compare hundredths of a minute before rounding the monthly and annual estimates.
    const difference = count * (Math.round(before * 100) - Math.round(after * 100));
    const key = difference > 0 ? 'saved' : difference < 0 ? 'added' : 'same';
    heading.textContent = heading.dataset[key]!;
    month.textContent = formatHours(Math.abs(difference) / 6000);
    year.textContent = formatHours(Math.abs(difference) * 12 / 6000);
  });
}
