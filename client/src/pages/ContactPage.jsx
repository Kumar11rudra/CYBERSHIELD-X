import React, { useState } from 'react';
import toast from 'react-hot-toast';
import PublicPageShell from '../components/common/PublicPageShell';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in your name, email address, and message.');
      return;
    }

    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success('Inquiry prepared. You can also email official.cybershieldx@gmail.com directly for faster follow-up.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 600);
  };

  const mailtoHref = `mailto:official.cybershieldx@gmail.com?subject=${encodeURIComponent(
    formData.subject || 'CyberShield X Inquiry'
  )}&body=${encodeURIComponent(
    `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
  )}`;

  return (
    <PublicPageShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12 font-sans text-slate-300">
        <header className="pb-6 mb-8 border-b border-slate-800/80">
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-normal mb-2">
            Contact Us
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-400 leading-relaxed max-w-2xl">
            Need help with your account, security reporting, API access, or legal questions? Reach out using the contact details or form below.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Direct Contact Details */}
          <aside className="space-y-4">
            <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-2">
              <h2 className="text-sm font-medium text-white">Technical Support</h2>
              <p className="text-sm text-slate-400 leading-6">
                For account issues, bug reports, or platform assistance:
              </p>
              <a
                href="mailto:official.cybershieldx@gmail.com"
                className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline break-all inline-block"
              >
                official.cybershieldx@gmail.com
              </a>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-2">
              <h2 className="text-sm font-medium text-white">Security & Legal</h2>
              <p className="text-sm text-slate-400 leading-6">
                For vulnerability disclosures, privacy requests, or legal notices:
              </p>
              <a
                href="mailto:official.cybershieldx@gmail.com"
                className="text-sm text-cyan-400 hover:text-cyan-300 hover:underline break-all inline-block"
              >
                official.cybershieldx@gmail.com
              </a>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-1.5">
              <h2 className="text-sm font-medium text-white">Operations Location</h2>
              <p className="text-sm text-slate-400 leading-6">
                CyberShield X Technologies<br />
                Rajasthan, India
              </p>
            </div>
          </aside>

          {/* Clean Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="md:col-span-2 p-6 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-lg bg-[#030712] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-lg bg-[#030712] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-200 mb-1.5">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="How can we help?"
                className="w-full rounded-lg bg-[#030712] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200 mb-1.5">
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Write your question or request in detail..."
                className="w-full rounded-lg bg-[#030712] border border-slate-700/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="submit"
                disabled={sending}
                className="flex-1 py-2.5 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-sm transition-colors disabled:opacity-60 cursor-pointer"
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
              <a
                href={mailtoHref}
                className="py-2.5 px-4 rounded-lg border border-slate-700/80 hover:border-slate-500 text-slate-200 hover:text-white text-sm text-center transition-colors"
              >
                Email Directly
              </a>
            </div>
          </form>
        </div>
      </div>
    </PublicPageShell>
  );
}
