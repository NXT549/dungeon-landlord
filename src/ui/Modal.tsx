/** A dialog: it takes the keyboard, keeps it, and gives it back. Escape closes the one on top, if it's the sort that closes. */
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { game } from '../app/game';
import { isTop, pushModal } from '../app/modals';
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
    // Tab goes round and round inside it, and never behind it. The keyboard may be on nothing at all, after a click on something blank or a
    // button that isn't there any more, so this can't be left to whatever it's on.
    const onTab = (e: KeyboardEvent): void => {
      if (e.key !== 'Tab' || !isTop(entry.current)) return;
      const all = [...ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select, textarea, summary, a[href], [tabindex="0"]')].filter((x) => x.offsetParent !== null);
      const at = all.indexOf(document.activeElement as HTMLElement);
      if (at >= 0 && at !== (e.shiftKey ? 0 : all.length - 1)) return;
      e.preventDefault();
      (e.shiftKey ? all.at(-1) : all[0])?.focus();
    };
    document.addEventListener('keydown', onTab);
    return () => {
      document.removeEventListener('keydown', onTab);
      pop();
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div class="modal-back" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} class="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header class="modal-head">
          {badge && <Badge name={badge} size={34} />}
          <h2>{title}</h2>
          {onClose && (
            <button type="button" class="quiet" onClick={onClose} aria-label="Close" title="Close (Esc)">
              <Icon name="close" size={18} />
            </button>
          )}
        </header>
        {/* It can hold the keyboard itself, so that the arrows scroll it. */}
        <div class="modal-body" tabIndex={-1}>
          {children}
        </div>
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
