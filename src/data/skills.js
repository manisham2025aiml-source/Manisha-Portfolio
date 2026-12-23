export const skillsData = {
  heading: 'MY TECH UNIVERSE',
  subtitle:
    'An interconnected web of verified resume fundamentals and technologies applied across real-world builds.',

  // Group 1: Exact Resume Skills (NO percentages, NO proficiency bars)
  resumeGroup: {
    label: 'FROM RESUME',
    badge: 'Verified Resume Core',
    description: 'Foundational computer science, machine learning, web, database, and data libraries.',
    categories: [
      {
        id: 'core',
        title: 'Core & AI/ML',
        color: '#7C3AED',
        items: [
          'Data Structures & Algorithms',
          'Machine Learning Fundamentals',
          'Supervised Learning',
          'Unsupervised Learning',
          'Reinforcement Learning',
        ],
      },
      {
        id: 'web',
        title: 'Web',
        color: '#EC4899',
        items: ['HTML', 'CSS', 'JavaScript'],
      },
      {
        id: 'database',
        title: 'Database',
        color: '#14B8A6',
        items: ['SQLite3 (Basics)'],
      },
      {
        id: 'framework',
        title: 'Framework',
        color: '#FBBF24',
        items: ['Flask'],
      },
      {
        id: 'libraries',
        title: 'Libraries',
        color: '#9333EA',
        items: ['NumPy', 'Pandas', 'Matplotlib', 'Scikit-learn'],
      },
    ],
  },

  // Group 2: Technologies used in projects
  projectGroup: {
    label: 'Technologies used in my projects',
    badge: 'Applied Project Stack',
    description:
      'Frameworks, IoT hardware, computer vision, and full-stack tools utilized in VARNAM, QueueLess, SignBridge, and PulseWorks AI.',
    items: [
      { name: 'React', category: 'Frontend', color: '#22D3EE' },
      { name: 'Vite', category: 'Build Tool', color: '#9333EA' },
      { name: 'React Router', category: 'Routing', color: '#EC4899' },
      { name: 'Axios', category: 'HTTP Client', color: '#7C3AED' },
      { name: 'Node.js', category: 'Runtime', color: '#14B8A6' },
      { name: 'Express.js', category: 'Backend', color: '#9333EA' },
      { name: 'PWA', category: 'Web App', color: '#FBBF24' },
      { name: 'ESP32', category: 'IoT MCU', color: '#FB7185' },
      { name: 'RFID RC522', category: 'Hardware Sensor', color: '#FBBF24' },
      { name: 'OLED SSD1306', category: 'Display', color: '#22D3EE' },
      { name: 'MediaPipe Hands', category: 'Vision / ML', color: '#EC4899' },
      { name: 'SVG', category: 'Vector Graphics', color: '#7C3AED' },
    ],
  },
};







