import { useEffect, useRef, useState } from 'react';

export type CopyStatus = 'idle' | 'copied' | 'failed';

/** Copies text and reports the result for two seconds. Text that still has to load can be a promise. */
export function useCopy(): [CopyStatus, (text: string | Promise<string>) => Promise<void>] {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async (text: string | Promise<string>) => {
    clearTimeout(timer.current);
    let result: CopyStatus = 'copied';
    try {
      // Safari only allows a copy that starts during the click, so a promise goes to the clipboard as it is.
      await (typeof text === 'string' ? navigator.clipboard.writeText(text) : navigator.clipboard.write([new ClipboardItem({ 'text/plain': text })]));
    } catch {
      // The browser refuses without permission, focus or a secure origin.
      result = 'failed';
    }
    setStatus(result);
    timer.current = setTimeout(() => setStatus('idle'), 2000);
  };
  return [status, copy];
}
