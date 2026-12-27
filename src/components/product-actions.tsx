'use client';
import { useEffect, useRef, useState } from 'react';

export function ShareActions({ url, title, share, copy, copied }: {
  url: string; title: string; share: string; copy: string; copied: string;
}) {
  const [done, setDone] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === 'function'), []);
  const button = 'rounded-lg border border-plum px-4 py-2';
  return (
    <div className="flex gap-2">
      {canShare && <button className={button} onClick={() => navigator.share({ url, title }).catch(() => {})}>{share}</button>}
      <button className={button} onClick={() => navigator.clipboard.writeText(url).then(() => setDone(true)).catch(() => window.prompt(copy, url))}>
        {done ? copied : copy}
      </button>
      <span role="status" className="sr-only">{done ? copied : ''}</span>
    </div>
  );
}

/** DB-011: a pop-up on arrival; the page keeps a visible status after it is closed. */
export function UnavailableDialog({ message, close }: { message: string; close: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={message} className="m-auto max-w-xs rounded-xl p-6 text-center backdrop:bg-black/40">
      <p className="mb-4 font-semibold">{message}</p>
      <form method="dialog"><button className="rounded-lg bg-plum px-4 py-2 text-white">{close}</button></form>
    </dialog>
  );
}
