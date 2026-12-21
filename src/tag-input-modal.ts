import { App, Modal } from 'obsidian';

/** nvim's `vim.fn.input()` equivalent: a small centered prompt. */
export function promptForTags(
  app: App,
  title: string,
  placeholder = 'Enter tags (space separated)',
  buttonLabel = 'OK'
): Promise<string | null> {
  return new Promise((resolve) => {
    new TagInputModal(app, title, placeholder, buttonLabel, resolve).open();
  });
}

class TagInputModal extends Modal {
  private input: HTMLInputElement | null = null;
  private settled = false;
  private modalContainer: HTMLElement | null = null;

  constructor(
    app: App,
    private title: string,
    private placeholder: string,
    private buttonLabel: string,
    private resolve: (value: string | null) => void
  ) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass('tag-search-input-modal');
    const container = this.modalEl.closest<HTMLElement>('.modal-container');
    if (this.isCompactScreen() && container) {
      this.modalContainer = container;
      container.addClass('tag-search-modal-container');
    }
    this.contentEl.createEl('h2', { text: this.title });

    const form = this.contentEl.createDiv({ cls: 'tag-search-input-form' });
    this.input = form.createEl('input', {
      type: 'text',
      cls: 'tag-search-input-field',
      placeholder: this.placeholder,
      attr: { 'aria-label': 'Tags' },
    });
    this.input.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.submit();
      }
    });
    window.setTimeout(() => this.input?.focus(), 0);

    form
      .createDiv({ cls: 'tag-search-input-actions' })
      .createEl('button', { cls: 'mod-cta tag-search-input-submit', text: this.buttonLabel })
      .addEventListener('click', () => this.submit());
  }

  /** Mobile viewports (including keyboard-open visual viewport) need the prompt pinned. */
  private isCompactScreen(): boolean {
    const width = Math.min(window.innerWidth, window.visualViewport?.width ?? window.innerWidth);
    return width <= 700;
  }

  private finish(value: string | null): void {
    if (this.settled) return;
    this.settled = true;
    this.resolve(value);
  }

  private submit(): void {
    this.finish(this.input?.value ?? '');
    this.close();
  }

  onClose(): void {
    this.modalContainer?.removeClass('tag-search-modal-container');
    this.modalContainer = null;
    this.finish(null);
    this.contentEl.empty();
  }
}
