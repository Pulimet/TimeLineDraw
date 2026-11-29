import React, { useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { Modal } from './Modal';
import { cn } from '../../utils/cn';

export const ConfirmDialog: React.FC = () => {
  const request = useUiStore((s) => s.confirmRequest);
  const resolve = useUiStore((s) => s.resolveConfirm);
  // Keep the last request so content stays visible during the exit animation.
  const [shown, setShown] = useState(request);
  if (request && request !== shown) setShown(request);

  return (
    <Modal open={!!request} onClose={() => resolve(false)} className="max-w-sm" labelledBy="confirm-title">
      {shown && (
        <div className="flex gap-4">
          {shown.danger && (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <TriangleAlert size={20} />
            </div>
          )}
          <div className="flex-1">
            <h2 id="confirm-title" className="text-base font-semibold">{shown.title}</h2>
            {shown.message && <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{shown.message}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => resolve(false)}>Cancel</button>
              <button
                autoFocus
                className={cn('btn-primary', shown.danger && 'bg-rose-600 shadow-rose-600/20 hover:bg-rose-500')}
                onClick={() => resolve(true)}
              >
                {shown.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
