/* PUTHH site configuration — single source of truth for external URLs.
   Loaded BEFORE script.js on every page. */
/* The content spreadsheet, published to the web as CSV. Each tab's link below is this
   one plus the tab's number. If the spreadsheet is ever published again, only this
   line (and the tab numbers) changes. */
const CONTENT_SHEET_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTWwepwue2xxcvRIHPH8QvEH8La0q9acEIZsGXPXtPCOJzlmeI87JcLXPy2ewCwTkC8kHmxAj1XHAXn/pub?output=csv';

const PUTHH_CONFIG = {
  // AWS Lambda: survey submission
  SURVEY_ENDPOINT: 'https://nn6mnazknqfj6su7x5cm4svs640nmglc.lambda-url.us-east-2.on.aws/survey',
  // AWS Lambda: localized resources lookup
  LOCAL_RESOURCES_ENDPOINT: 'https://xo4yg2k32agti3frvpgix5sp5m0vemso.lambda-url.us-east-2.on.aws/local-resources',
  // AWS Lambda: contact form (POST {name, email, message}; see src/backend/send_email/docs/spec.md)
  CONTACT_ENDPOINT: 'https://oc7tejhk2alopqzimzczp4hxlu0dynqb.lambda-url.us-east-2.on.aws/',
  // The content spreadsheet, published to the web as CSV
  // (File → Share → Publish to web → Link → Entire document → CSV).
  // One link per tab: the published link plus the tab's number (&gid=…), which is
  // the number at the end of the address bar when that tab is open.
  // The site reads every linked tab on each page load. While a link is empty, the
  // site shows that tab's built-in copy (static/supporters.json, static/content.json).
  // Tab layouts: docs/content-updates.md
  SUPPORTERS_SHEET_URL: CONTENT_SHEET_CSV + '&gid=388002787',    // "Supporters": ID, Show on page, Entity Name, Website Link, Logo Link
  TESTIMONIES_SHEET_URL: CONTENT_SHEET_CSV + '&gid=1887167776',  // "Testimonies": Name, Role/Title, Testimony Text, Picture
  TEAM_SHEET_URL: CONTENT_SHEET_CSV + '&gid=683075859',          // "Meet the Team": Section, Name, Role, Affiliation, Photo, Bio
  FUNDING_SHEET_URL: CONTENT_SHEET_CSV + '&gid=409996646',       // "Funding": Icon, Image link, Year, Award Name, Award Organization, About the award, Link
  LINKS_SHEET_URL: CONTENT_SHEET_CSV + '&gid=1441889108',        // "Links": Name, What it is, URL
  RESOURCES_SHEET_URL: CONTENT_SHEET_CSV + '&gid=1888883986',    // "Resources": Section, Section intro, Title, Icon, Description, Link
  SITETEXT_SHEET_URL: CONTENT_SHEET_CSV + '&gid=1120409627',     // "Page Text": Page, Which text, Text
  // In the spreadsheet but not read by the site yet: Order Materials, Survey
  // Resources, Survey Questions, Survey Choices.
  // Google Form: Order Materials (iframe appends ?embedded=true)
  GOOGLE_FORM_URL: 'https://docs.google.com/forms/d/e/1FAIpQLScNOBfKAanjziMngN4BmT3u5t5XD_xUlo1_dXkkg3mvdpPFqQ/viewform',
  // Public-facing survey URL used in share/email text
  PUBLIC_SURVEY_URL: 'https://pid-lab-njit.github.io/protecting-under-the-hard-hat/questionnaire/',
  // Contact email (mailto target for Contact tab form + copy button)
  CONTACT_EMAIL: 'info@protectingunderthehardhat.org'
};
