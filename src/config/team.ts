import { site } from './site'

/**
 * Creator and contact details for the About and Contact pages.
 * Change a value here and the pages update. The avatar is a path in /public;
 * if that file is missing, the page shows a glass "RA" monogram instead.
 */

export type CreatorLinks = {
  github?: string
  /** Any email address. The About page turns it into a mailto: link. */
  email?: string
}

export type Creator = {
  name: string
  role: string
  location: string
  bio: string
  /** Shown on the About page, for example "+94 76 136 6480". */
  phone?: string
  /** The tel: link for the phone number, for example "tel:+94761366480". */
  phoneHref?: string
  avatar?: string
  monogram?: string
  links: CreatorLinks
}

export const creator: Creator = {
  name: 'Ronal Anthany',
  role: 'Sole Creator & Independent Developer',
  location: 'Negombo, Sri Lanka',
  phone: '+94 76 136 6480',
  phoneHref: 'tel:+94761366480',
  bio: "I'm Ronal Anthany—an 18-year-old student, creator, and musician from Negombo, Sri Lanka. I built PDFGrid from scratch with one simple rule: everyday PDF tools should be fast, free, and 100% private. Everything runs directly inside your browser with zero file uploads, zero paywalls, and no account required.",
  avatar: `${import.meta.env.BASE_URL}founder.jpg`,
  monogram: 'RA',
  links: {
    github: '',
    email: 'anthanyronal@gmail.com',
  },
}

/** The story shown on the About page, one paragraph per entry. */
export const story: string[] = [
  'I kept running into the same problem. A form had to be merged, a scan had to be compressed, a contract had to be signed. Every site I found wanted an upload, an account, or a payment to get the file back.',
  'So I built the tools I wanted to use. Each one does a single job, runs in the browser tab you already have open, and hands you the file back in seconds. Nothing is uploaded, so nothing can leak, expire or sit in a queue.',
  'Every tool here is tested on real files before it ships. If one cannot do the job cleanly, it does not belong on the site.',
]

export const contact = {
  supportEmail: 'anthanyronal@gmail.com',
  /** Phone number in full international form. */
  phone: '+94 76 136 6480',
  /** The phone in local form too, as shown on the Contact page. */
  phoneDisplay: '+94 76 136 6480 (076 136 6480)',
  /** The tel: link for the phone number. */
  phoneHref: 'tel:+94761366480',
  /** Shown as a badge on the Contact page. */
  responseTime: 'Within 24 hours',
  location: 'Negombo, Sri Lanka',
  subjectOptions: [
    'General Question',
    'Report a Bug',
    'Request a New Tool',
    'Feedback / Partnership',
  ],
  /** Read from .env as VITE_WEB3FORMS_KEY. Without it the form falls back to mailto. */
  web3formsKey: import.meta.env.VITE_WEB3FORMS_KEY,
  web3formsEndpoint: 'https://api.web3forms.com/submit',
} as const

export const siteMeta = {
  name: site.name,
  creatorName: creator.name,
}
