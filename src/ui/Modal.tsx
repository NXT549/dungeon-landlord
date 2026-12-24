/** A dialog: it takes the keyboard, keeps it, and gives it back. Escape closes the one on top, if it's the sort that closes. */
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { game } from '../app/game';
import { pushModal } from '../app/modals';
import { setUi, tidyUi } from '../app/store';
import { Badge, type BadgeName } from '../render/art/Badge';
import { Icon } from './Icon';

interface ModalProps {
  title: string;
  children: ComponentChildren;
  onClose?: () => void;
  badge?: BadgeName;
}

export function Modal({ title, children, onClose, badge }: ModalProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  // The entry keeps pointing at the latest onClose, so Escape always runs the current one.
  const entry = useRef<{ close?: () => void }>({});
  entry.current.close = onClose;
  // Before it's on the screen, not after, or the first key somebody presses goes to whatever's behind it.
  useLayoutEffect(() => {
    const before = document.activeElement;
    // Whatever's inside comes first. Failing that, the way out.
    const find = (what: string) => ref.current?.querySelector<HTMLElement>(what);
    const el = find('[data-first]') ?? find('.modal-body button, .modal-body input, .modal-body select, .modal-body textarea') ?? find('button');
    el?.focus({ preventScroll: true });
    const pop = pushModal(entry.current);
    return () => {
      pop();
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  /** Tab goes round and round inside it, and never behind it. */
  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'Tab') return;
    const all = [...ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select, textarea, summary, a[href], [tabindex="0"]')].filter((x) => x.offsetParent !== null);
    const [first, last] = [all[0], all.at(-1)];
    const at = document.activeElement;
    if (e.shiftKey && at === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first?.focus();
    }
  };
  return (
    <div class="modal-back" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} class="modal" role="dialog" aria-modal="true" aria-label={title} onKeyDown={onKeyDown}>
        <header class="modal-head">
          {badge && <Badge name={badge} size={34} />}
          <h2>{title}</h2>
          {onClose && (
            <button type="button" class="quiet" onClick={onClose} aria-label="Close" title="Close (Esc)">
              <Icon name="close" size={18} />
            </button>
          )}
        </header>
        <div class="modal-body">{children}</div>
      </div>
    </div>
  );
}

export const shut = (): void => setUi({ modal: null });

/** Back to the lid of the box, for another go. */
export function leave(): void {
  game.quit();
  tidyUi();
}
