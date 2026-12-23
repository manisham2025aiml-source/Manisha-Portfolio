export const achievementsData = {
  heading: 'MY ACHIEVEMENTS',
  subtitle: 'Recognitions, technical events, workshops, and hackathon participation.',

  // Step 7 Medal Unlocks linked to the 4 playable Achievement Rides
  medals: [
    {
      id: 'coaster',
      number: '01',
      rideName: 'Roller Coaster',
      title: "1st Place – 'Who's the Hero'",
      revealText:
        "1st Place, 'Who's the Hero' event at Sri Eshwar College of Engineering (team).",
      color: '#EC4899',
    },
    {
      id: 'droptower',
      number: '02',
      rideName: 'Drop Tower + Quiz Booth',
      title: "Technical Quiz at VARNAM'26",
      revealText:
        "Participated in the Technical Quiz at VARNAM'26 – National Level Sports, Techno & Cultural Fest, organized by Karpagam College of Engineering.",
      color: '#22D3EE',
    },
    {
      id: 'bumper',
      number: '03',
      rideName: 'Bumper Arena',
      title: 'NVIDIA RTX AI PC Day 2026',
      revealText:
        'Attended the NVIDIA RTX AI PC Day 2026 workshop at Codissia Trade Fair Complex, Coimbatore.',
      color: '#14B8A6',
    },
    {
      id: 'gokart',
      number: '04',
      rideName: 'Go-Kart Track',
      title: 'Hackathon Participation',
      revealText: 'Hackathons: Self-E Hackathon; Internal Hackathon, Tech Sprit (GDG).',
      color: '#FBBF24',
    },
  ],

  dropTowerQuiz: [
    {
      id: 'q1',
      question:
        "Which Python web framework was used to build Manisha's SignBridge Two-Way Sign Language Converter?",
      options: ['Flask', 'Django', 'Ruby on Rails', 'Fastify'],
      correctIndex: 0,
    },
    {
      id: 'q2',
      question:
        'Which hardware combination powers the VARNAM smart handicraft RFID authentication device?',
      options: [
        'ESP32 + RC522 RFID + OLED SSD1306',
        'ATmega8 + Infrared Receiver',
        'Raspberry Pi 1 + Barcode Wand',
        'Arduino Mega + LoRaWAN Only',
      ],
      correctIndex: 0,
    },
    {
      id: 'q3',
      question:
        'Which computer vision library does SignBridge use for real-time sign-to-text hand tracking?',
      options: ['MediaPipe Hands', 'YOLOv8 3D', 'Tesseract OCR', 'Dlib FaceMesh'],
      correctIndex: 0,
    },
  ],

  achievements: [
    {
      id: 'whos-the-hero',
      badge: '1ST PLACE',
      title: '"Who\'s the Hero" Event',
      venue: 'Sri Eshwar College of Engineering',
      detail: "1st Place, 'Who's the Hero' event at Sri Eshwar College of Engineering (team).",
      highlight: true,
    },
    {
      id: 'varnam-26',
      badge: 'TECHNICAL QUIZ',
      title: "Technical Quiz at VARNAM'26",
      venue: 'Karpagam College of Engineering',
      detail:
        "Participated in the Technical Quiz at VARNAM'26 – National Level Sports, Techno & Cultural Fest, organized by Karpagam College of Engineering.",
      highlight: false,
    },
    {
      id: 'nvidia-rtx',
      badge: 'AI WORKSHOP',
      title: 'NVIDIA RTX AI PC Day 2026',
      venue: 'Codissia Trade Fair Complex, Coimbatore',
      detail: 'Attended the NVIDIA RTX AI PC Day 2026 workshop at Codissia Trade Fair Complex, Coimbatore.',
      highlight: false,
    },
  ],
  hackathons: [
    {
      id: 'self-e',
      title: 'Self-E Hackathon',
      organizer: 'Hackathon Participation',
    },
    {
      id: 'tech-sprit-gdg',
      title: 'Internal Hackathon, Tech Sprit (GDG)',
      organizer: 'Google Developer Groups (Internal Hackathon)',
    },
  ],
  codingProfiles: {
    heading: 'THE CODE NEVER STOPS',
    leetcode: {
      name: 'LeetCode',
      stats: [{ label: 'Problems Solved', value: 100, suffix: '+' }],
    },
    skillrack: {
      name: 'SkillRack',
      stats: [
        { label: 'Problems Solved', value: 700, suffix: '+' },
        { label: 'Certificates', value: 6, suffix: '' },
        { label: 'Bronze Medals', value: 209, suffix: '' },
      ],
    },
  },
};
