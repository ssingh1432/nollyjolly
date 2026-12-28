'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';

type Typed = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const typed = (form: HTMLFormElement) =>
  [...form.querySelectorAll<Typed>('input:not([type=hidden]), textarea, select')];

/** Keeps what was typed when the server refuses a form. Held in this tab only, and removed on success. */
export function KeepInput({ id }: { id: string }) {
  const mark = useRef<HTMLSpanElement>(null);
  const params = useSearchParams();
  useEffect(() => {
    const form = mark.current?.closest('form');
    if (!form) return;
    const key = `form:${id}`;
    const save = () => {
      try { sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(typed(form).map((e) => [e.name, e.value])))); } catch {}
    };
    // After the form's own reset.
    const restore = setTimeout(() => {
      try {
        if (!params.get('error')) return sessionStorage.removeItem(key);
        const values = JSON.parse(sessionStorage.getItem(key) ?? '{}') as Record<string, string>;
        for (const e of typed(form)) if (values[e.name] !== undefined) e.value = values[e.name]!;
      } catch {}
    }, 50);
    form.addEventListener('submit', save);
    return () => { clearTimeout(restore); form.removeEventListener('submit', save); };
  });
  return <span ref={mark} hidden />;
}

/** Fetches the current page again, so that "Back" never shows an old cart. */
export function Refresh() {
  const router = useRouter();
  useEffect(() => router.refresh(), [router]);
  return null;
}
