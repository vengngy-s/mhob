import { useState, type ReactNode } from 'react';

export function Field({ label, children, hint, className = '' }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return <label className={`block min-w-0 ${className}`}><span className="mb-1 block text-sm font-semibold text-stem">{label}</span>{children}{hint && <span className="mt-1 block text-sm text-stem">{hint}</span>}</label>;
}

interface InputProps { label: string; value: string; onChange: (v: string) => void; km?: boolean; long?: boolean; type?: string; hint?: string; className?: string }
export function Input({ label, value, onChange, km, long, type = 'text', hint, className }: InputProps) {
  const common = { className: 'field', lang: km ? 'km' : 'en', value, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return <Field label={label} hint={hint} className={className}>{long ? <textarea rows={3} {...common} /> : <input type={type} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined} {...common} />}</Field>;
}

/** Runs one action at a time and keeps its message next to the button. */
export function useAction() {
  const [state, setState] = useState<{ busy: boolean; message: string; bad: boolean }>({ busy: false, message: '', bad: false });
  const run = async (work: () => Promise<string | void>) => {
    setState({ busy: true, message: '', bad: false });
    try {
      setState({ busy: false, message: (await work()) ?? '', bad: false });
      return true;
    } catch (e) {
      setState({ busy: false, message: e instanceof Error ? e.message : String(e), bad: true });
      return false;
    }
  };
  const note = state.message ? <p role={state.bad ? 'alert' : 'status'} className={`font-semibold ${state.bad ? 'text-chilli' : 'text-leaf'}`}>{state.message}</p> : null;
  return { run, busy: state.busy, note };
}

export function Badge({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'good' | 'warn' | 'bad' }) {
  const tones = { plain: 'bg-husk text-ink', good: 'bg-leaf-soft text-leaf', warn: 'bg-[#fae3ab] text-[#5c3d00]', bad: 'bg-[#f6ddd3] text-chilli' };
  return <span className={`inline-block rounded px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}
