import React from 'react';
import LegalDocumentView from '../components/legal/LegalDocumentView';

const SECTIONS = [
  {
    id: 'what-are-cookies',
    title: '1. What Are Cookies',
    content: [
      'Cookies are small text files stored in your browser to keep you signed in securely and remember essential preferences.',
      'CyberShield X uses strictly necessary authentication cookies alongside local browser storage for interface settings.',
    ],
  },
  {
    id: 'how-we-use',
    title: '2. Cookies & Storage We Use',
    items: [
      { label: 'Authentication Cookies', value: 'HttpOnly, Secure JWT access and refresh cookies used solely to maintain your signed-in session and protect against CSRF/XSS.' },
      { label: 'Local Preferences', value: 'Browser localStorage entries that remember your chosen language, theme preference, and cookie banner decision.' },
      { label: 'Advertising Trackers', value: 'None. We do not use third-party ad networks, tracking pixels, or cross-site behavioral profiling.' },
    ],
  },
  {
    id: 'managing-cookies',
    title: '3. Managing Your Cookie Settings',
    content: [
      'You can inspect, block, or clear cookies at any time through your browser settings. Please note that disabling essential authentication cookies will prevent signing into protected tools.',
      'If you have questions about cookies on CyberShield X, write to official.cybershieldx@gmail.com.',
    ],
  },
];

export default function CookiePolicyPage() {
  return (
    <LegalDocumentView
      title="Cookie Policy"
      lastUpdated="Effective December 2026 · Version 2.0"
      summary="This Cookie Policy explains how CyberShield X uses essential authentication cookies and local browser storage without cross-site tracking."
      relatedLinks={[
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Terms of Service', to: '/terms' },
      ]}
      sections={SECTIONS}
    />
  );
}
