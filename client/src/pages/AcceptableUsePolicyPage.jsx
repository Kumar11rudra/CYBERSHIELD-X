import React from 'react';
import LegalDocumentView from '../components/legal/LegalDocumentView';

const SECTIONS = [
  {
    id: 'permitted-scope',
    title: '1. Permitted Scanning & Research Scope',
    items: [
      { label: 'Defensive Diagnostics', value: 'Inspecting public domain records (DNS, SSL/TLS, HTTP headers, WHOIS) and monitoring assets you own or manage.' },
      { label: 'Authorized Testing', value: 'Testing or researching infrastructure only where you hold explicit written permission from the asset owner.' },
      { label: 'Security Education', value: 'Using CyberShield X tools for defensive learning, blue-team training, and lawful incident response.' },
    ],
  },
  {
    id: 'prohibited-conduct',
    title: '2. Prohibited Activities',
    content: [
      '**Unauthorized testing:** Do not run scans, fuzzers, or probes against third-party infrastructure without explicit written authorization.',
      '**Automated scraping or evasion:** Do not bulk-scrape platform endpoints or bypass authentication or rate limits.',
      '**Phishing or impersonation:** Do not use platform telemetry or utilities to impersonate brands or assist social engineering.',
      '**Service disruption:** Do not attempt SSRF probing against internal/loopback addresses or disrupt platform availability.',
    ],
  },
  {
    id: 'enforcement',
    title: '3. Enforcement & Reporting',
    content: [
      'Requests targeting restricted private/loopback ranges or violating rate protections are automatically blocked and logged.',
      'Repeated or severe violations lead to account suspension and, where appropriate, reporting to relevant CERT or legal authorities. Inquiries: official.cybershieldx@gmail.com.',
    ],
  },
];

export default function AcceptableUsePolicyPage() {
  return (
    <LegalDocumentView
      title="Acceptable Use Policy"
      lastUpdated="Effective December 2026 · Version 2.0"
      summary="This Acceptable Use Policy sets clear boundaries so CyberShield X remains safe, lawful, and focused on authorized defensive cybersecurity."
      relatedLinks={[
        { label: 'Terms of Service', to: '/terms' },
        { label: 'Privacy Policy', to: '/privacy' },
      ]}
      sections={SECTIONS}
    />
  );
}
