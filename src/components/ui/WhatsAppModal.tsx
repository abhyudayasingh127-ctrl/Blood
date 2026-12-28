import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { useBloodBank } from '../../context/BloodBankContext';
import { formatMobileDisplay } from '../../utils/format';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  WHATSAPP_TEMPLATE_LABELS,
  type WhatsAppTemplateId,
} from '../../utils/whatsapp';
import { Modal } from './Modal';

export function WhatsAppModal() {
  const { whatsAppModal, closeWhatsAppModal, showToast } = useBloodBank();
  const [template, setTemplate] = useState<WhatsAppTemplateId>('donor_registration');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!whatsAppModal) return;
    setTemplate(whatsAppModal.defaultTemplate);
    setMessage(
      buildWhatsAppMessage(whatsAppModal.defaultTemplate, {
        donor: whatsAppModal.donor,
        request: whatsAppModal.request,
      }),
    );
    setCopied(false);
  }, [whatsAppModal]);

  if (!whatsAppModal) return null;

  const availableTemplates: WhatsAppTemplateId[] = whatsAppModal.donor
    ? ['donor_registration', 'donation_reminder']
    : ['blood_request', 'emergency_request'];

  const handleTemplateChange = (next: WhatsAppTemplateId) => {
    setTemplate(next);
    setMessage(
      buildWhatsAppMessage(next, {
        donor: whatsAppModal.donor,
        request: whatsAppModal.request,
      }),
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      showToast('Message copied to clipboard.', 'info');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Unable to copy automatically. Please select and copy the text.', 'warning');
    }
  };

  const url = buildWhatsAppUrl(whatsAppModal.phone, message);

  return (
    <Modal
      open={Boolean(whatsAppModal)}
      onClose={closeWhatsAppModal}
      title="Open WhatsApp Message"
      subtitle={`To ${whatsAppModal.recipientName} · ${formatMobileDisplay(whatsAppModal.phone, whatsAppModal.donor?.isDemoData ?? whatsAppModal.request?.isDemoData)}`}
      maxWidth="md"
      footer={
        <>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#15803D] hover:bg-[#166534] text-sm font-medium text-white transition-colors"
            onClick={() => {
              showToast('Opening WhatsApp with pre-filled message for your confirmation.', 'info');
            }}
          >
            <MessageCircle className="w-4 h-4" />
            Continue to WhatsApp
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Message template
          </label>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            {availableTemplates.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTemplateChange(t)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  template === t
                    ? 'bg-white dark:bg-[#141820] text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {WHATSAPP_TEMPLATE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="wa-preview-text"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
          >
            Preview & edit before opening WhatsApp
          </label>
          <textarea
            id="wa-preview-text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={9}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1218] px-3.5 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-600/30 focus:border-red-600 leading-relaxed"
          />
        </div>

        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Opens WhatsApp via the official deep-link (<span className="font-mono">wa.me</span>) so you
          always review and tap Send yourself. Messages are never sent silently. On Android, if
          WhatsApp is not installed, the app displays: “WhatsApp is not installed on this device.”
        </p>
      </div>
    </Modal>
  );
}
