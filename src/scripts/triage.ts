const CREDENTIAL = /\b(senha|password|passphrase|secret|chave|api[_-]?key|pin|token)[ \t]*[:=][ \t]*\S+|\bbearer[ \t]+[A-Za-z0-9._-]{8,}/i;
const CPF_CANDIDATE = /(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/g;
const DIGIT_RUN = /(?<![\d+])\d+(?:-\d+)*(?:[ \t]+\d+(?:-\d+)*)*/g;

function isValidCpf(raw: string) {
  const digits = raw.replace(/\D/g, '');
  if (/^(\d)\1{10}$/.test(digits)) return false;
  for (const size of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(digits[i]) * (size + 1 - i);
    const check = (sum * 10) % 11 % 10;
    if (check !== Number(digits[size])) return false;
  }
  return true;
}

function isValidLuhn(digits: string) {
  if (/^0+$/.test(digits)) return false;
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

function isCardGroups(groups: string[]) {
  if (groups.length === 1) return groups[0].length >= 13 && groups[0].length <= 19;
  const total = groups.reduce((sum, group) => sum + group.length, 0);
  if (total < 13 || total > 19) return false;
  return groups.slice(0, -1).every(group => group.length >= 4 && group.length <= 6) &&
    groups.at(-1)!.length <= 6;
}

function hasCardNumber(text: string) {
  for (const [run] of text.matchAll(DIGIT_RUN)) {
    const tokens = run.split(/[ \t]+/);
    for (const token of tokens) {
      if (!token.includes('-')) continue;
      const parts = token.split('-');
      if (isCardGroups(parts) && isValidLuhn(parts.join(''))) return true;
    }
    for (let start = 0; start < tokens.length; start++) {
      if (tokens[start].includes('-')) continue;
      let digits = '';
      const groups: string[] = [];
      for (let end = start; end < tokens.length && !tokens[end].includes('-'); end++) {
        const group = tokens[end];
        groups.push(group);
        digits += group;
        if (digits.length > 19) break;
        if (isCardGroups(groups) && isValidLuhn(digits)) return true;
      }
    }
  }
  return false;
}

function hasSensitivePattern(text: string) {
  if (CREDENTIAL.test(text)) return true;
  for (const match of text.matchAll(CPF_CANDIDATE)) {
    if (isValidCpf(match[0])) return true;
  }
  return hasCardNumber(text);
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
  // Revalida os campos antes da cópia mesmo se o navegador os preencheu sem emitir input.
  copyBtn.addEventListener('click', update, { capture: true });

  resetBtn.onclick = () => {
    form.reset();
    update();
  };

  update();
  section.hidden = false;
}
