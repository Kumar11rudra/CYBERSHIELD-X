import React from 'react';
import LegalDocumentView from '../components/legal/LegalDocumentView';

const SECTIONS = [
  {
    id: 'acceptance',
    title: '1. Acceptance of Terms',
    content: [
      'By creating an account or accessing CyberShield X ("the Platform"), you confirm that you have read, understood, and agree to be bound by these Terms of Service.',
      'If you use CyberShield X on behalf of an organization, you confirm that you have the authority to accept these Terms for that organization.',
      'You must be at least 16 years of age to use the Platform. We may update these Terms from time to time, and continued use after an update means you accept the revised Terms.',
    ],
  },
  {
    id: 'permitted-use',
    title: '2. Permitted Use',
    items: [
      { label: 'Defensive Security', value: 'Analyzing URLs, IPs, domains, and file hashes for threats affecting you or your organization.' },
      { label: 'Authorized Research', value: 'Conducting security research strictly on systems you own or have explicit written permission to test.' },
      { label: 'Education', value: 'Learning cybersecurity analysis concepts and defensive practices in an academic or training context.' },
      { label: 'Incident Response', value: 'Investigating suspected security incidents within your own authorized infrastructure.' },
    ],
  },
  {
    id: 'prohibited',
    title: '3. Prohibited Activities',
    content: [
      '**Unauthorized scanning:** You may not scan, probe, or test systems, networks, or assets you do not own or lack explicit written authorization to assess.',
      '**Malicious use:** You may not use CyberShield X to facilitate attacks, deliver exploits, or cause harm to any third party.',
      '**Automated abuse:** You may not programmatically scrape, bulk-query, or bypass rate limits and usage quotas.',
      '**Multiple-account bypass:** You may not register multiple accounts to circumvent rate limits or access controls.',
      '**False reporting:** You may not submit fabricated threat reports or falsified indicators.',
      '**Commercial redistribution:** You may not resell or commercially redistribute scan outputs without prior written authorization.',
    ],
    note: 'Violating these rules may result in immediate account suspension or termination and, where required by law, reporting to relevant authorities.',
  },
  {
    id: 'account',
    title: '4. Account & Security Responsibilities',
    content: [
      'You are responsible for keeping your login credentials, recovery codes, and registered passkeys secure and for all activity performed under your account.',
      'Please notify us promptly at official.cybershieldx@gmail.com if you suspect unauthorized access to your account.',
      'CyberShield X uses industry-standard safeguards including bcrypt password hashing, HttpOnly authentication cookies, and optional biometric WebAuthn passkeys and Two-Factor Authentication.',
    ],
  },
  {
    id: 'third-party-services',
    title: '5. API & Third-Party Services',
    content: [
      'When you submit a public URL, IP address, domain, or file hash for inspection, that indicator may be checked against integrated threat intelligence services such as URLScan.io, VirusTotal, AbuseIPDB, Have I Been Pwned, and CIRCL Hashlookup.',
      'AI-assisted analysis features process your submitted security context through Google Gemini AI or Groq without sharing your account credentials.',
      'Third-party intelligence providers remain responsible for the availability and accuracy of their own datasets.',
    ],
  },
  {
    id: 'intellectual-property',
    title: '6. Intellectual Property',
    content: [
      'All platform source code, interface designs, documentation, and branding belong to CyberShield X Technologies.',
      'Diagnostic reports generated for your targets are provided for your personal or internal organizational use.',
    ],
  },
  {
    id: 'disclaimer',
    title: '7. Disclaimer of Warranties',
    content: [
      'CyberShield X is provided on an "as is" and "as available" basis without warranties of any kind, whether express or implied.',
      'Threat intelligence and automated scanners are probabilistic tools; false positives and false negatives can occur.',
      'Results should support, rather than replace, professional security audits and human engineering judgment.',
    ],
  },
  {
    id: 'liability',
    title: '8. Limitation of Liability',
    content: [
      'To the fullest extent permitted by law, CyberShield X Technologies shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Platform.',
      'Total aggregate liability for any claim relating to these Terms will not exceed the amount paid by you for CyberShield X services in the 12 months preceding the claim.',
    ],
  },
  {
    id: 'termination',
    title: '9. Account Termination',
    content: [
      'You may permanently delete your account at any time from your Settings page. Associated personal records are removed in accordance with our Privacy Policy.',
      'We may suspend or terminate access if an account violates these Terms or creates risk to platform stability or security.',
    ],
  },
  {
    id: 'governing-law',
    title: '10. Governing Law & Contact',
    content: [
      'These Terms are governed by the laws of India, including the Information Technology Act, 2000.',
      'If you have questions about these Terms of Service, please contact us at official.cybershieldx@gmail.com.',
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalDocumentView
      title="Terms of Service"
      lastUpdated="Effective December 2026 · Version 2.1"
      summary="Please read these Terms of Service carefully before using CyberShield X. By accessing or using our platform, you agree to be bound by these terms."
      relatedLinks={[
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Acceptable Use Policy', to: '/acceptable-use' },
        { label: 'official.cybershieldx@gmail.com', href: 'mailto:official.cybershieldx@gmail.com' },
      ]}
      sections={SECTIONS}
      footerNote="Last updated December 2026 · CyberShield X Technologies · Governed by the laws of India."
    />
  );
}
