import {
  Crop,
  FileImage,
  FileOutput,
  FileText,
  FileType2,
  Files,
  Hash,
  Images,
  Info,
  LayoutGrid,
  LockOpen,
  Minimize2,
  PenTool,
  RectangleHorizontal,
  RotateCw,
  Scissors,
  Sparkles,
  Stamp,
  Type,
  Zap,
  type LucideIcon,
} from 'lucide-react'

/**
 * Brand + site settings. Change the name here to rename the whole app.
 */
export const site = {
  name: 'PDFGrid',
  tagline: 'Every PDF Tool You Need. Free, Instant & Private.',
  description:
    'Free browser-based PDF tools. Merge, split, organize, rotate, crop, compress, unlock, sign, watermark, redact and convert PDFs to and from images and text. Files never leave your device.',
  url: 'https://ronal264.github.io/Project-Gladiator',
  email: 'anthanyronal@gmail.com',
  privacyBadge: '100% Private — Processed locally in your browser',
  trustBadge: '100% Local Browser Processing — Your files never leave your device',
} as const

export type CategoryId = 'organize' | 'edit' | 'convert' | 'optimize'
export type Accent = 'rose' | 'cyan' | 'emerald' | 'violet' | 'sky' | 'amber'

export type Category = {
  id: CategoryId
  label: string
  short: string
  icon: LucideIcon
  accent: Accent
}

export const categories: Category[] = [
  {
    id: 'organize',
    label: 'Organize',
    short: 'Merge, split, reorder and reshape pages.',
    icon: LayoutGrid,
    accent: 'rose',
  },
  {
    id: 'edit',
    label: 'Edit & Sign',
    short: 'Add text, stamps, watermarks and signatures.',
    icon: PenTool,
    accent: 'violet',
  },
  {
    id: 'convert',
    label: 'Convert',
    short: 'Turn PDFs into images or text, and images or text into PDFs.',
    icon: FileOutput,
    accent: 'cyan',
  },
  {
    id: 'optimize',
    label: 'Optimize',
    short: 'Shrink, unlock, inspect and strip hidden data.',
    icon: Zap,
    accent: 'emerald',
  },
]

export type ToolId =
  | 'merge-pdf'
  | 'split-pdf'
  | 'organize-pages'
  | 'rotate-pdf'
  | 'crop-pdf'
  | 'page-numbers'
  | 'watermark'
  | 'add-text'
  | 'sign-pdf'
  | 'compress-pdf'
  | 'unlock-pdf'
  | 'redact-pdf'
  | 'sanitize-pdf'
  | 'pdf-to-text'
  | 'pdf-to-images'
  | 'images-to-pdf'
  | 'text-to-pdf'
  | 'pdf-info'

export type Tool = {
  id: ToolId
  name: string
  short: string
  description: string
  category: CategoryId
  icon: LucideIcon
  popular?: boolean
  keywords: string[]
  howTo: string[]
  faq: { q: string; a: string }[]
}

export const tools: Tool[] = [
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    short: 'Combine many PDFs into one file.',
    description:
      'Drop in as many PDFs as you like, drag them into the right order, and merge them into one document. Page quality stays exactly as it was.',
    category: 'organize',
    icon: Files,
    popular: true,
    keywords: ['merge', 'combine', 'join', 'concat', 'pdf'],
    howTo: [
      'Drop two or more PDF files into the box, or click it to pick files.',
      'Drag the cards to set the order, or use the arrows.',
      'Click "Merge PDF", check the size, then download the result.',
    ],
    faq: [
      {
        q: 'Does merging reduce quality?',
        a: 'No. Pages are copied as they are, so images and text keep their original quality.',
      },
      {
        q: 'Can I merge locked PDFs?',
        a: 'Yes, if they open without a password. Locked files must be unlocked first.',
      },
    ],
  },
  {
    id: 'split-pdf',
    name: 'Split PDF',
    short: 'Cut one PDF into separate files.',
    description:
      'Type page ranges such as 1-3; 4-6 and get one PDF per range inside a ZIP file, or put every range into a single PDF.',
    category: 'organize',
    icon: Scissors,
    popular: true,
    keywords: ['split', 'cut', 'separate', 'chunks', 'ranges', 'pdf'],
    howTo: [
      'Upload one PDF. The page count shows right away.',
      'Type the groups you want. A semicolon starts a new file, for example 1-3; 4-6.',
      'Click "Split PDF", then download the PDF or the ZIP file.',
    ],
    faq: [
      {
        q: 'How do I split every page into its own file?',
        a: 'Type each page as its own group, for example 1; 2; 3. Each group becomes one file in the ZIP.',
      },
      {
        q: 'Does the tool change my original file?',
        a: 'No. The original stays untouched on your device.',
      },
    ],
  },
  {
    id: 'organize-pages',
    name: 'Organize Pages',
    short: 'Reorder, rotate and delete in one view.',
    description:
      'The full page board: drag pages into a new order, rotate single pages, and drop the ones you do not want.',
    category: 'organize',
    icon: LayoutGrid,
    popular: true,
    keywords: ['organize', 'reorder', 'move', 'sort', 'arrange', 'pages'],
    howTo: [
      'Upload a PDF. Every page shows as a numbered tile.',
      'Drag a tile to move it. Use the rotate and bin buttons on each tile.',
      'Click "Save new PDF" and download the rebuilt file.',
    ],
    faq: [
      {
        q: 'Can I duplicate a page?',
        a: 'Yes. Use the copy button on a tile to add the page again right after it.',
      },
      {
        q: 'Do rotations carry over?',
        a: 'Yes. Rotation is saved into the new PDF, so it shows the same in every viewer.',
      },
    ],
  },
  {
    id: 'rotate-pdf',
    name: 'Rotate PDF',
    short: 'Fix sideways or upside-down pages.',
    description:
      'Turn every page, or only the pages you pick, by 90, 180 or 270 degrees. The change is saved into the file.',
    category: 'organize',
    icon: RotateCw,
    keywords: ['rotate', 'turn', 'landscape', 'portrait', 'sideways', 'pdf'],
    howTo: [
      'Upload your PDF.',
      'Pick the angle, then choose all pages or type a range.',
      'Click "Rotate PDF" and download the file.',
    ],
    faq: [
      {
        q: 'Can I rotate only one page?',
        a: 'Yes. Pick the angle, then type that page number, for example 3.',
      },
      {
        q: 'Does rotation blur the text?',
        a: 'No. Rotation only changes the page direction. Nothing is re-rendered.',
      },
    ],
  },
  {
    id: 'crop-pdf',
    name: 'Crop PDF',
    short: 'Trim white margins and borders.',
    description:
      'Set a trim on each side to remove scanner borders or extra white space. Choose millimetres or points and see the new page size.',
    category: 'organize',
    icon: Crop,
    keywords: ['crop', 'trim', 'margins', 'border', 'white space', 'pdf'],
    howTo: [
      'Upload your PDF.',
      'Type the amount to cut from the top, right, bottom and left.',
      'Choose all pages or a range, then click "Crop PDF".',
    ],
    faq: [
      {
        q: 'Is content deleted when I crop?',
        a: 'The content stays in the file but is hidden outside the crop area. Use "Compress PDF" if you need a copy that holds only the cropped area.',
      },
      {
        q: 'Which unit should I use?',
        a: 'Millimetres are easy for print margins. Points are the PDF unit, where 72 points is one inch.',
      },
    ],
  },
  {
    id: 'page-numbers',
    name: 'Add Page Numbers',
    short: 'Number every page neatly.',
    description:
      'Add clean page numbers in any corner. Start from any number, skip the cover, and use formats such as "Page 3 of 12".',
    category: 'edit',
    icon: Hash,
    popular: true,
    keywords: ['page numbers', 'numbering', 'pagination', 'footer', 'pdf'],
    howTo: [
      'Upload your PDF.',
      'Choose the position, the first number and the format.',
      'Click "Add page numbers" and download the numbered PDF.',
    ],
    faq: [
      {
        q: 'Can I skip the first page?',
        a: 'Yes. Tick "Skip the first page" to leave the cover clean.',
      },
      {
        q: 'Can I keep the old numbering?',
        a: 'Choose "Start at" and type the number that the first page should get.',
      },
    ],
  },
  {
    id: 'watermark',
    name: 'Watermark PDF',
    short: 'Stamp text or a logo on each page.',
    description:
      'Add a diagonal text watermark such as DRAFT or CONFIDENTIAL, or place a logo image. Set the opacity so your text stays readable.',
    category: 'edit',
    icon: Stamp,
    popular: true,
    keywords: ['watermark', 'draft', 'confidential', 'logo', 'stamp', 'pdf'],
    howTo: [
      'Upload your PDF.',
      'Type the watermark text, or switch to an image and pick a logo.',
      'Set the size, opacity and angle, then click "Add watermark".',
    ],
    faq: [
      {
        q: 'Can I remove a watermark later?',
        a: 'This tool adds a real drawing to each page. It is not a secure protection, so use it for drafts and labels.',
      },
      {
        q: 'Which image formats work?',
        a: 'PNG and JPG. A transparent PNG gives the best logo result.',
      },
    ],
  },
  {
    id: 'add-text',
    name: 'Add Text to PDF',
    short: 'Type text anywhere on a page.',
    description:
      'Write a note, a label or a correction and place it in any corner or in the centre. Works on one page, a range or every page.',
    category: 'edit',
    icon: Type,
    keywords: ['add text', 'note', 'label', 'write', 'annotate', 'pdf'],
    howTo: [
      'Upload your PDF.',
      'Type your text and choose the size, colour and position.',
      'Pick the pages, then click "Add text".',
    ],
    faq: [
      {
        q: 'Can I edit the text later?',
        a: 'Yes, in a PDF editor. The text is added as real text, not a picture.',
      },
      {
        q: 'Can I use my own font?',
        a: 'The tool uses Helvetica, which works on every device and needs no font file.',
      },
    ],
  },
  {
    id: 'sign-pdf',
    name: 'Sign PDF',
    short: 'Draw your signature and place it.',
    description:
      'Draw a signature with a mouse, pen or finger. Place it in any corner, choose the size, and sign the last page or every page.',
    category: 'edit',
    icon: PenTool,
    popular: true,
    keywords: ['sign', 'signature', 'esign', 'initial', 'contract', 'pdf'],
    howTo: [
      'Upload your PDF.',
      'Draw your signature in the white box.',
      'Pick the page and position, then click "Sign PDF".',
    ],
    faq: [
      {
        q: 'Is this a legal digital signature?',
        a: 'It is a drawn signature placed on the page, which is accepted for many everyday documents. A certificate-based signature needs a signing service.',
      },
      {
        q: 'Where does my signature go?',
        a: 'Nowhere. It is drawn on your device and never uploaded or saved by this site.',
      },
    ],
  },
  {
    id: 'compress-pdf',
    name: 'Compress PDF',
    short: 'Make the file much smaller.',
    description:
      'Shrink a PDF for email or upload. Pick a quality level and every page is redrawn with smaller pictures.',
    category: 'optimize',
    icon: Minimize2,
    popular: true,
    keywords: ['compress', 'shrink', 'smaller', 'reduce size', 'optimize', 'email', 'pdf'],
    howTo: [
      'Upload the PDF that is too big.',
      'Pick Best quality, Balanced or Smallest.',
      'Click "Compress PDF" and compare the size before you download.',
    ],
    faq: [
      {
        q: 'How much smaller does it get?',
        a: 'Most scanned PDFs drop a lot, often by half or more. A PDF with only text may stay the same size.',
      },
      {
        q: 'Is the text still selectable?',
        a: 'No. Pages become pictures, so text can no longer be selected or copied.',
      },
    ],
  },
  {
    id: 'unlock-pdf',
    name: 'Unlock PDF',
    short: 'Remove a password you know.',
    description:
      'Type the PDF password once and get a copy without the lock, so any viewer opens it. The password stays on your device.',
    category: 'optimize',
    icon: LockOpen,
    keywords: ['unlock', 'password', 'protected', 'decrypt', 'remove password', 'pdf'],
    howTo: [
      'Drop the protected PDF into the box.',
      'Type the password and click "Unlock PDF".',
      'Download the unlocked copy.',
    ],
    faq: [
      {
        q: 'Can it guess a password?',
        a: 'No. You must know the password. This tool only removes a lock, it does not break one.',
      },
      {
        q: 'Does the unlocked copy keep the text?',
        a: 'It is rebuilt page by page, so text becomes pictures. Small text can look slightly softer.',
      },
    ],
  },
  {
    id: 'redact-pdf',
    name: 'Redact PDF',
    short: 'Black out private text for real.',
    description:
      'Cover a block with solid black and remove the content underneath, so the hidden text cannot be copied back out.',
    category: 'optimize',
    icon: RectangleHorizontal,
    popular: true,
    keywords: ['redact', 'black out', 'hide', 'censor', 'private', 'pdf'],
    howTo: [
      'Upload your PDF.',
      'Set the band position and height, and pick a colour.',
      'Choose the pages and click "Redact". Download the safe copy.',
    ],
    faq: [
      {
        q: 'Is the hidden text really removed?',
        a: 'Yes. Each page you redact is turned into a picture, so the text under the band cannot be selected or copied back out.',
      },
      {
        q: 'Can I redact one line?',
        a: 'Use a small band height and set the distance from the top. A page that was redacted becomes a picture, so run all bands on a page in one go.',
      },
    ],
  },
  {
    id: 'sanitize-pdf',
    name: 'Sanitize PDF',
    short: 'Remove hidden data and scripts.',
    description:
      'One pass that clears metadata, embedded files, links, form actions and page annotations. The safest copy to send to someone new.',
    category: 'optimize',
    icon: Sparkles,
    keywords: ['sanitize', 'clean', 'scripts', 'javascript', 'hidden', 'security', 'pdf'],
    howTo: [
      'Upload the PDF you plan to share.',
      'Read the checklist of what will be removed.',
      'Click "Sanitize PDF" and download the safe copy.',
    ],
    faq: [
      {
        q: 'Does sanitizing break the pages?',
        a: 'No. Page content stays. Only extra data such as scripts, comments and attachments are removed.',
      },
      {
        q: 'Will links stop working?',
        a: 'Yes. Link annotations are removed on purpose, because they can track clicks.',
      },
    ],
  },
  {
    id: 'pdf-to-text',
    name: 'PDF to Text',
    short: 'Copy the text out of a PDF.',
    description:
      'Read the text from every page, preview it, and download it as a .txt file. Good for notes, articles and reports.',
    category: 'convert',
    icon: FileText,
    popular: true,
    keywords: ['pdf to text', 'txt', 'extract text', 'copy', 'convert'],
    howTo: [
      'Upload your PDF.',
      'Wait while the pages are read on your device.',
      'Copy the text or download it as a .txt file.',
    ],
    faq: [
      {
        q: 'Why is the text empty on my scan?',
        a: 'A scan is a picture, so it has no text layer. Use OCR first, then run this tool.',
      },
      {
        q: 'Is my file uploaded to read it?',
        a: 'No. The text is read in your browser, with the same engine that Firefox uses for PDFs.',
      },
    ],
  },
  {
    id: 'pdf-to-images',
    name: 'PDF to Images',
    short: 'Save pages as PNG or JPG.',
    description:
      'Draw every page as a sharp picture. Choose PNG or JPG and a resolution up to 300 DPI. Many pages come in a ZIP.',
    category: 'convert',
    icon: FileImage,
    popular: true,
    keywords: ['pdf to jpg', 'pdf to png', 'pdf to image', 'picture', 'convert'],
    howTo: [
      'Upload your PDF.',
      'Pick PNG or JPG and a resolution.',
      'Click the button and download the image or the ZIP.',
    ],
    faq: [
      {
        q: 'Which resolution should I use?',
        a: '150 DPI is good for screens and sharing. Use 300 DPI for printing.',
      },
      {
        q: 'Why do I get a ZIP file?',
        a: 'One image per page would be many files, so pages are packed into one ZIP that every system can open.',
      },
    ],
  },
  {
    id: 'images-to-pdf',
    name: 'Images to PDF',
    short: 'Turn JPG and PNG into one PDF.',
    description:
      'Drop in photos, scans or screenshots, set the order and page size, and get one tidy PDF.',
    category: 'convert',
    icon: Images,
    popular: true,
    keywords: ['jpg to pdf', 'png to pdf', 'images', 'photos', 'scan', 'convert'],
    howTo: [
      'Drop your images in. Drag them to change the order.',
      'Choose a page size, or fit each page to the image.',
      'Click "Create PDF" and download the file.',
    ],
    faq: [
      {
        q: 'Which formats work?',
        a: 'JPG and PNG. WebP and HEIC do not work in this browser tool.',
      },
      {
        q: 'Will my photos lose quality?',
        a: 'No. The image data is copied as it is, so the PDF looks the same as your files.',
      },
    ],
  },
  {
    id: 'text-to-pdf',
    name: 'Text to PDF',
    short: 'Turn notes into a clean PDF.',
    description:
      'Paste or type text and get a clean, paginated PDF with your chosen page size, font size and margins.',
    category: 'convert',
    icon: FileType2,
    keywords: ['text to pdf', 'txt', 'notes', 'write', 'convert', 'document'],
    howTo: [
      'Paste or type your text.',
      'Choose the page size, font size and margin.',
      'Click "Create PDF" and download the file.',
    ],
    faq: [
      {
        q: 'Do line breaks get kept?',
        a: 'Yes. Each line break in your text starts a new line in the PDF, and long lines wrap by themselves.',
      },
      {
        q: 'Can I use bold or italic?',
        a: 'Not yet. The tool keeps one clean font for the whole document.',
      },
    ],
  },
  {
    id: 'pdf-info',
    name: 'PDF Info',
    short: 'See page size, count and details.',
    description:
      'Read the page count, page sizes and direction, plus the title, author and date written inside the file.',
    category: 'optimize',
    icon: Info,
    keywords: ['info', 'details', 'page size', 'metadata', 'properties'],
    howTo: [
      'Upload your PDF.',
      'Read the page count, sizes and file details.',
      'Use another tool from this page to change what you see.',
    ],
    faq: [
      {
        q: 'Why do the page sizes differ?',
        a: 'Some files mix sizes, for example a cover in Letter and pages in A4. Resize Pages can make them equal.',
      },
      {
        q: 'Is anything changed by reading it?',
        a: 'No. The file is opened in memory only, and nothing is saved or sent.',
      },
    ],
  },
]

export const getTool = (id: string | null | undefined): Tool | undefined =>
  tools.find((tool) => tool.id === id)

export const getCategory = (id: CategoryId): Category =>
  categories.find((category) => category.id === id) ?? categories[0]

export const toolsByCategory = (id: CategoryId): Tool[] =>
  tools.filter((tool) => tool.category === id)

export const popularTools = tools.filter((tool) => tool.popular)

/** The eight flagship tools shown in the home page carousel. */
export const featuredToolIds: ToolId[] = [
  'merge-pdf',
  'compress-pdf',
  'split-pdf',
  'pdf-to-images',
  'images-to-pdf',
  'sign-pdf',
  'rotate-pdf',
  'watermark',
]

export const featuredTools: Tool[] = featuredToolIds
  .map((id) => getTool(id))
  .filter((tool): tool is Tool => Boolean(tool))

export const toolCount = tools.length
