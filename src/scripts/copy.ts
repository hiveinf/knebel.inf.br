interface CopyOptions {
  button: HTMLButtonElement;
  target: HTMLElement;
  status: Element;
  readText: () => string;
  onCopied?: () => void;
}

// Só o último pedido pode alterar a seleção de texto da página.
let pending: { button: HTMLButtonElement } | undefined;

export function bindCopy({ button, target, status, readText, onCopied }: CopyOptions) {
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
      onCopied?.();
    } else {
      window.getSelection()?.selectAllChildren(target);
      status.textContent = button.dataset.manual!;
    }
  };
}
