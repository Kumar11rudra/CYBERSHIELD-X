import React from 'react';
import LegalDocumentView from '../components/legal/LegalDocumentView';

const SECTIONS = [
  {
    id: 'overview',
    title: '1. Overview & Scope',
    content: [
      'CyberShield X ("the Platform", "we", "us", or "our") is operated by CyberShield X Technologies. This Privacy Policy explains how we collect, use, store, and protect personal information when you visit cybershieldx.in or use our services.',
      'This policy is aligned with the EU General Data Protection Regulation (GDPR) as well as India\'s Information Technology Act, 2000 and Digital Personal Data Protection (DPDP) Act, 2023.',
    ],
  },
  {
    id: 'data-collected',
    title: '2. Information We Collect',
    subsections: [
      {
        heading: 'Account Information',
        items: [
          'Full name and username chosen during registration',
          'Email address for verification, security alerts, and password recovery',
          'Optional mobile number for account identification',
          'Hashed password (stored using bcrypt, never in plaintext)',
        ],
      },
      {
        heading: 'Scan & Technical Data',
        items: [
          'Public URLs, domains, IP addresses, or file hashes submitted for analysis',
          'Generated scan summaries, risk ratings, and timestamps',
          'IP address, browser type, operating system, and security audit logs to protect against abuse',
        ],
      },
    ],
  },
  {
    id: 'how-we-use',
    title: '3. How We Use Information',
    content: [
      'To authenticate your session, verify your identity, and run requested diagnostic tools.',
      'To deliver optional threat alert notifications and respond to support or security inquiries.',
      'To prevent fraud, rate-limit abuse, enforce our Acceptable Use Policy, and satisfy legal obligations.',
    ],
    note: 'We never sell, rent, or trade your personal information to advertisers or third-party data brokers.',
  },
  {
    id: 'security',
    title: '4. Data Storage & Security',
    content: [
      'All network traffic is encrypted using HTTPS / TLS 1.2+ in production.',
      'Sensitive account fields are protected with AES-256 encryption at rest, and passwords are hashed with bcrypt (cost factor 12).',
      'Authentication relies on short-lived HttpOnly JWT session cookies paired with rotating refresh tokens.',
    ],
  },
  {
    id: 'retention',
    title: '5. Data Retention',
    items: [
      { label: 'Account Records', value: 'Kept active until you request account deletion in Settings.' },
      { label: 'Scan History', value: 'Retained for up to 12 months before automatic cleanup.' },
      { label: 'Audit Logs', value: 'Retained for up to 6 months for security monitoring.' },
      { label: 'Verification Codes', value: 'Deleted promptly once verified or expired (typically within 10 minutes).' },
    ],
  },
  {
    id: 'rights',
    title: '6. Your Privacy Rights',
    content: [
      '**Access & Correction:** You may review and update your profile information at any time in your account Settings.',
      '**Account Deletion:** You may permanently delete your account and associated records directly from Settings.',
      '**Data Portability & Objections:** You may export scan data or request processing restrictions by writing to official.cybershieldx@gmail.com.',
    ],
  },
  {
    id: 'third-party',
    title: '7. Third-Party Services',
    items: [
      { label: 'URLScan.io & VirusTotal', value: 'Public URLs and indicators checked during requested threat scans.' },
      { label: 'AbuseIPDB & ip-api', value: 'Target IP reputation and network geolocation checks.' },
      { label: 'Google Gemini & Groq', value: 'Security prompt and analysis processing without sharing your account credentials.' },
      { label: 'CIRCL Hashlookup', value: 'Cryptographic file hash verification.' },
    ],
  },
  {
    id: 'cookies',
    title: '8. Cookies & Local Storage',
    content: [
      'We use strictly necessary HttpOnly cookies to keep your authenticated session secure and localStorage to remember your theme, language, and cookie consent preference.',
      'We do not deploy third-party advertising trackers or cross-site tracking pixels. Read our Cookie Policy for full details.',
    ],
  },
  {
    id: 'children',
    title: '9. Children\'s Privacy',
    content: [
      'CyberShield X is designed for users aged 16 and older. If you believe someone under 16 has submitted personal information, please contact official.cybershieldx@gmail.com so we can remove it promptly.',
    ],
  },
  {
    id: 'contact',
    title: '10. Contact & Grievance Officer',
    content: [
      'For privacy questions, data access requests, or security notifications, contact our Grievance & Privacy team at official.cybershieldx@gmail.com. Standard requests are reviewed within 72 hours.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentView
      title="Privacy Policy"
      lastUpdated="Effective December 2026 · Version 2.1"
      summary="This Privacy Policy describes what information CyberShield X collects, why we collect it, how we protect it, and the rights available to you."
      relatedLinks={[
        { label: 'Terms of Service', to: '/terms' },
        { label: 'Cookie Policy', to: '/cookie-policy' },
        { label: 'official.cybershieldx@gmail.com', href: 'mailto:official.cybershieldx@gmail.com' },
      ]}
      sections={SECTIONS}
      footerNote="Last updated December 2026 · Aligned with GDPR, Indian IT Act 2000, and DPDP Act 2023."
    />
  );
}
