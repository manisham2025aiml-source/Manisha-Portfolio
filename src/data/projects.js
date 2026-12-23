import { siteConfig } from './config';

// Status options: 'Completed' | 'In Progress' (editable here)
export const featuredProjects = [
  {
    id: 'varnam',
    code: 'PORTAL // 01',
    title: 'VARNAM',
    subtitle: 'Smart Handicraft Authentication & Artisan Platform',
    status: 'In Progress',
    accent: '#FBBF24',
    secondaryAccent: '#FB7185',
    visualType: 'varnam',
    description:
      'A smart handicraft authentication platform that protects traditional Indian handicrafts and supports local artisans. A customer scans an RFID card attached to a product; the system reads its UID and opens the matching product page showing artisan details, product information and authenticity.',
    uniqueAspect:
      'Combines IoT hardware and web development to authenticate crafts and improve artisan visibility.',
    features: [
      'RFID-based product authentication',
      'ESP32 + RC522 scanner integration',
      'OLED (SSD1306) display for scan results',
      'Unique UID mapping per product',
      'Artisan and product information management',
      'Product verification and scan history',
      'Individual product pages',
      'Custom 3D-printed device enclosure with OLED window, USB-C port and cable gland',
    ],
    tech: [
      'React',
      'Node.js',
      'Express',
      'ESP32',
      'RC522 RFID',
      'OLED SSD1306',
      'JSON-based data storage',
    ],
    links: siteConfig.projects.varnam,
  },
  {
    id: 'queueless',
    code: 'PORTAL // 02',
    title: 'QueueLess',
    subtitle: 'Smart Queue Management System',
    status: 'In Progress',
    accent: '#14B8A6',
    secondaryAccent: '#22D3EE',
    visualType: 'queueless',
    description:
      'Reduces waiting time and overcrowding in educational institutions. Students join queues digitally, receive tokens and track position and estimated wait.',
    uniqueAspect:
      'Unified multi-counter campus service queuing with QR onboarding and mobile OTP verification.',
    features: [
      'Digital token generation',
      'QR-based queue joining',
      'Mobile OTP verification',
      'Real-time queue position tracking',
      'Estimated waiting time',
      'Priority queue management',
      'Notifications and queue updates',
      'Multiple campus services (fees, canteen, document verification)',
    ],
    tech: ['React', 'Node.js', 'Express', 'PWA', 'QR Code', 'OTP Integration'],
    links: siteConfig.projects.queueless,
  },
  {
    id: 'signbridge',
    code: 'PORTAL // 03',
    title: 'SignBridge',
    subtitle: 'Two-Way Sign Language Converter',
    status: 'Completed',
    accent: '#EC4899',
    secondaryAccent: '#9333EA',
    visualType: 'signbridge',
    description:
      'A full-stack accessibility app: speech/text to sign language via SVG fingerspelling glyphs, and sign-to-text using MediaPipe Hands with a client-side gesture classifier for real-time hand tracking. Packaged with clear usage instructions and accuracy disclaimers.',
    uniqueAspect:
      'Bridges bidirectional communication with lightweight SVG fingerspelling and transparent client-side gesture classification.',
    features: [
      'Speech/text to sign language conversion',
      'SVG fingerspelling glyphs',
      'Sign-to-text conversion via MediaPipe Hands',
      'Client-side gesture classifier for real-time hand tracking',
      'Clear usage instructions and accuracy disclaimers',
    ],
    tech: ['Python', 'Flask', 'MediaPipe Hands', 'SVG', 'JavaScript'],
    links: siteConfig.projects.signbridge,
  },
  {
    id: 'pulseworks',
    code: 'PORTAL // 04',
    title: 'PulseWorks AI',
    subtitle: 'Intelligent Productivity & Task Management Workspace',
    status: 'In Progress',
    accent: '#7C3AED',
    secondaryAccent: '#FDBA74',
    visualType: 'pulseworks',
    description:
      'A productivity workspace to organize tasks, monitor productivity and analyze progress through a centralized dashboard.',
    uniqueAspect:
      'Hardened frontend architecture featuring domain-allowlisted Axios API calls and Error Boundary fallback protection.',
    features: [
      'Interactive task dashboard',
      'Task creation and management',
      'Analytics and productivity tracking',
      'Settings management',
      'Multi-page navigation',
      'Axios API integration with domain allowlisting',
      'Error Boundary with fallback UI',
      'Reusable Navbar, Sidebar and Task Card components',
    ],
    tech: ['React', 'Vite', 'CSS', 'React Router DOM', 'Axios', 'JavaScript'],
    links: siteConfig.projects.pulseworks,
  },
];

export const moreProjects = [
  {
    id: 'zero-waste-kitchen',
    title: 'Zero Waste Kitchen Assistant',
    status: 'Completed',
    accent: '#14B8A6',
    description:
      'AI-based system that reduces food wastage by tracking ingredients and expiry dates, suggests recipes from available ingredients, alerts for items nearing expiry, and promotes sustainable food management.',
    tech: ['Python', 'Flask', 'SQLite', 'Pandas', 'Machine Learning'],
    links: siteConfig.projects.zeroWasteKitchen,
  },
  {
    id: 'ai-career-mentor',
    title: 'AI Career Mentor Website',
    status: 'Completed',
    accent: '#EC4899',
    description:
      'AI-powered career guidance website with homepage, services, exploration and contact sections, delivered as part of the InAmigos internship.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    links: siteConfig.projects.aiCareerMentor,
  },
];

export const ALL_PORTFOLIO_PROJECTS = [...featuredProjects, ...moreProjects];
