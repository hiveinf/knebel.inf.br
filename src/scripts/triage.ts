const CREDENTIAL = /\b(senha|password|passphrase|secret|chave|api[_-]?key|pin|token)\s*[:=]\s*\S+|\bbearer\s+[A-Za-z0-9._-]{8,}/i;
const CPF_CANDIDATE = /(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/g;
const CARD_CANDIDATE = /(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g;

function isValidCpf(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  for (const size of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(digits[i]) * (size + 1 - i);
    const check = (sum * 10) % 11 % 10;
    if (check !== Number(digits[size])) return false;
  }
  return true;
}

function isValidLuhn(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let value = Number(digits[i]);
    if (alternate) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function hasSensitivePattern(text: string) {
  if (CREDENTIAL.test(text)) return true;
  for (const match of text.matchAll(CPF_CANDIDATE)) {
    if (isValidCpf(match[0])) return true;
  }
  for (const match of text.matchAll(CARD_CANDIDATE)) {
    if (isValidLuhn(match[0])) return true;
  }
  return false;
}

export function initSupportTriage() {
  const section = document.querySelector<HTMLElement>('#support-triage');
  if (!section) return;
  const form = section.querySelector<HTMLFormElement>('form')!;
  const radios = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="triage-kind"]'));
  const tool = form.querySelector<HTMLInputElement>('#triage-tool')!;
  const tried = form.querySelector<HTMLTextAreaElement>('#triage-tried')!;
  const screen = form.querySelector<HTMLTextAreaElement>('#triage-screen')!;
  const alertEl = section.querySelector<HTMLElement>('[role="alert"]')!;
  const preview = section.querySelector<HTMLElement>('#triage-preview')!;
  const copyBtn = section.querySelector<HTMLButtonElement>('[data-triage-copy]')!;
  const mailtoLink = section.querySelector<HTMLAnchorElement>('[data-triage-mailto]')!;
  const resetBtn = section.querySelector<HTMLButtonElement>('[data-triage-reset]')!;
  const status = section.querySelector<HTMLElement>('[role="status"]')!;

  const email = `${section.dataset.local!}@${section.dataset.domain!}`;
  const subject = section.dataset.subject!;
  const emptyNote = section.dataset.emptyNote!;
  const warningText = alertEl.dataset.warning!;
  const labels = {
    kind: section.dataset.labelKind!,
    tool: section.dataset.labelTool!,
    tried: section.dataset.labelTried!,
    screen: section.dataset.labelScreen!,
  };

  function currentSummary() {
    const kind = radios.find(r => r.checked)?.value ?? '';
    const values = [tool.value.trim(), tried.value.trim(), screen.value.trim()];
    if (!values.some(Boolean)) return { text: '', empty: true, sensitive: false };
    const lines = [`${labels.kind}: ${kind}`];
    if (values[0]) lines.push(`${labels.tool}: ${values[0]}`);
    if (values[1]) lines.push(`${labels.tried}: ${values[1]}`);
    if (values[2]) lines.push(`${labels.screen}: ${values[2]}`);
    const text = lines.join('\n');
    return { text, empty: false, sensitive: hasSensitivePattern(text) };
  }

  function update() {
    const { text, empty, sensitive } = currentSummary();
    status.textContent = '';
    alertEl.textContent = sensitive ? warningText : '';
    preview.textContent = empty ? emptyNote : text;
    const blocked = empty || sensitive;
    copyBtn.disabled = blocked;
    if (blocked) {
      mailtoLink.removeAttribute('href');
      mailtoLink.setAttribute('role', 'link');
      mailtoLink.setAttribute('aria-disabled', 'true');
    } else {
      mailtoLink.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      mailtoLink.removeAttribute('role');
      mailtoLink.removeAttribute('aria-disabled');
    }
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('change', update);

  copyBtn.onclick = async () => {
    const { text, empty, sensitive } = currentSummary();
    if (empty || sensitive) return;
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = copyBtn.dataset.success!;
    } catch {
      window.getSelection()?.selectAllChildren(preview);
      status.textContent = copyBtn.dataset.manual!;
    }
  };

  resetBtn.onclick = () => {
    form.reset();
    update();
  };

  update();
  section.hidden = false;
}
