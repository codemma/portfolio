// Content for the About page. Edit text here; the page layout picks it up.
import figma from '../assets/about/blue/figma.png';
import framer from '../assets/about/blue/framer.png';
import claude from '../assets/about/blue/claude.png';
import github from '../assets/about/blue/github.png';
import vscode from '../assets/about/blue/vscode.png';
import linear from '../assets/about/blue/linear.png';
import lottie from '../assets/about/blue/lottie.png';
import protopie from '../assets/about/blue/protopie.png';

export const intro = {
  /** the second part is in cursive, with an arrow from `aside` pointing to
   *  it; the last part stays together on one line when it fits */
  heading: ["i'm a designer, ", 'photographer', 'and second hand digger'],
  aside: '(very much a hobby)',
  greeting: 'Hej hej!',
  paragraphs: [
    "I'm Emma, a senior product designer in Stockholm. I've worked in a few countries and a lot of industries: e-commerce at adidas in Amsterdam, a fintech startup where I was the only designer, plus healthcare, music tech, and now in-store foot scanning at Volumental.",
    "My favourite part? All of it. Talking to users, untangling messy problems, building design systems, shaping brands, and then sweating the last pixel.",
    "Before design, I wrote code, first at Sweden's largest football news site and then at Uber. I never fully stopped. Knowing how things get built means I work closely with developers, not next to them. I know what's possible, I can explain my ideas in their terms, and sometimes I just build them myself.",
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
  /** what I did, shown when expanded */
  details: string[];
  /** short description of the company, shown under "About" when expanded */
  about: string;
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
  about:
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
    about: 'Centi is a Stockholm-based SaaS startup that streamlines and automates employee equity management for private-equity-owned companies.',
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
    details: [
      'Designed UX and UI improvements for product listing and detail pages, including product customisation features, enhanced presentation, and improved discoverability.',
      'Led redesign of the product review section, resulting in measurable improvements to conversion rate.',
      'Led a cross-team initiative to redesign pricing displays for compliance with new EU transparency regulations while maintaining optimal user experience quality.',
      'Conducted user research and A/B testing to validate design decisions, with tests reaching several million users and delivering measurable improvements to conversion rate.',
      'Led a user research project to test product differentiation strategies, synthesising findings and presented data-driven recommendations.',
    ],
    about: "Adidas is a global sportswear brand and one of the world's largest e-commerce platforms, serving millions of customers across multiple markets.",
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
    details: [
      "Led the complete redesign of Fotbollskanalen's component system, including news cards, article layouts, and blog list items for web and mobile platforms.",
      'Designed and implemented the new interface on web, bridging design and development to ensure pixel-perfect execution and maintain design integrity.',
    ],
    about:
      "Fotbollskanalen is TV4's dedicated football news platform and Sweden's largest football news destination by weekly visitors, delivering breaking news, match coverage, and analysis to football fans nationwide.",
  },
];

export const stack = [
  { name: 'Figma', use: 'design & prototyping', icon: figma },
  { name: 'ProtoPie', use: 'advanced prototyping', icon: protopie },
  { name: 'Framer', use: 'web design', icon: framer },
  { name: 'Lottie', use: 'motion & animation', icon: lottie },
  { name: 'Claude Code & Design', use: 'development and motion design', icon: claude },
  { name: 'GitHub', use: 'version control & shipping', icon: github },
  { name: 'VS Code', use: 'frontend development', icon: vscode },
  { name: 'Linear', use: 'sprint management', icon: linear },
];

export const expertise = [
  // the titles already say "design", "brand" and "research": don't repeat them
  {
    area: 'product design',
    skills: ['UI & interaction', 'Design systems', 'Mobile apps', 'Websites'],
  },
  {
    area: 'brand & visual design',
    skills: ['Identity', 'Illustration & iconography', 'Marketing assets', 'Motion & animation'],
  },
  {
    area: 'ux & research',
    skills: ['Wireframing & prototyping', 'Usability testing', 'A/B testing', 'Synthesis'],
  },
  {
    area: 'frontend development',
    skills: ['Web interfaces', 'Component systems', 'Building with Claude Code', 'No-code (Framer)'],
  },
];
