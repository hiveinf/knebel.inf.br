import { initCalculationForm } from './calculation-form';

export function initComparator() {
  const form = document.querySelector<HTMLFormElement>('#comparator');
  if (!form) return;
  const heading = form.querySelector<HTMLElement>('[data-heading]')!;
  const keepEl = form.querySelector('[data-keep]')!;
  const switchEl = form.querySelector('[data-switch]')!;
  const diffEl = form.querySelector('[data-diff]')!;
  const paybackEl = form.querySelector<HTMLElement>('[data-payback]')!;
  const fmt = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 2 });

  initCalculationForm(form, [heading, keepEl, switchEl, diffEl, paybackEl], read => {
    const hundredths = (id: string) => Math.round(read(id) * 100);
    const currentMonthly = hundredths('current-monthly');
    const currentAdjust = hundredths('current-adjust');
    const newMonthly = hundredths('new-monthly');
    const migration = hundredths('migration');
    const trainingHours = hundredths('training-hours');
    const hourlyCost = hundredths('hourly-cost');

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
  });
}
