'use client';
import type { ComponentProps } from 'react';
import { useFormStatus } from 'react-dom';

/** Disabled while its form is sending, so a second tap cannot send the request again. */
export function SubmitButton(props: ComponentProps<'button'>) {
  const { pending } = useFormStatus();
  return <button {...props} disabled={pending || props.disabled} aria-busy={pending} />;
}
