// The case studies shown on the home page, in order.
// `slug` matches the Framer URL and the folder in src/content/work/.
import centiWorkflows from '../assets/home/centi-workflows.png';
import adidasMembership from '../assets/home/adidas-membership.png';
import adidasPdp from '../assets/home/adidas-pdp.png';
import centiDesignSystem from '../assets/home/centi-design-system.png';
import aloha from '../assets/home/aloha.png';
import brezza from '../assets/home/brezza.png';
import centiBrand from '../assets/home/centi-brand.png';

const covers = {
  'centi-workflows': centiWorkflows,
  'adidas-membership': adidasMembership,
  'adidas-pdp': adidasPdp,
  'centi-design-system': centiDesignSystem,
  aloha,
  brezza,
  'centi-brand': centiBrand,
};

const list = [
  {
    // Work in progress: only the branding section is finished on Framer.
    slug: 'centi-brand',
    title: 'Rebranding Centi',
    tags: ['Brand identity', 'Motion design', 'Web design'],
    summary:
      'Rebranding Centi from an outdated agency identity to a modern, credible fintech brand, and designing and building its new website.',
    client: 'Centi',
    coverFit: 'contain',
    // plays instead of the still image (path inside public/)
    coverVideo: 'work/centi-brand/jM9P4Wv0nsChpssld25NqFPACjQ.mp4',
  },
  {
    slug: 'centi-workflows',
    title: 'Equity platform redesign',
    tags: ['Product design', 'UX research', 'SaaS'],
    summary:
      "A six-month redesign of Centi's equity management platform: new IA, rebuilt core flows, and self-service that finally worked.",
    client: 'Centi',
  },
  {
    slug: 'adidas-membership',
    title: 'adiClub - Membership redesign',
    tags: ['UX/UI design', 'Mobile app', 'E-commerce'],
    summary:
      "Making Adidas' membership program legible to its members, while adding an entirely new spendable currency on top.",
    client: 'Adidas',
  },
  {
    slug: 'adidas-pdp',
    title: 'Premium product visibility',
    tags: ['UX research', 'Unmoderated testing', 'E-commerce'],
    summary:
      'An unmoderated study with 21 participants on premium product visibility, leading to A/B tests with a positive lift in conversion.',
    client: 'Adidas',
  },
  {
    slug: 'centi-design-system',
    title: 'Design System & Interface',
    tags: ['Design systems', 'UI design', 'SaaS'],
    summary:
      "A 60+ component design system that gave Centi's data-heavy interface room to breathe.",
    client: 'Centi',
  },
  {
    slug: 'aloha',
    title: 'Networking for musicians',
    tags: ['UX research', 'UI design', 'Web app'],
    summary:
      "Redesigning Elk Audio's web app around social discovery: how musicians find new people to play with.",
    client: 'Elk Audio',
  },
  {
    slug: 'brezza',
    title: 'Branding for Brezza',
    tags: ['Brand identity', 'Print', 'Web'],
    summary:
      'A full identity for an Italian restaurant in Uppsala: logo, type, colour, signage, web, and a printed menu.',
    client: 'Brezza',
  },
] as const;

export const projects = list.map((p) => ({
  coverFit: 'cover' as 'cover' | 'contain',
  coverVideo: undefined as string | undefined,
  ...p,
  cover: covers[p.slug],
}));
