// Content for the About page. Edit text here; the page layout picks it up.
import figma from '../assets/about/figma.png';
import framer from '../assets/about/framer.png';
import claude from '../assets/about/claude.png';
import github from '../assets/about/github.png';
import vscode from '../assets/about/vscode.png';
import linear from '../assets/about/linear.png';

export const intro = {
  heading: "i'm a designer, photographer , and second hand digger",
  aside: '(very much a hobby)',
  greeting: 'Hej hej!',
  paragraphs: [
    'I’m Emma, a senior product designer in Stockholm with 6+ years across e-commerce, fintech and retail tech, from early-stage startups to global platforms like Adidas. Right now I’m at Volumental, designing the in-store foot scanning experience.',
    'UI design is where my heart is, but I adapt easily. I’ve built marketing websites and design systems from scratch, optimised e-commerce flows, and I ship frontend code too. With a background in development and HCI, I care as much about how something is built as how it looks. That’s what drives my obsession with the details that make the difference between a product that works and one people actually enjoy using.',
  ],
};

export type Job = {
  role: string;
  company: string;
  tags: string[];
  from: string;
  to: string;
  location: string;
  summary: string;
  details?: string[];
  /** short description of the company, shown under "About" when expanded */
  company?: string;
};

export const current: Job = {
  role: 'Senior product designer',
  company: 'Volumental',
  tags: ['Retail product design', 'Hardware-software', 'Brand & web'],
  from: 'Aug. 2026',
  to: 'Now',
  location: 'Stockholm',
  summary: 'Product design and frontend development for in-store foot scanning, plus the company’s rebrand and new website.',
  details: [
    'Designing the in-store experience where shoppers see their 3D foot scan results on an iPad, together with retail staff.',
    'Working on the product team behind the scanner, from discovery through to final UI.',
    'Building frontend changes myself in VS Code with Claude Code, taking designs from Figma into production.',
    'Contributing to Volumental’s rebrand and designing the new marketing website.',
  ],
  company:
    'Volumental is a FitTech company using 3D foot scanning and machine learning to match people with shoes that fit, in-store and online. It works with brands like New Balance and Vivobarefoot across 3,000+ stores in 60 countries.',
};

export const previous: Job[] = [
  {
    role: 'Founding designer',
    company: 'Centi',
    tags: ['SaaS design', 'Design System', 'Web design & development'],
    from: 'Apr. 2024',
    to: 'June. 2026',
    location: 'Stockholm',
    summary: 'Product design, no-code web development and branding for a startup SaaS equity management platform.',
    details: [
      "Led end-to-end product design for Centi's web apps, from research and user flows through to polished UI and interaction design.",
      'Built and maintained a comprehensive design system based on Shadcn, ensuring consistent visual language and interaction patterns across the platform.',
      "Designed and developed Centi's marketing website in Framer, creating interactive web experiences while ensuring content aligned with go-to-market strategy.",
      "Established Centi's brand identity - including a brand book, new logo, illustrations, and marketing assets for LinkedIn, pitch decks, and demo presentations.",
      'Designed a conversational AI chatbot for finance professionals, building interaction patterns that prioritised transparency and user control - where users needed to understand and verify every action before committing',
    ],
    company: 'Centi is a Stockholm-based SaaS startup that streamlines and automates employee equity management for private-equity-owned companies.',
  },
  {
    role: 'Product designer',
    company: 'Adidas',
    tags: ['E-commerce design', 'Conversion optimization', 'Global platform design'],
    from: 'Aug. 2021',
    to: 'Apr. 2024',
    location: 'Amsterdam',
    summary:
      "UI and UX design for Adidas' global e-commerce platform (app and web), working across product listing, discovery, personalisation, and conversion optimisation",
    // TODO: add the "Show more" bullet points from Framer here
  },
  {
    role: 'Lead product designer & frontend developer',
    company: 'TV4 Fotbollskanalen, consultant',
    tags: ['News platform', 'Design + development', 'Component systems'],
    from: 'Sep. 2018',
    to: 'Feb. 2019',
    location: 'Stockholm',
    summary:
      "Led redesign and frontend development for Sweden's largest football news platform, modernizing the component library and user experience across web and mobile.",
    // TODO: add the "Show more" bullet points from Framer here
  },
];

export const stack = [
  { name: 'Figma', use: 'design & prototyping', icon: figma },
  { name: 'Framer', use: 'web design', icon: framer },
  { name: 'Claude Code & Design', use: 'development and motion design', icon: claude },
  { name: 'GitHub', use: 'version control & shipping', icon: github },
  { name: 'VS Code', use: 'frontend development', icon: vscode },
  { name: 'Linear', use: 'sprint management', icon: linear },
];

export const expertise = [
  {
    area: 'product design',
    skills: ['UI & Interaction Design', 'No-Code Web Development (Framer)', 'Design Systems', 'Mobile App Design', 'Web Design'],
  },
  {
    area: 'Brand & Visual Design',
    skills: ['Brand Identity & Visual Design', 'Illustrations & Iconography', 'Marketing Assets (presentations, social, email)', 'Motion & Animation'],
  },
  {
    area: 'UX & Research',
    skills: ['User Research', 'Wireframing & Prototyping', 'Usability Testing', 'A/B Testing', 'Research Synthesis'],
  },
];
