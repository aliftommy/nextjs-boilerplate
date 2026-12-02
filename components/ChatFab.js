'use client';
import { usePathname } from 'next/navigation';
import { JOB_HREF, WA_ORDER } from '@/lib/data';
import { useLang } from './lang';

// Floating chat button (bottom right, as in foto beranda/section1.jpg): opens WhatsApp ordering.
// Hidden on the job page, where it would cover the "send application" button on phones.
export default function ChatFab() {
  const { L } = useLang();
  const pathname = usePathname();
  if (pathname === JOB_HREF) return null;
  return (
    <a className="chat-fab" href={WA_ORDER} target="_blank" rel="noopener" aria-label={L('Chat minPadu di WhatsApp', 'Chat with minPadu on WhatsApp')}>
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path className="chat-fab__ring" d="M35 6a28 28 0 1 0 16 51l15 10-6-16A28 28 0 0 0 35 6z" />
        <path className="chat-fab__body" d="M35 6a28 28 0 1 0 16 51l15 10-6-16A28 28 0 0 0 35 6z" />
        <path className="chat-fab__bubble" d="M36 20a14 14 0 1 1-7.4 25.9L20 49l3.1-8.2A14 14 0 0 1 36 20z" />
        <circle className="chat-fab__dot" cx="30" cy="34" r="2" />
        <circle className="chat-fab__dot" cx="36.5" cy="34" r="2" />
        <circle className="chat-fab__dot" cx="43" cy="34" r="2" />
        <circle className="chat-fab__online" cx="13" cy="12" r="7" />
      </svg>
    </a>
  );
}
