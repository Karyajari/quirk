import { useEffect, useRef, type RefObject } from 'react';

/** Runs `onReset` after the form around the control has restored its fields. React also resets forms after an action. */
export function useFormReset(control: RefObject<HTMLInputElement | HTMLTextAreaElement | null>, onReset: () => void) {
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    const form = control.current?.form;
    // The event fires before the browser changes the fields. A microtask would still be too early after a click.
    const listener = () => setTimeout(() => latest.current());
    form?.addEventListener('reset', listener);
    return () => form?.removeEventListener('reset', listener);
  }, [control]);
}
