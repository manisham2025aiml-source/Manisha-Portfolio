// Central editable configuration for external URLs, optional media, and privacy toggles.
// Leave any unverified URL as an empty string ('') to render a safe "Coming soon" state instead of a fake link.

export const siteConfig = {
  // Toggle phone visibility on the public site
  showPhone: true,

  // Optional profile photo path (e.g. '/avatar.jpg' or imported asset). Empty string displays an MM holographic emblem.
  photoUrl: '',

  // Supplied resume PDF served from /public/resume.pdf
  resumePath: '/resume.pdf',
  resumeFileName: 'Manisha_M_Resume.pdf',

  // Contact & social links
  contact: {
    email: 'manishamrk2008@gmail.com',
    phone: '+91 8778647493',
    linkedin: 'https://linkedin.com/in/manisha-mani-943302382',
    github: '', // Add your GitHub profile URL here when ready
  },

  // Coding profile URLs (placeholders when empty)
  codingProfiles: {
    leetcode: '', // e.g. 'https://leetcode.com/u/your-handle/'
    skillrack: '', // e.g. 'https://www.skillrack.com/faces/resume.xhtml?id=...'
  },

  // Project GitHub, Live Demo, and Screenshot slots
  // Empty string ('') shows "Coming soon" (disabled) — never a fake link.
  projects: {
    varnam: {
      githubUrl: '',
      demoUrl: '',
      screenshotUrl: '',
    },
    queueless: {
      githubUrl: '',
      demoUrl: '',
      screenshotUrl: '',
    },
    signbridge: {
      githubUrl: '',
      demoUrl: '',
      screenshotUrl: '',
    },
    pulseworks: {
      githubUrl: '',
      demoUrl: '',
      screenshotUrl: '',
    },
    zeroWasteKitchen: {
      githubUrl: '',
      demoUrl: '',
      screenshotUrl: '',
    },
    aiCareerMentor: {
      githubUrl: '',
      demoUrl: '',
      screenshotUrl: '',
    },
  },
};
