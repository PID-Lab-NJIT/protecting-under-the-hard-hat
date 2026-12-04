# Updating Website Content

The website's content is edited in **one Google Spreadsheet, one tab per
area**. The website checks each tab every time someone opens a page, so an
edit shows on the visitor's next page load. No developer, no deploy.

| Tab | Controls on the website | Reads from |
| --- | --- | --- |
| Team | Meet the Team (under About Us) | The tab once it is linked. Until then, a backup copy kept with the website |
| Awards & Grants | Awards & Grants (under About Us). Comes with one example award; hidden again when the tab has no rows | Same as Team |
| Links | The social icons in the footer at the bottom of every page | Same as Team |
| Supporters | The Supporters groups | The tab, once it is linked |
| Testimonies | Testimonies | The tab, once it is linked |

The "Start Here" tab in the spreadsheet repeats these rules, has an example
for every column, and has a column for pasting each tab's publish link.

---

## Setting up: import the workbook

A ready-made workbook, `docs/templates/website-content.xlsx`, has every tab
already made. Team, Awards & Grants (one example award), Supporters and
Testimonies come filled in with the website's current content, so nothing has
to be typed.

1. In Google Sheets: **File → Import → Upload**, pick the workbook, choose
   **Create new spreadsheet**, then **Import data**.
2. Share the spreadsheet with the people who edit it.
3. For each tab the website should read: **File → Share → Publish to web**.
4. Under "Link", pick the **tab** and choose **Comma-separated values
   (.csv)**.
5. Click **Publish**, copy the link, and send it to whoever maintains the
   website. It goes into one slot in `src/frontend/static/config.js`:

   | Tab | Slot |
   | --- | --- |
   | Team | `TEAM_SHEET_URL` |
   | Awards & Grants | `AWARDS_SHEET_URL` |
   | Links | `LINKS_SHEET_URL` |
   | Supporters | `SUPPORTERS_SHEET_URL` |
   | Testimonies | `TESTIMONIES_SHEET_URL` |

Each tab is published once. After that, edits appear on the website on their
own.

**Until a tab's link is added, the website shows its backup copy** of that
area (`src/frontend/static/content.json`). That is why Awards & Grants shows
its example award and the footer icons are not visible yet.

## When do edits go live?

The website re-checks every linked tab **each time someone opens the page**,
so an edit appears on the visitor's **next page load**. Give Google a few
seconds to a minute to update its published copy. Visitors who already have
the page open see the change on their next visit or reload. Nothing needs to
be run, pulled, or redeployed.

**There is no review step.** Once a tab's link is on the live website, an
edit goes live on the next page load.

## Rules for every tab

- **Do not rename the column headers.** The website finds each column by its
  header. Tab names can change.
- **Rows appear in the order they are in the tab.**
- **A row with no Name (or no Title) stays hidden**, so unfinished rows can
  wait in the tab.
- **A linked tab is the source for its area.** Delete a row and it
  disappears from the website.
- **Pictures:** paste a Google Drive link shared as **"Anyone with the
  link"** (share the file, not the folder), or leave the cell blank for the
  placeholder picture. Some cells contain a path such as
  `static/assets/headshots/…` instead: it points to a picture stored with the
  website. Leave it as it is, or replace it with a Drive link.
- **Start Here has an example for every column.** The only example row inside
  a tab is the first award in Awards & Grants: replace it with a real award
  (or delete the row, which hides the page until a row is added).

## Team tab

One row per person.

| Column | What goes in it |
| --- | --- |
| `Section` | Groups people into labeled rows on the page. Leave it blank for the top row, which has no label. **A new name (for example `Alumni`) makes a new row**, with no other change needed |
| `Name` | Required. A row without a name stays hidden |
| `Role` | e.g. `Assistant Professor`. For alumni, the years fit well here: `Student Researcher · 2024–2026` |
| `Affiliation` | The line under the role, e.g. the department or organization. For alumni, what they do now: `Now: B.S. Computer Science ’26 · Engineer at …` |
| `Photo` | Headshot. See "Pictures" above |
| `Bio` | Optional. Press **Ctrl+Enter** (Windows) or **Cmd+Enter** (Mac) for a new line. A blank line starts a new paragraph. When blank, the card has no "View Full Bio" button |

## Awards & Grants tab

One row per award or grant. The tab starts with one example award
(`Example Award Name`) so the format is visible. Replace it with the real
award, or delete the row: the page (menu item, About Us card and all) is
hidden while the tab has no rows.

| Column | What goes in it |
| --- | --- |
| `Type` | The group the card sits under: `Award`, `Grant`, or any other name, which makes its own group |
| `Year` | e.g. `2026` |
| `Title` | Required. A row without a title stays hidden |
| `From` | Who awarded or funded it |
| `Description` | One or two sentences |
| `Link` | Optional web page (`https://…`). Anything that is not a web link is ignored |

## Links tab

| Column | What goes in it |
| --- | --- |
| `Name` | Which link it is. The website knows `instagram` and `linkedin`. Spell them exactly like this |
| `URL` | The full address (`https://…`). A blank or non-web address hides the icon |

## Supporters tab

| Column | What goes in it |
| --- | --- |
| `ID` | Optional short code (e.g. `ACCNJ0`). The website ignores it |
| `Tab` | Which page(s) the row shows on: `Committed Partners`, `Associations`, `Contractors`, `Unions`, `Industry Allies`. **A row can list several — separate them with commas** (e.g. `Committed Partners, Associations`) and it appears in each |
| `Entity Name` | The organization's name as it should appear |
| `Website Link` | Full URL (e.g. `https://…`). Leave blank for no link |
| `Logo Link` | Optional. A Google Drive share link, a direct image URL, or a path such as `logos/Contractors/waters-bugbee.jpeg`. Leave blank and a placeholder icon shows instead |

- Formatting the data as a Google Sheets **Table** is fine. The website reads
  the published CSV the same way.
- **A row only appears once its `Tab` is filled in.** Rows with a name but no
  Tab are a staging area and stay hidden.
- Keep one row per organization.
- Groups work independently: a group updates as soon as it has at least one
  row. Groups with no rows keep the content bundled with the website.
- Avoid right-click "copy image address" links from Google search results.
  They contain `gstatic` or encrypted tokens and expire. For guaranteed
  uptime, a logo can also be stored with the website
  (`src/frontend/static/assets/logos/…`, then referenced `logos/…`).

## Testimonies tab

| Column | What goes in it |
| --- | --- |
| `Name` | The person's name (required) |
| `Role/Title` | e.g. `Foreman at Waters & Bugbee`. Shown under the name |
| `Testimony Text` | The testimonial (required). A row with empty text stays hidden until it is filled in |
| `Picture` | Optional headshot. Same rules as pictures above. Blank shows the placeholder headshot |

## Survey resources sheet

The survey's local resource list comes from the team's separate "Resources"
sheet, which reaches the survey through the server. That sync runs on a
schedule and the server keeps a copy for up to four hours, so an edit there
can take hours to appear.

Keep **one row per organization**. If the organization serves several
partners, list them **comma-separated in `Union/Contractor`**. The website
splits them into separate searchable cards. Example: title `Hunterdon Health`
with `Union/Contractor` = `Vollers, HVI, Layout, Assuncao Bros` becomes four
cards ("Hunterdon Health Vollers", "Hunterdon Health HVI", …). Searching a
partner name ("vollers") shows just that card. Searching the organization
name ("hunterdon health") shows all of them.

## Good to know

- **Renaming a tab is fine.** The published link targets the tab itself, not
  its name. Do **not** rename the column headers.
- **Fallback guarantee:** if a tab can't be reached (unpublished, deleted,
  Google outage), visitors who were on the site in the last ten minutes keep
  their last good copy, and everyone else gets the backup copy kept with the
  website. The page never breaks.
- **A renamed column does not wipe the page.** If a tab no longer looks like
  the tab the website expects, the website keeps showing the last good copy.
- **Reverting:** remove the tab's link from `config.js` and the website shows
  its backup copy again.
- **The backup copy is a snapshot.** Once the tabs have been edited for a
  while, ask the website maintainer to refresh `content.json` from the
  spreadsheet, so an outage would not show old content.
- Changes can take a few minutes to appear. Google caches published files.

## For the website maintainer

- `src/frontend/static/content.js` reads every tab and draws the page.
- `src/frontend/static/sheet-utils.js` holds the shared helpers: CSV parsing,
  caching, fetching, text escaping and link checking.
- `src/frontend/static/content.json` is the backup copy of Team, Awards &
  Grants and Links.
- A link added to `config.js` needs a deploy of that branch. After that, the
  tab is read on every page load with no further deploys.
