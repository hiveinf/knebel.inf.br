// Só o último pedido pode alterar a seleção de texto da página.
let pending: { button: HTMLButtonElement } | undefined;

export function initCopyButtons() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-copy]')) {
    const target = document.getElementById(button.dataset.copy!)!;
    const status = button.parentElement!.querySelector('[role="status"]')!;
    const isEmail = target.id === 'copy-email';
    function readText() {
      if (target.id === 'copy-questions') {
        return Array.from(target.querySelectorAll('li'), li => li.textContent!.trim()).join('\n');
      }
      const text = target.textContent!.trim();
      return isEmail && !/^[^\s@]+@knebel\.inf\.br$/.test(text) ? '' : text;
    }

    if (!button.form && !readText()) continue;

    function invalidate() {
      if (pending?.button === button) pending = undefined;
      status.textContent = '';
    }

    for (const event of ['input', 'change', 'reset']) {
      button.form?.addEventListener(event, invalidate);
    }

    button.onclick = async () => {
      invalidate();
      if (button.disabled) return;
      const text = readText();
      if (!text) return;

      const request = { button };
      pending = request;
      let copied: boolean;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }

      if (pending !== request) return;
      pending = undefined;
      if (button.disabled || readText() !== text) return;

      if (copied) {
        status.textContent = button.dataset.success!;
        if (isEmail) document.dispatchEvent(new Event('email-copied'));
      } else {
        window.getSelection()?.selectAllChildren(target);
        status.textContent = button.dataset.manual!;
      }
    };

    button.hidden = false;
  }
}
