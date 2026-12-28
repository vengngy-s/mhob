import { useState } from 'react';
import { Copy, Send } from 'lucide-react';
import { useI18n } from '../lib/i18n';

/** Opens the phone's share sheet (Telegram, Messenger...). Computers without one copy the text instead. */
export function SendButton({ text, send, copy, className = 'btn-main' }: { text: () => string; send: string; copy: string; className?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const canShare = 'share' in navigator;
  const press = async () => {
    try {
      if (canShare) { await navigator.share({ text: text() }); return; }
      await navigator.clipboard.writeText(text());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* the person closed the share sheet */ }
  };
  return (
    <button className={`btn no-print ${className}`} onClick={() => void press()}>
      {canShare ? <Send size={18} aria-hidden /> : <Copy size={18} aria-hidden />}<span aria-live="polite">{copied ? t('textCopied') : canShare ? send : copy}</span>
    </button>
  );
}
