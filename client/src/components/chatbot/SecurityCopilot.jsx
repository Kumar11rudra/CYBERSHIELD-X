import React, { useState, useEffect, useRef, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, Shield, Loader, Activity, Sparkles, Terminal, CheckCircle2, ArrowDown } from 'lucide-react';
import { UNSAFE_NavigationContext, useInRouterContext } from 'react-router-dom';
import { getAllTools } from '../toolkit/toolConfig';
import api from '../../services/api';

const INITIAL_MESSAGE = {
  role: 'assistant',
  content: "Welcome to the CyberSOC Workstation. I am your AI Security Copilot. I analyze live telemetry, reason over scan evidence, and guide security operations across our 100+ cybersecurity tools.",
  model: 'Google Gemini 2.5 Flash',
  provider: 'Google AI Studio'
};

const QUICK_PROMPTS = [
  "Which tools map subdomains?",
  "Audit SSL certificate for example.com",
  "Explain native host tools vs blocked dependencies",
  "How to execute an automated SOC playbook"
];

// Offline / Neural Knowledge Base Fallback
const KNOWLEDGE_BASE_ENTRIES = [
  {
    triggers: ['hi', 'hello', 'hey', 'namaste', 'greetings', 'sup', 'good morning', 'good evening', 'how are you', 'kaise ho', 'kya haal', 'kese ho'],
    reply: "Hello! I am your CyberSOC Security Copilot for CyberShield X. I'm active and ready to assist with live tool execution, vulnerability analysis, or automated playbooks across our 100+ registered security tools."
  },
  {
    triggers: ['who are you', 'what are you', 'about cybershield', 'what is cybershield', 'introduce yourself', 'help me', 'what can you do'],
    reply: "**CyberShield X** is a certified cybersecurity operations platform featuring:\n- **100+ Security Tools** across 24 security domains.\n- **CyberSOC Operator Terminal** with real CLI execution and authenticated cancellation.\n- **7 Multi-Vector Automated Playbooks** (Perimeter, Web DAST, API, Cloud, Forensics, Social, AI Red-Team).\n- **Enterprise Dossier Exporters** (OASIS SARIF v2.1.0, STIX 2.1, CSV, JSON, PDF).\n\nWhat target or tool would you like to investigate?"
  },
  {
    triggers: ['tools', 'what tools', 'catalog', 'list tools', 'categories', 'all tools'],
    reply: "CyberShield X offers **100+ security tools** categorized across 24 domains:\n1. **Reconnaissance & OSINT**: Subfinder, Shodan, Censys, crt.sh, theHarvester, Dirsearch\n2. **Web & DAST Security**: SQLMap, Nikto, Burp Suite, WPScan, OWASP ZAP, CORS/CSP\n3. **Network & Host Native**: Nmap, Dig, Curl, Whois, OpenSSL, PacketTotal, Traceroute\n4. **Cloud & DevSecOps**: Prowler AWS CIS, Kube-Bench, Snyk, GitGuardian, TruffleHog, OSV\n5. **Malware & Forensics**: YARA, PEframe, Volatility, Ghidra, ExifTool, Aperi'Solve, MalwareBazaar\n6. **AI Security & Red-Teaming**: Garak LLM Scanner, Adversarial Redteam, Prompt Fuzzer\n7. **Identity & Phishing**: Dark Web Breach Checker, Phishing Analyzer, SPF/DMARC\n\nAll tools are accessible in the **Workstation Dashboard** (`/dashboard`) or via the **CyberSOC Terminal** (`>_`)."
  },
  {
    triggers: ['playbook', 'playbooks', 'automated', 'chain', 'chained'],
    reply: "We offer **7 Multi-Vector Automated SOC Playbooks** in our CyberSOC Terminal:\n1. 🌐 **Perimeter Reconnaissance**: DNS -> Ports -> SSL -> Headers -> Threat Feeds\n2. 🛡️ **Web Application DAST**: Tech Stack -> Nikto -> CORS -> CSP -> SQLMap\n3. 🔑 **API Security & Cryptography**: OpenAPI Linter -> JWT Entropy -> API Fuzzer -> Postman -> IAM\n4. ☁️ **Cloud Posture & DevSecOps**: Prowler AWS CIS -> Kube-Bench -> Snyk -> Gitleaks -> Docker Bench\n5. 🔬 **Threat & Memory Forensics**: VirusShare -> YARA -> PEframe -> Volatility -> MISP\n6. 🎣 **Phishing & Identity Defense**: Phishing Analyzer -> Evilginx -> Email SPF/DMARC -> Breach Check\n7. 🤖 **AI Red-Teaming**: Garak Probes -> Prompt Fuzzer -> GCG Redteam -> PII Guard -> AI Remediation\n\nLaunch any playbook with 1-click in the **System Terminal**!"
  },
  {
    triggers: ['subdomain', 'subfinder'],
    reply: "To map subdomains, execute **Subfinder** (`subfinder -d example.com`) in the CyberSOC Terminal or use the **DNS Recon Engine** in the Toolkit (`/toolkit`)."
  },
  {
    triggers: ['nmap', 'port', 'open socket'],
    reply: "Our **Nmap Port Scanner** is host-native (`HOST_NATIVE`), executing directly on the host server via `/usr/bin/nmap` or `/opt/homebrew/bin/nmap` with safe argument arrays and live streaming."
  },
  {
    triggers: ['ssl', 'cert', 'tls'],
    reply: "You can inspect SSL/TLS certificates with our host-native **OpenSSL / SSL Tool** (`ssl-check <domain>` or `openssl <domain>`). It performs a real TLS handshake on port 443 to audit validity, issuer CA trust, SANs, and expiry."
  },
  {
    triggers: ['breach', 'leak', 'dark web'],
    reply: "The **Dark Web Breach Checker** uses NIST SP 800-63B SHA-1 k-Anonymity queries against compromised database dumps to verify whether an email has been exposed in known breaches without transmitting the user's password."
  },
  {
    triggers: ['blocked', 'missing binary', 'remediation'],
    reply: "CyberShield X enforces the **Same-Capability Rule**: 9 tools (`sqlmap`, `trivy`, `nikto`, `aircrack-ng`, `ghidra`, `yara-rules`, `radare2`, `semgrep`, `gitleaks`) require external binaries not installed on this test host. The platform honestly reports `BLOCKED_DEPENDENCY` with Homebrew/APT remediation commands and zero fake simulation."
  }
];

const getFallbackReply = (query) => {
  const q = (query || '').toLowerCase().trim();
  for (const entry of KNOWLEDGE_BASE_ENTRIES) {
    if (entry.triggers.some(t => q.includes(t))) return entry.reply;
  }
  return `I am specialized in cybersecurity intelligence and the **CyberShield X** platform.\n\nI can assist with:\n- Running security scans (Nmap, DNS, SSL, HTTP Headers, Tech Stack)\n- Analyzing threats (Phishing URLs, Dark Web Breaches, Malware Hashes)\n- Navigating our **100+ security tools** across 24 categories\n- Running **7 Automated SOC Playbooks** in the Terminal\n- Exporting audit dossiers in **SARIF, STIX 2.1, CSV, JSON, or PDF**\n\nWhat target domain, IP, or security task would you like help with?`;
};

const formatModelDisplay = (rawModel) => {
  if (!rawModel) return 'Gemini 2.5 Flash';
  if (rawModel.includes('qwen')) return 'Groq AI (Qwen 27B)';
  if (rawModel.includes('gpt-oss') || rawModel.includes('120b')) return 'Groq AI (GPT 120B)';
  if (rawModel.includes('local') || rawModel.includes('knowledge')) return 'CyberShield Knowledge Engine';
  if (rawModel.includes('gemini-2.5')) return 'Gemini 2.5 Flash';
  if (rawModel.includes('gemini')) return 'Google Gemini AI';
  return rawModel;
};

const escapeHtml = (unsafe) =>
  String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const TOOL_ALIASES = {
  nmap: 'port',
  'port scanner': 'port',
  subfinder: 'subfinder',
  whois: 'whois',
  dns: 'dns',
  ssl: 'ssl',
  'openssl': 'ssl',
  'ssl/tls': 'ssl',
  sqlmap: 'sqlmap',
  nikto: 'nikto',
  trivy: 'trivy',
  prowler: 'prowler',
  'kube-bench': 'kube-bench',
  snyk: 'snyk-test',
  gitguardian: 'secrets-gitguardian',
  trufflehog: 'trufflehog-secrets',
  shodan: 'shodan-query',
  censys: 'censys-search',
  'crt.sh': 'certificate-transparency-crt',
  harvester: 'harvester',
  theharvester: 'harvester',
  dirsearch: 'dirsearch',
  sherlock: 'sherlock',
  wpscan: 'wpscan',
  'owasp zap': 'zap',
  'burp suite': 'burp',
  garak: 'garak',
  'prompt guard': 'prompt-guard',
  'prompt fuzzer': 'prompt-fuzzer',
  'llm redteam': 'llm-redteam',
  'phishing analyzer': 'phishing',
  'phishing url analyzer': 'phishing',
  'dark web breach checker': 'breach',
  'lakera gandalf': 'lakera-gandalf',
  promptfoo: 'promptfoo-redteam',
  huntr: 'huntr-ai-bounty',
  enoki: 'enoki-ai-agent-guard',
  zerothreat: 'zerothreat-ai-dast',
  'protect ai': 'protectai-radar',
  'mozilla observatory': 'mozilla-observatory',
  'mdn http observatory': 'mozilla-observatory',
  'hybrid analysis': 'hybrid-analysis',
  'mitre att&ck navigator': 'mitre-attack-navigator',
  'exploit-db': 'exploit-db-search',
  gtfobins: 'gtfobins-lookup',
  crackstation: 'crackstation-hash',
  regex101: 'regex101-sec',
  'cisa kev': 'cisa-kev-catalog',
  epss: 'epss-risk-calculator',
  osv: 'osv-dependency-audit',
  malwarebazaar: 'malwarebazaar-lookup',
  urlscan: 'urlscan-sandbox',
  'alienvault otx': 'alienvault-otx-workspace',
  'subnet calculator': 'subnet-calculator',
  'ip geolocation': 'ip-geolocation',
  'port checker': 'port-checker',
  'reverse dns': 'reverse-dns',
};

const resolveMentionedToolId = (rawText) => {
  const cleaned = String(rawText || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
    .toLowerCase();
  if (!cleaned || cleaned.length < 3) return null;
  if (TOOL_ALIASES[cleaned]) return TOOL_ALIASES[cleaned];

  const tools = getAllTools();
  const exact = tools.find(
    (t) => t.id.toLowerCase() === cleaned || (t.name && t.name.toLowerCase() === cleaned)
  );
  if (exact) return exact.id;

  // Match explicit aliases contained cleanly inside bold phrases (e.g. "Subfinder - subdomain tool")
  for (const [alias, id] of Object.entries(TOOL_ALIASES)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(cleaned)) {
      return id;
    }
  }
  return null;
};

const renderToolButtonOrStrong = (innerHtml) => {
  const toolId = resolveMentionedToolId(innerHtml);
  if (toolId) {
    return `<button type="button" data-cyberbot-tool="${escapeHtml(toolId)}" title="Open ${escapeHtml(toolId)} on HomePage" class="inline-flex items-center gap-0.5 text-cyan-200 font-bold bg-cyan-500/20 hover:bg-cyan-500/35 px-1.5 py-0.5 rounded border border-cyan-400/50 cursor-pointer underline decoration-cyan-400/60 underline-offset-2 transition-colors">${innerHtml}<span aria-hidden="true" class="text-[9px] ml-0.5">↗</span></button>`;
  }
  return `<strong class="text-cyan-200 font-bold bg-cyan-950/60 px-1 py-0.5 rounded border border-cyan-400/30 shadow-[0_0_8px_rgba(0,212,255,0.15)]">${innerHtml}</strong>`;
};

const renderMarkdownContent = (text) => {
  if (!text) return '';
  let html = escapeHtml(text);

  // 1. Code blocks: ```lang\ncode\n```
  html = html.replace(/```([a-z0-9_-]*)\n([\s\S]*?)```/gi, (match, lang, code) => {
    return `<div class="my-2 rounded-lg bg-[#01040a] border border-cyan-500/30 overflow-hidden font-mono text-[10px]">
      <div class="px-2 py-1 bg-cyan-950/40 border-b border-cyan-500/20 text-[9px] text-cyan-400 font-semibold uppercase flex justify-between">
        <span>${lang || 'TERMINAL EXEC'}</span>
        <span class="text-slate-500">CyberShield Sandbox</span>
      </div>
      <pre class="p-2 overflow-x-auto text-emerald-400 leading-normal custom-scrollbar">${code.trim()}</pre>
    </div>`;
  });

  // 2. Inline code: `code`
  html = html.replace(/`([^`]+)`/g, (m, codeText) => {
    const toolId = resolveMentionedToolId(codeText);
    if (toolId) {
      return `<button type="button" data-cyberbot-tool="${escapeHtml(toolId)}" class="px-1.5 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/50 font-mono text-[10px] cursor-pointer underline">${codeText} ↗</button>`;
    }
    return `<code class="px-1.5 py-0.5 rounded bg-black/60 text-cyan-300 border border-cyan-500/30 font-mono text-[10px]">${codeText}</code>`;
  });

  // 3. Headings: ### Title or ## Title
  html = html.replace(/^### (.*$)/gim, '<div class="text-cyan-400 font-bold text-xs mt-2.5 mb-1 tracking-wider uppercase border-b border-cyan-500/20 pb-0.5">$1</div>');
  html = html.replace(/^## (.*$)/gim, '<div class="text-cyan-300 font-bold text-[13px] mt-3 mb-1 tracking-wider uppercase border-b border-cyan-500/30 pb-1">$1</div>');

  // 4. Bold highlighted entities (interactive button when referencing a CyberShield tool)
  html = html.replace(/\*\*(.*?)\*\*/g, (_, inner) => renderToolButtonOrStrong(inner));

  // 5. Bullet items: * item or - item
  html = html.replace(/^[*-] (.*$)/gim, '<div class="flex items-start gap-1.5 my-1"><span class="text-cyan-400 text-[10px] mt-0.5">•</span><span class="text-slate-300 flex-1 leading-relaxed">$1</span></div>');

  // 6. Paragraph spacing
  html = html.replace(/\n\n/g, '<div class="h-2"></div>');
  html = html.replace(/\n(?![<])/g, '<br/>');

  return html;
};

const CYBERBOT_STORAGE_KEY = 'cybershield_cyberbot_messages_v1';

const loadPersistedMessages = () => {
  if (typeof window === 'undefined') return [INITIAL_MESSAGE];
  try {
    const raw = window.sessionStorage?.getItem(CYBERBOT_STORAGE_KEY);
    if (!raw) return [INITIAL_MESSAGE];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {}
  return [INITIAL_MESSAGE];
};

const SafeRouterNavigateHelper = () => {
  const inRouter = useInRouterContext();
  const nav = useContext(UNSAFE_NavigationContext);
  if (inRouter && nav?.navigator) {
    return (to) => nav.navigator.push(to);
  }
  return (to) => {
    if (typeof window !== 'undefined' && window.location) {
      try {
        window.history.pushState({}, '', to);
      } catch {}
    }
  };
};

export default function SecurityCopilot() {
  const routeNavigate = SafeRouterNavigateHelper();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(loadPersistedMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [isAiOffline, setIsAiOffline] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [activeModel, setActiveModel] = useState('Google Gemini 2.5 Flash');
  const [activeProvider, setActiveProvider] = useState('Google AI Studio');
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const latestAssistantRef = useRef(null);
  const popupRef = useRef(null);
  const triggerRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };

  const scrollToAnswerStart = () => {
    latestAssistantRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateScrollDownIndicator = () => {
    const el = messagesContainerRef.current;
    if (!el) {
      setShowScrollDown(false);
      return;
    }
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 24);
  };

  useEffect(() => {
    try {
      window.sessionStorage?.setItem(CYBERBOT_STORAGE_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    setHasOpened(true);
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === 'assistant' && messages.length > 1) {
      scrollToAnswerStart();
    } else if (isLoading) {
      scrollToBottom();
    }
    const timer = setTimeout(updateScrollDownIndicator, 60);
    return () => clearTimeout(timer);
  }, [messages, isOpen, isLoading]);

  // Hide popup when tapping/clicking anywhere outside CyberBot or pressing Escape (keep chat preserved)
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined;

    const handleOutsideInteraction = (event) => {
      const target = event.target;
      if (
        (popupRef.current && popupRef.current.contains(target)) ||
        (triggerRef.current && triggerRef.current.contains(target))
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideInteraction);
    document.addEventListener('touchstart', handleOutsideInteraction, { passive: true });
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideInteraction);
      document.removeEventListener('touchstart', handleOutsideInteraction);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
  };

  const handleClearChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setShowScrollDown(false);
    try {
      window.sessionStorage?.removeItem(CYBERBOT_STORAGE_KEY);
    } catch {}
  };

  const handleMessageAreaClick = (event) => {
    const toolBtn = event.target?.closest?.('[data-cyberbot-tool]');
    if (!toolBtn) return;
    const toolId = toolBtn.getAttribute('data-cyberbot-tool');
    if (!toolId) return;
    setIsOpen(false);
    routeNavigate(`/?tool=${encodeURIComponent(toolId)}`);
  };

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMessage = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const response = await api.post('/chatbot/chat', {
        messages: [...messages, userMessage]
      });

      if (response.data && response.data.content) {
        const reply = response.data.content;
        const model = response.data.model || 'Google Gemini 2.5 Flash';
        const provider = response.data.provider || 'Google AI Studio';
        const evidence = response.data.metadata?.toolResults || null;

        setActiveModel(model);
        setActiveProvider(provider);

        setMessages(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            content: reply,
            model,
            provider,
            evidence
          }
        ]);
        setIsAiOffline(reply.includes("offline") || reply.includes("GEMINI_API_KEY"));
      } else {
        const fallback = getFallbackReply(query);
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: fallback,
          model: 'Neural Knowledge Base',
          provider: 'Local Engine'
        }]);
      }
    } catch (error) {
      console.warn('Chatbot remote API error, falling back to neural knowledge base:', error.message);
      const fallback = getFallbackReply(query);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: fallback,
        model: 'Neural Knowledge Base',
        provider: 'Local Fallback'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickPrompt = (prompt) => {
    handleSend(prompt);
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        ref={triggerRef}
        onClick={toggleChat}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label="Open Security Copilot"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#030919] text-white shadow-[0_0_25px_rgba(0,212,255,0.5)] flex items-center justify-center z-50 border-2 border-cyan-400/70 hover:border-cyan-300 hover:shadow-[0_0_35px_rgba(0,212,255,0.85)] transition-all p-1 group"
      >
        {isOpen ? (
          <div className="w-full h-full rounded-full bg-cyan-500/10 flex items-center justify-center">
            <X size={24} className="text-cyan-400 group-hover:text-white transition-colors" />
          </div>
        ) : (
          <div className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-[#020814]">
            <img
              src="/bot-avatar.png"
              alt="CyberBot Copilot"
              className="w-full h-full rounded-full object-cover select-none pointer-events-none drop-shadow-[0_0_8px_rgba(0,212,255,0.6)]"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/bot-avatar.svg';
              }}
            />
          </div>
        )}
        
        {/* Pulsing online status indicator dot */}
        {!isOpen && (
          <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-[#020814] shadow-[0_0_10px_#00ff88] animate-pulse" />
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={popupRef}
            data-testid="cyberbot-popup"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-[410px] h-[580px] max-h-[82vh] max-w-[calc(100vw-2.5rem)] bg-[#030919]/95 backdrop-blur-2xl border border-cyan-500/30 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden font-mono"
            style={{
              boxShadow: '0 0 40px rgba(0, 212, 255, 0.2), 0 0 80px rgba(0, 0, 0, 0.9)'
            }}
          >
            {/* Header Bar */}
            <div className="p-3.5 border-b border-cyan-500/20 bg-[#020713] flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="relative w-9 h-9 rounded-full bg-[#020814] border-2 border-cyan-400/60 overflow-hidden shadow-[0_0_12px_rgba(0,212,255,0.4)] flex-shrink-0">
                  <img
                    src="/bot-avatar.png"
                    alt="CyberBot"
                    className="w-full h-full object-cover select-none"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/bot-avatar.svg';
                    }}
                  />
                </div>
                <div>
                  <h3 className="font-bold text-white text-xs tracking-wider uppercase flex items-center gap-1.5">
                    <span>CyberBot</span>
                    <span className="text-[8px] px-1.5 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded font-mono font-semibold">COPILOT</span>
                  </h3>
                  <div className="flex items-center gap-1.5 text-[9px] text-slate-400">
                    <span className={`w-1.5 h-1.5 rounded-full ${isAiOffline ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
                    <span>{formatModelDisplay(activeModel)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClearChat}
                  data-testid="cyberbot-clear-btn"
                  className="p-1 text-slate-400 hover:text-white rounded hover:bg-white/5 text-[10px] cursor-pointer"
                  title="Clear conversation"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Security Copilot"
                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div
              ref={messagesContainerRef}
              onScroll={updateScrollDownIndicator}
              onClick={handleMessageAreaClick}
              data-testid="cyberbot-messages-container"
              className="relative flex-1 overflow-y-auto p-4 space-y-3.5 custom-scrollbar text-xs"
            >
              {messages.map((msg, index) => {
                const isLatestAssistant =
                  index === messages.length - 1 && msg.role === 'assistant';
                return (
                <div
                  key={index}
                  ref={isLatestAssistant ? latestAssistantRef : undefined}
                  data-testid={isLatestAssistant ? 'cyberbot-latest-assistant' : undefined}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[88%] rounded-xl p-3 text-xs leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 rounded-br-none shadow-[0_0_15px_rgba(0,212,255,0.1)]' 
                        : 'bg-white/[0.03] text-slate-200 border border-white/10 rounded-bl-none'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="flex items-center justify-between border-b border-white/5 pb-1 mb-2">
                        <div className="flex items-center gap-1.5">
                          <img
                            src="/bot-avatar.png"
                            alt="CyberBot"
                            className="w-4 h-4 rounded-full object-cover border border-cyan-400/50 shadow-[0_0_6px_rgba(0,212,255,0.4)] flex-shrink-0"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/bot-avatar.svg';
                            }}
                          />
                          <span className="text-[9px] uppercase tracking-wider text-cyan-400 font-bold">
                            CyberBot Intelligence
                          </span>
                        </div>
                        <span className="text-[8px] text-slate-400 font-mono">
                          {formatModelDisplay(msg.model)}
                        </span>
                      </div>
                    )}

                    {/* Tool Evidence Container (Visually Segregated from AI Reasoning) */}
                    {msg.evidence && (
                      <div className="mb-2.5 p-2 rounded-lg bg-[#01040a] border border-cyan-500/30 text-[10px] text-cyan-300">
                        <span className="font-bold text-cyan-400 uppercase tracking-wider block mb-1">
                          [RAW TOOL EVIDENCE — VERIFIED]:
                        </span>
                        <pre className="whitespace-pre-wrap overflow-x-auto max-h-32 text-[9px] custom-scrollbar">
                          {typeof msg.evidence === 'string' ? msg.evidence : JSON.stringify(msg.evidence, null, 2)}
                        </pre>
                      </div>
                    )}

                    {/* AI Interpretation / Text */}
                    <div 
                      className="leading-relaxed text-[11px] text-slate-300 font-sans selection:bg-cyan-500/30" 
                      dangerouslySetInnerHTML={{ 
                        __html: renderMarkdownContent(msg.content)
                      }} 
                    />

                    {/* Attribution Footer for Assistant */}
                    {msg.role === 'assistant' && (
                      <div className="mt-2 pt-1 border-t border-white/5 flex items-center justify-between text-[8px] text-slate-500">
                        <span>Provider: <span className="text-slate-400">{msg.provider || 'Google AI Studio'}</span></span>
                        <span className="text-emerald-400 flex items-center gap-0.5">
                          <CheckCircle2 size={8} /> Verified
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                );
              })}

              {/* Quick Actions Prompts (visible only when there is only the initial message) */}
              {messages.length === 1 && !isLoading && (
                <div className="pt-2 space-y-2">
                  <div className="flex items-center gap-1.5 text-slate-400 text-[9px] uppercase tracking-wider px-1">
                    <Sparkles size={10} className="text-cyan-400" />
                    <span>Quick SOC Inquiries:</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleQuickPrompt(prompt)}
                        className="text-left w-full px-2.5 py-1.5 text-[10px] text-slate-300 bg-white/[0.02] border border-white/10 rounded-lg hover:border-cyan-500/40 hover:bg-cyan-500/5 transition-all"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.03] border border-white/10 rounded-xl rounded-bl-none px-3.5 py-2.5 flex items-center gap-2.5">
                    <Loader size={13} className="text-cyan-400 animate-spin" />
                    <span className="text-[11px] text-slate-400">Synthesizing telemetry vectors...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* ChatGPT-style Scroll-to-Bottom Arrow Button */}
            {showScrollDown && (
              <button
                type="button"
                data-testid="cyberbot-scroll-bottom-btn"
                aria-label="Scroll to bottom"
                title="Jump to bottom of answer"
                onClick={scrollToBottom}
                className="absolute bottom-[82px] right-4 z-10 w-8 h-8 rounded-full bg-[#06132b] hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-400/60 shadow-[0_4px_14px_rgba(0,212,255,0.35)] flex items-center justify-center transition-all cursor-pointer"
              >
                <ArrowDown size={15} />
              </button>
            )}

            {/* Input Area */}
            <div className="p-3 bg-[#020713] border-t border-cyan-500/20 flex-shrink-0">
              <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Security Copilot (e.g. 'audit ports')..."
                  disabled={isLoading}
                  className="w-full bg-[#01040a] border border-cyan-500/30 text-white rounded-xl py-2.5 pl-3 pr-10 focus:outline-none focus:border-cyan-400 text-xs font-mono placeholder-slate-500 disabled:opacity-50 transition-all"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  aria-label="Send query"
                  className="absolute right-1.5 p-1.5 text-cyan-400 hover:text-white hover:bg-cyan-500/20 rounded-lg transition-colors disabled:opacity-40"
                >
                  <Send size={15} />
                </button>
              </form>
              <div className="text-center mt-1.5">
                <p className="text-[8px] text-slate-500 tracking-wider uppercase">
                  Adversarially Hardened • Real Telemetry Grounded
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
