import React from 'react';
import LegalDocumentView from '../components/legal/LegalDocumentView';

const SECTIONS = [
  {
    id: 'encryption',
    title: '1. Data Protection & Encryption',
    content: [
      '**AES-256 Encryption at Rest:** Sensitive stored profile attributes and vault items are encrypted using AES-256 before persistence.',
      '**Session & Cookie Integrity:** Signed access and refresh JWTs are delivered via HttpOnly, Secure cookies with server-side session revocation.',
    ],
  },
  {
    id: 'authentication',
    title: '2. Identity, Access Control & Network Hardening',
    content: [
      '**Password Hashing:** User passwords are salted and hashed with bcrypt (cost factor 12) and are never stored in plaintext.',
      '**Zero-Trust Controls:** Administrative APIs enforce role verification, CSRF origin validation, IP firewall rules, rate limiting, and optional WebAuthn FIDO2 biometric passkeys and TOTP 2FA.',
    ],
  },
  {
    id: 'disclosure',
    title: '3. Vulnerability Disclosure (RFC 9116)',
    content: [
      'If you discover a potential security issue affecting CyberShield X, please report it responsibly to official.cybershieldx@gmail.com or through GitHub Security Advisories.',
      'Please include reproduction steps, the affected URL or endpoint, and potential security impact so our team can investigate and resolve the report quickly.',
    ],
  },
];

export default function SecurityInformationPage() {
  return (
    <LegalDocumentView
      title="Security Information"
      lastUpdated="Effective December 2026 · Version 2.0"
      summary="An overview of the encryption standards, authentication controls, and vulnerability disclosure process protecting CyberShield X."
      relatedLinks={[
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Terms of Service', to: '/terms' },
        { label: 'Contact Security Team', to: '/contact' },
      ]}
      sections={SECTIONS}
    />
  );
}
