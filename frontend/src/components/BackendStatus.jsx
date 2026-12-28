import { useEffect, useState } from 'react';

const SHOW_AFTER_MS = 4000;

export function WakingNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="text-sm text-gray-300 border border-[#2a2a2a] bg-[#121212] rounded-lg px-3 py-2"
    >
      Waking up the server. It runs on free hosting, so this can take up to a minute.
    </div>
  );
}

export function LoadError({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-4 text-sm text-[#E35E28] border border-red-500/30 bg-red-500/10 rounded-lg px-4 py-3"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="shrink-0 text-white underline underline-offset-4"
      >
        Try again
      </button>
    </div>
  );
}
