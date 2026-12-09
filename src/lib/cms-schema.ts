/**
 * Every editable "single value" on the website.
 * The admin panel builds its forms from this list, and the seed script
 * writes these defaults (the original page content) into MySQL.
 */
export type FieldType = "text" | "textarea" | "image" | "audio" | "url" | "color" | "boolean";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  default: string;
  help?: string;
}

export interface FieldGroup {
  slug: string;
  title: string;
  description: string;
  fields: FieldDef[];
}

export const SETTING_GROUPS: FieldGroup[] = [
  {
    slug: "general",
    title: "General & SEO",
    description: "Logo, browser title, SEO description, share image, shared backgrounds and the small picture label.",
    fields: [
      { key: "site_logo", label: "Logo", type: "image", default: "/uploads/bhojwani-logo.png", help: "Shown on every page: the first screen, the top of Home and the top-left corner on tablets. Use a PNG with a transparent background, about 600 px wide or more." },
      { key: "site_title", label: "Browser / SEO title", type: "text", default: "Bhojwani Developers", help: "Shown in Google results and the browser tab." },
      { key: "meta_description", label: "SEO meta description", type: "textarea", default: "Bhojwani Developers, Mumbai. Homes built for generations." },
      { key: "favicon", label: "Favicon (browser tab icon)", type: "image", default: "", help: "Square image, e.g. 512×512 PNG, or an .ico file. Leave empty for none." },
      { key: "site_url", label: "Website address", type: "url", default: "https://bhojwani.co.in", help: "The live address, used so WhatsApp / LinkedIn / Facebook can find the share image." },
      { key: "share_image", label: "Share image (WhatsApp, LinkedIn, Facebook…)", type: "image", default: "", help: "Picture shown when the link is shared. Use a JPG or PNG (not SVG), ideally 1200×630 and under 300 KB. Leave empty to use the first-screen picture." },
      { key: "share_title", label: "Share title", type: "text", default: "", help: "Leave empty to use the browser / SEO title." },
      { key: "theme_color", label: "Mobile browser theme color", type: "color", default: "#f8f4ec" },
      { key: "artist_label", label: "Small label on pictures", type: "text", default: "Artist’s impression", help: "Tiny note shown in the corner of every picture. Leave empty to hide it." },
      { key: "bg_ivory", label: "Page background (ivory marble)", type: "image", default: "/uploads/marble-ivory.jpg", help: "Behind Ethos, Legacy, Completed Homes, Upcoming Locations and the documents page." },
      { key: "bg_beige", label: "Desktop background (beige marble)", type: "image", default: "/uploads/marble-beige.jpg", help: "Wide screens only: behind the first screen, the home heading, Corporate Office and the project popup." },
    ],
  },
  {
    slug: "landing",
    title: "First screen",
    description: "The opening picture with the animated logo and the “Experience our homes” button.",
    fields: [
      { key: "landing_image", label: "Picture", type: "image", default: "/uploads/landing-kismat.jpg", help: "Use a tall (portrait) picture." },
      { key: "landing_image_alt", label: "Picture description (for accessibility)", type: "text", default: "Kismat, Pali Hill: watercolour of the tower and its entrance gate" },
      { key: "landing_line1", label: "Button text, first line", type: "text", default: "Experience" },
      { key: "landing_line2", label: "Button text, second line", type: "text", default: "our homes", help: "On wide screens this line is shown in italics and ends with “...”." },
    ],
  },
  {
    slug: "home",
    title: "Home heading",
    description: "The big heading and picture shown after pressing “Experience our homes”.",
    fields: [
      { key: "home_heading", label: "Heading", type: "text", default: "Homes Built For" },
      { key: "home_heading_em", label: "Heading, gold italic part", type: "text", default: "Generations.", help: "On wide screens this part goes on its own line and ends with “...”." },
      { key: "home_image", label: "Picture", type: "image", default: "/uploads/home-hero.jpg", help: "Use a tall (portrait) picture." },
    ],
  },
  {
    slug: "ethos",
    title: "Ethos",
    description: "Title of the Ethos page (its points are managed under Ethos Points).",
    fields: [
      { key: "show_ethos", label: "Show this page", type: "boolean", default: "1" },
      { key: "ethos_title", label: "Title", type: "text", default: "Ethos" },
    ],
  },
  {
    slug: "legacy",
    title: "Legacy",
    description: "The legacy page: gold heading and paragraphs.",
    fields: [
      { key: "show_legacy", label: "Show this page", type: "boolean", default: "1" },
      { key: "legacy_title", label: "Title", type: "text", default: "Legacy" },
      { key: "legacy_heading", label: "Gold heading", type: "text", default: "Over 55 years of legacy in Mumbai’s real estate." },
      { key: "legacy_body", label: "Text", type: "textarea", default: "Under the leadership of Samir N. Bhojwani, the firm’s direction has always been prominent locations and lavish layouts, blending thoughtful design with superior amenities, trusted by the top business and media industry leaders.\n\nThe firm has landmark projects on the way at Carter Road, Pali Hill and South Mumbai.", help: "Leave an empty line between paragraphs." },
    ],
  },
  {
    slug: "completed",
    title: "Completed Homes",
    description: "Title of the Completed Homes page (the homes are managed under Completed Homes list).",
    fields: [
      { key: "show_completed", label: "Show this page", type: "boolean", default: "1" },
      { key: "completed_title", label: "Title", type: "text", default: "Completed Homes" },
      { key: "completed_swipe", label: "Swipe hint (phones)", type: "text", default: "Swipe →", help: "Leave empty to hide it." },
    ],
  },
  {
    slug: "upcoming",
    title: "Upcoming Locations",
    description: "Title of the Upcoming Locations page (the locations are managed under Upcoming Locations list).",
    fields: [
      { key: "show_upcoming", label: "Show this page", type: "boolean", default: "1" },
      { key: "upcoming_title", label: "Title", type: "text", default: "Upcoming Locations" },
    ],
  },
  {
    slug: "office",
    title: "Corporate Office",
    description: "The last page: office picture, address and email.",
    fields: [
      { key: "show_office", label: "Show this page", type: "boolean", default: "1" },
      { key: "office_title", label: "Title", type: "text", default: "Corporate Office" },
      { key: "office_image", label: "Picture", type: "image", default: "/uploads/office-samir-complex.jpg" },
      { key: "office_image_alt", label: "Picture description (for accessibility)", type: "text", default: "Samir Complex, Bandra West" },
      { key: "office_address", label: "Address", type: "textarea", default: "Samir Complex, 1st Floor\nSt Andrew’s Road, Bandra West\nMumbai 400050", help: "One line per row." },
      { key: "office_wall_text", label: "Address written on the picture (phones)", type: "textarea", default: "Samir Complex, 1st Floor, St Andrew’s Road,\nBandra West, Mumbai 400050", help: "Short version in at most two lines; on phones it is written on the wall in the picture." },
      { key: "office_email_label", label: "Email label", type: "text", default: "Email" },
      { key: "office_email", label: "Email address", type: "text", default: "homes@bhojwani.co.in" },
    ],
  },
  {
    slug: "project",
    title: "Project popup",
    description: "The full-screen sketch that opens from an upcoming location (currently The Grand, Lower Parel). Its gold dot opens the documents page.",
    fields: [
      { key: "project_region", label: "Region title", type: "text", default: "South Mumbai" },
      { key: "project_area", label: "Area title", type: "text", default: "Lower Parel" },
      { key: "project_name", label: "Project name on the picture", type: "text", default: "The Grand" },
      { key: "project_image", label: "Sketch picture", type: "image", default: "/uploads/the-grand-sketch.jpg" },
      { key: "project_image_alt", label: "Picture description (for accessibility)", type: "text", default: "Pencil sketch of The Grand, Lower Parel" },
      { key: "project_line1", label: "Desktop heading, line 1", type: "text", default: "The Grand-Tower 1" },
      { key: "project_line2", label: "Desktop heading, line 2", type: "text", default: "Lower Parel" },
      { key: "project_line3", label: "Desktop heading, italic line", type: "text", default: "Coming soon..." },
      { key: "show_documents", label: "Show the gold dot that opens the documents page", type: "boolean", default: "1" },
      { key: "documents_label", label: "Documents page name (for accessibility)", type: "text", default: "The Grand permissions" },
      { key: "documents_pdf_label", label: "“Open PDF” link text", type: "text", default: "Open original PDF ↗" },
    ],
  },
  {
    slug: "approvals",
    title: "Approvals page",
    description: "A simple page reached with the address ending in #approvals.",
    fields: [
      { key: "approvals_title", label: "Title", type: "text", default: "Approvals" },
      { key: "approvals_text", label: "Text", type: "textarea", default: "Approval and registration details for our projects will be listed here." },
    ],
  },
  {
    slug: "music",
    title: "Background music",
    description: "Music that starts with the visitor’s first tap, with a round mute button in the top-right corner.",
    fields: [
      { key: "music_enabled", label: "Play background music", type: "boolean", default: "1" },
      { key: "music_file", label: "Music file (MP3)", type: "audio", default: "/uploads/background-music.mp3" },
      { key: "music_volume", label: "Volume (0–100)", type: "text", default: "38" },
    ],
  },
];

export const ALL_FIELDS: FieldDef[] = SETTING_GROUPS.flatMap((g) => g.fields);

export type Settings = Record<string, string>;

export function defaultSettings(): Settings {
  return Object.fromEntries(ALL_FIELDS.map((f) => [f.key, f.default]));
}
