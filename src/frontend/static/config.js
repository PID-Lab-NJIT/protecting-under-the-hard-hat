/* PUTHH site configuration — single source of truth for external URLs.
   Loaded BEFORE script.js on every page. */
const PUTHH_CONFIG = {
  // AWS Lambda: survey submission
  SURVEY_ENDPOINT: 'https://nn6mnazknqfj6su7x5cm4svs640nmglc.lambda-url.us-east-2.on.aws/survey',
  // AWS Lambda: localized resources lookup
  LOCAL_RESOURCES_ENDPOINT: 'https://xo4yg2k32agti3frvpgix5sp5m0vemso.lambda-url.us-east-2.on.aws/local-resources',
  // AWS Lambda: contact form (POST {name, email, message}; see src/backend/send_email/docs/spec.md)
  CONTACT_ENDPOINT: 'https://oc7tejhk2alopqzimzczp4hxlu0dynqb.lambda-url.us-east-2.on.aws/',
  // Google Sheets "Published to the web" CSV links (File → Share → Publish to web → CSV).
  // While empty, the site uses the bundled supporters.json / inline testimonies.
  // SUPPORTERS_SHEET_URL is the CSV form of the published "Supporters Info" sheet
  // (columns: ID, Tab, Entity Name, Website Link, Logo Link; Tab = Committed
  // Partners / Associations / Contractors / Unions / Industry Allies).
  SUPPORTERS_SHEET_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQnKJvyvFe2oZZJRgEZ9XgfbaTNOajtAst94TI0BxUU-FAEbHuT6wwGHekOmX0iVQ/pub?output=csv',
  // CSV form of the published Testimonies sheet
  // (columns: Name, Role/Title, Testimony Text, Picture). While empty,
  // the site shows the bundled testimonies from supporters.json.
  TESTIMONIES_SHEET_URL: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQkx0H_i2QM8-j_UgGopKgzF1R9azO48U3c8NI-i7MwFIWTH5JasuODne9Skq6T0vNkCGCM7MzMzfYP/pub?output=csv',
  // Content spreadsheet tabs, published the same way (one CSV link per tab).
  // While a link is empty, the site shows that tab's backup copy from
  // static/content.json; once a link is set, the tab is the source of truth.
  // Tab layouts: docs/content-updates.md; importable tabs:
  // docs/templates/website-content.xlsx
  TEAM_SHEET_URL: '',       // columns: Section, Name, Role, Affiliation, Photo, Bio
  FUNDING_SHEET_URL: '',    // columns: Icon, Image link, Year, Award Name, Award Organization, About the award, Link
  LINKS_SHEET_URL: '',      // columns: Name, What it is, URL
  RESOURCES_SHEET_URL: '',  // columns: Section, Section intro, Title, Icon, Description, Link
  SITETEXT_SHEET_URL: '',   // columns: Page, Which text, Text
  // Google Form: Order Materials (iframe appends ?embedded=true)
  GOOGLE_FORM_URL: 'https://docs.google.com/forms/d/e/1FAIpQLScNOBfKAanjziMngN4BmT3u5t5XD_xUlo1_dXkkg3mvdpPFqQ/viewform',
  // Public-facing survey URL used in share/email text
  PUBLIC_SURVEY_URL: 'https://pid-lab-njit.github.io/protecting-under-the-hard-hat/questionnaire/',
  // Contact email (mailto target for Contact tab form + copy button)
  CONTACT_EMAIL: 'info@protectingunderthehardhat.org'
};
