import React, { useState } from 'react';
import { Send, Check, Copy, Mail, ExternalLink, Loader2, Sparkles, MessageSquare } from 'lucide-react';

export const InteractiveContactSection = ({ personal = {}, variant = 'obsidian' }) => {
  const targetEmail = (personal.email || '').trim() || 'developer@instarepo.dev';
  const name = personal.full_name || 'Developer';

  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = (e) => {
    e?.preventDefault();
    navigator.clipboard.writeText(targetEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.message.trim()) {
      setFeedback({ type: 'error', text: 'Please provide both your email address and a message.' });
      return;
    }

    setIsSending(true);
    setFeedback({ type: 'info', text: 'Dispatching message to recipient endpoint...' });

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: form.name.trim() || 'Portfolio Visitor',
          email: form.email.trim(),
          message: form.message.trim(),
          _subject: `New Portfolio Inquiry from ${form.name.trim() || form.email.trim()}`,
          _template: 'table',
          _captcha: 'false'
        })
      });

      const resData = await response.json().catch(() => ({}));

      if (response.ok && (resData.success === 'true' || resData.success === true || resData.message)) {
        setFeedback({
          type: 'success',
          text: `Message dispatched successfully to ${targetEmail}! You can expect a response shortly.`
        });
        setForm({ name: '', email: '', message: '' });
      } else {
        // Fallback: Open Gmail Web Compose
        const subject = encodeURIComponent(`Portfolio Inquiry from ${form.name.trim() || 'Visitor'}`);
        const body = encodeURIComponent(`Hello ${name},\n\n${form.message.trim()}\n\n---\nSender: ${form.name.trim()}\nEmail: ${form.email.trim()}`);
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${targetEmail}&su=${subject}&body=${body}`;
        window.open(gmailUrl, '_blank');
        setFeedback({
          type: 'success',
          text: `Opened Gmail Web composer addressed to ${targetEmail} with your pre-filled inquiry.`
        });
      }
    } catch (err) {
      console.warn('FormSubmit AJAX failed, opening mail client fallback:', err);
      const subject = encodeURIComponent(`Portfolio Inquiry from ${form.name.trim() || 'Visitor'}`);
      const body = encodeURIComponent(`Hello ${name},\n\n${form.message.trim()}\n\n---\nSender: ${form.name.trim()}\nEmail: ${form.email.trim()}`);
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${targetEmail}&su=${subject}&body=${body}`;
      window.open(gmailUrl, '_blank');
      setFeedback({
        type: 'info',
        text: `Opened Gmail Web Composer in a new tab directed to ${targetEmail}.`
      });
    } finally {
      setIsSending(false);
    }
  };

  // Variant-specific styling rules
  const isCyber = variant === 'cyber';
  const isAurora = variant === 'aurora';
  const isBrutalist = variant === 'brutalist';

  const containerClasses = isBrutalist
    ? 'bg-white border-4 border-black shadow-[8px_8px_0px_#000] p-6 sm:p-8 rounded-2xl text-black'
    : isCyber
    ? 'bg-[#0a0f18]/90 border border-emerald-500/30 rounded-2xl p-6 sm:p-8 text-emerald-400 font-mono shadow-[0_0_30px_rgba(16,185,129,0.12)]'
    : isAurora
    ? 'bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden'
    : 'bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 sm:p-8 text-zinc-100 shadow-xl';

  const inputClasses = isBrutalist
    ? 'w-full bg-zinc-50 border-3 border-black p-3 text-sm font-bold text-black focus:outline-none focus:bg-yellow-50 shadow-[3px_3px_0px_#000]'
    : isCyber
    ? 'w-full bg-black/60 border border-emerald-500/30 rounded-lg p-3 text-xs font-mono text-emerald-300 placeholder-emerald-700/60 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400'
    : isAurora
    ? 'w-full bg-white/[0.05] border border-white/10 rounded-xl p-3 text-sm text-white placeholder-slate-400 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400'
    : 'w-full bg-zinc-950/70 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none';

  const buttonClasses = isBrutalist
    ? 'w-full bg-black hover:bg-zinc-800 text-white font-black text-sm uppercase py-3.5 px-6 border-3 border-black shadow-[4px_4px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer'
    : isCyber
    ? 'w-full bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs uppercase py-3 px-6 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer'
    : isAurora
    ? 'w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm py-3 px-6 rounded-xl shadow-lg shadow-violet-500/25 border border-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer'
    : 'w-full bg-zinc-100 hover:bg-white text-zinc-950 font-bold text-sm py-3 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer';

  return (
    <div id="contact" className={`w-full ${containerClasses} my-8`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Information Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Dispatch Console</span>
          </div>

          <h2 className={`text-2xl sm:text-3xl font-extrabold ${isBrutalist ? 'font-black uppercase tracking-tight' : 'font-space tracking-tight'}`}>
            Let's Initiate Direct Contact.
          </h2>

          <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
            Fill in the details below to dispatch an authenticated inquiry directly to <strong className="underline">{targetEmail}</strong>. All submissions route in real-time or open directly in your mail client.
          </p>

          <div className="pt-3 space-y-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold opacity-60">Recipient:</span>
              <span className="font-mono font-semibold">{targetEmail}</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-3.5 py-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Email!' : 'Copy Email'}</span>
              </button>

              <a
                href={`mailto:${targetEmail}?subject=Portfolio%20Inquiry%20for%20${encodeURIComponent(name)}`}
                className="px-3.5 py-2 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-mono flex items-center gap-1.5 transition-all"
              >
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span>Open Mail Client</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider opacity-75">Your Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alex Mercer"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClasses}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider opacity-75">Your Email *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. alex@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClasses}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider opacity-75">Message / Inquiry *</label>
              <textarea
                required
                rows={4}
                placeholder={`Hi ${name}, I'm interested in discussing an engineering role or project collaboration...`}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className={inputClasses}
              />
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-xl text-xs font-mono flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                    : feedback.type === 'error'
                    ? 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
                    : 'bg-indigo-950/80 text-indigo-300 border border-indigo-500/40'
                }`}
              >
                {feedback.type === 'success' ? (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <MessageSquare className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSending}
              className={buttonClasses}
            >
              {isSending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Transmitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Transmit Message to {name}</span>
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default InteractiveContactSection;

