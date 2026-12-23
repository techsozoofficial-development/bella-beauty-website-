import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy?: string;
  className?: string;
  closeLabel?: string;
  children: ReactNode;
  onTouchStart?: React.TouchEventHandler<HTMLDialogElement>;
  onTouchEnd?: React.TouchEventHandler<HTMLDialogElement>;
}

declare module 'react' {
  interface DialogHTMLAttributes<T> extends React.HTMLAttributes<T> {
    closedby?: 'any' | 'closerequest' | 'none';
  }
}

export function Modal({
  open,
  onClose,
  labelledBy,
  className = 'w-[min(450px,92vw)]',
  closeLabel = 'Close dialog',
  children,
  onTouchStart,
  onTouchEnd,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Native light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={labelledBy}
      onClose={handleClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className={`m-auto p-0 border-0 max-h-[90dvh] overflow-y-auto overscroll-contain rounded-[22px] bg-paper text-ink shadow-2xl open:anim-panel ${className}`}
    >
      <button
        type="button"
        onClick={() => dialogRef.current?.close()}
        aria-label={closeLabel}
        className="dialog-close absolute top-3.5 right-3.5 z-10 w-9 h-9 leading-none text-2xl bg-paper rounded-full shadow-[0_1px_8px_#1d012224] grid place-items-center text-ink hover:text-purple"
      >
        ×
      </button>
      {children}
    </dialog>
  );
}
