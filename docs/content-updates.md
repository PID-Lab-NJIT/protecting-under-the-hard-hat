# Updating Website Content

The website's content is edited in **one Google Spreadsheet, one tab per
area**. The website checks each connected tab every time someone opens a page,
so an edit shows on the visitor's next page load. No developer, no deploy.

| Tab | Controls on the website | Status |
| --- | --- | --- |
| Page Text | The wording on every page: Home cards, Our Mission, Our Goals, the one-line subtitle under each page heading, the card texts on the About Us and Supporters pages | Connected |
| Meet the Team | Meet the Team (under About Us) | Connected |
| Funding | Funding (under About Us): the awards and grants behind our work | Connected |
| Supporters | The five Supporters pages | Connected. The live site keeps the team's old Supporters sheet until the demo branch is promoted |
| Testimonies | Testimonies | Connected. The live site keeps the team's old Testimonies sheet until the demo branch is promoted |
| Resources | The Resources page: sections and their cards (today: Toolbox Talks) | Connected |
| Order Materials | The material cards, their sizes and photos | **Not connected yet** (a later update). Edits have no effect for now |
| Links | Footer icons (Instagram, LinkedIn), the order form, the contact email, the View Resources button and the "Take the Survey" buttons | Connected |
| Survey Resources | The national resource list shown in the survey, in English, Spanish and Portuguese | **Not connected yet** (a later update). Edits have no effect for now |
| Survey Questions | The survey's questions: their order, their text in three languages, and the skip rules | **Not connected yet** (a later update). Edits have no effect for now |
| Survey Choices | Every answer of the survey: its text in three languages, and what each answer points to in the results | **Not connected yet** (a later update). Edits have no effect for now |

The links of the connected tabs are in `src/frontend/static/config.js` on the
`dev` branch, so the **demo site already reads this spreadsheet**. The live
site reads it too once that branch is promoted; until then it keeps the team's
old Supporters and Testimonies sheets for those two areas.

The "Start Here" tab in the spreadsheet repeats these rules, has a column for
pasting each tab's publish link, and has notes for every tab.

---

## Setting up: import the workbook (once)

A ready-made workbook, `docs/templates/website-content.xlsx`, has every tab
already made and filled in with the website's current content, so nothing has
to be typed.

1. In Google Sheets: **File → Import → Upload**, pick the workbook, choose
   **Create new spreadsheet**, then **Import data**.
2. **Check the dropdowns.** Click a cell under a header marked `▾`. A small
   arrow should appear. If it does not, select that column's cells and choose
   **Data → Data validation**: add a dropdown with the values for that column
   (this guide lists them under each tab), and set it to **Show warning**
   (suggested lists) or **Reject input** (fixed names). The website works with
   or without the dropdowns.
3. **Let two columns hold several values (once).** After the import, a
   Sheets dropdown takes one value, so a cell with two or more (Supporters
   `Show on page`, Survey Resources `Topics`) gets a red "Invalid" mark. The
   website reads such cells all the same, but for the dropdown to offer
   several: select the column's cells (for example `Supporters!B5:B204`) →
   **Data → Data validation** → click the rule → **Advanced options →
   Display style: Chip** → tick **Allow multiple selections** → **Done**. Do
   it once per column. (Google shows that box only for dropdowns displayed
   as chips.) On a phone, a dropdown still takes one value at a time.
4. Optional, one minute per tab: **lock the header row.** Select row 4, then
   **Data → Protect sheets and ranges → Set permissions → Only you**.
5. Share the spreadsheet with the people who edit it.
6. **Publish the spreadsheet:** **File → Share → Publish to web → Link**, keep
   **Entire document**, choose **Comma-separated values (.csv)**, leave
   **Automatically republish when changes are made** ticked, click
   **Publish**, and copy the link. (Publishing tab by tab works too; it is
   only more clicks.) Publishing the entire document makes every tab public,
   so this spreadsheet must hold website content only, never anything private.
7. Send the link to whoever maintains the website. Each tab's own link is that
   link plus the tab's number: `…&gid=<number>`, the number at the end of the
   address bar when the tab is open. The seven connected tabs already have
   their links in `src/frontend/static/config.js`:

   | Tab | Slot |
   | --- | --- |
   | Page Text | `SITETEXT_SHEET_URL` |
   | Meet the Team | `TEAM_SHEET_URL` |
   | Funding | `FUNDING_SHEET_URL` |
   | Supporters | `SUPPORTERS_SHEET_URL` |
   | Testimonies | `TESTIMONIES_SHEET_URL` |
   | Resources | `RESOURCES_SHEET_URL` |
   | Links | `LINKS_SHEET_URL` |

Each tab is published once. After that, edits appear on the website on their
own.

**Until a tab's link is added, the website shows its backup copy** of that
area (`src/frontend/static/content.json`). The Funding tab currently holds
one example award, and that example is what the page shows; replace it with a
real award, or empty the tab to hide the page.

## When do edits go live?

The website re-checks every connected tab **each time someone opens the page**,
so an edit appears on the visitor's **next page load**. Give Google a few
seconds to a minute to update its published copy. Visitors who already have
the page open see the change on their next visit or reload. Nothing needs to
be run, pulled, or redeployed.

**There is no review step.** Once a tab's link is on the live website, an
edit goes live on the next page load.

## How every tab is laid out

Every tab has the same shape:

```
row 1   the title (a colored band)
row 2   one line of instruction in plain words
row 3   (empty)
row 4   the column headers, in red. A ▾ marks a column with a dropdown
row 5+  your rows
```

Rules for every tab:

- **Do not rename the column headers in row 4.** The website finds each
  column by its header. The tab name, the title and the instruction line can
  change.
- **Rows appear in the order they are in the tab.**
- **A row with a blank required cell stays hidden** (Name, Title, Award Name
  or Text, depending on the tab), so unfinished rows can wait in the tab.
- **Cells with ▾ have a dropdown.** Lists of suggestions accept other values
  too (for example a new Section name): press **Yes** if Sheets asks. Lists of
  fixed names must be kept exactly, because the website matches them.
- **Every cell is plain text**, so values such as `24/7` and phone numbers
  stay exactly as typed. If you add cells in a new column, set them to plain
  text too (**Format → Number → Plain text**).
- **Long text:** press **Ctrl+Enter** (Windows) or **Cmd+Enter** (Mac) inside a
  cell for a new line. A blank line starts a new paragraph.
- **Pictures:** paste a Google Drive link shared as **"Anyone with the
  link"** (share the file, not the folder), or leave the cell blank for the
  placeholder picture (on the Funding and Resources tabs, the icon shows
  instead). Some cells contain
  a path such as `static/assets/headshots/…` instead: it points to a picture
  stored with the website. Leave it as it is, or replace it with a Drive link.
- **A connected tab is the source for its area.** Delete a row and it
  disappears from the website.

## Page Text tab

One row per wording block. `Page` and `Which text` together name one spot on
the website; both have fixed dropdowns.

| Column | What goes in it |
| --- | --- |
| `Page` | The page the wording is on (dropdown) |
| `Which text` | The wording block on that page (dropdown) |
| `Text` | The wording. A blank line starts a new paragraph. A row with blank `Text` is ignored, so the wording stays as it is |

The spots the website knows:

| Page | Which text |
| --- | --- |
| Home | About card, About link, Mission card, Mission link |
| About Us | Subtitle, Mission card, Goals card, Team card, Funding card |
| Our Mission | Text |
| Our Goals | Text |
| Funding | Subtitle |
| Supporters | Subtitle, Partners card, Associations card, Contractors card, Unions card, Allies card, Testimonies card |
| Committed Partners, Associations, Contractors, Unions, Industry Allies, Testimonies | Subtitle |
| Resources | View Resources card |
| Order Materials | Subtitle, Form heading, Form text |
| Contact | Subtitle |

A row whose `Page` and `Which text` do not match a spot is ignored.

## Meet the Team tab

One row per person.

| Column | What goes in it |
| --- | --- |
| `Section` | Groups people into labeled rows on the page. Leave it blank for the top row, which has no label. **A new name (for example `Alumni`) makes a new row**, with no other change needed |
| `Name` | Required. A row without a name stays hidden |
| `Role` | e.g. `Assistant Professor`. For alumni, the years fit well here: `Student Researcher · 2024–2026` |
| `Affiliation` | The line under the role, e.g. the department or organization. For alumni, what they do now: `Now: B.S. Computer Science ’26 · Engineer at …` |
| `Photo` | Headshot. See "Pictures" above |
| `Bio` | Optional. A blank line starts a new paragraph. When blank, the card has no "View Full Bio" button |

## Funding tab

One row per award. The tab starts with one example award (`Example Award
Name`) so the format is visible. Replace it with the real award, or delete
the row: the page (menu item, About Us card and all) is hidden while the tab
has no rows.

Each card shows, from top to bottom: the icon (or the picture), the year,
the award name, the organization and the sentences. A line is left out when
its cell is blank.

| Column | What goes in it |
| --- | --- |
| `Icon` | Optional. One of the dropdown names: `Image`, `Medal`, `Trophy`, `Funding`, `Star`, `Certificate`, `Handshake`, `Heart`, `Flag`, `Building`. Blank or unknown shows the medal |
| `Image link` | Optional picture, shown instead of the icon. **A picture link always wins:** the card uses it whatever `Icon` says. Same rules as pictures above. If the picture can't be loaded, the icon shows instead |
| `Year` | Optional, e.g. `2026` |
| `Award Name` | Required. A row without a name stays hidden |
| `Award Organization` | Who gave or funded it |
| `About the award` | Optional. One or two sentences |
| `Link` | Optional web page (`https://…`). **A card with a link opens that page when it is clicked anywhere.** Anything that is not a web link is ignored |

## Supporters tab

One row per organization.

| Column | What goes in it |
| --- | --- |
| `ID` | Optional short code (e.g. `ACCNJ0`). The website ignores it |
| `Show on page` | Which page(s) the row shows on: `Committed Partners`, `Associations`, `Contractors`, `Unions`, `Industry Allies`. **A row can list several: separate them with commas** (e.g. `Committed Partners, Associations`) and it appears in each |
| `Entity Name` | The organization's name as it should appear |
| `Website Link` | Full URL (e.g. `https://…`). Leave blank for no link |
| `Logo Link` | Optional. A Google Drive share link, a direct image URL, or a path such as `logos/Contractors/waters-bugbee.jpeg`. Leave blank and a placeholder icon shows instead |

- **A row only appears once `Show on page` is filled in.** Rows with a name but
  no page are a staging area and stay hidden.
- Keep one row per organization, even when it shows on two pages.
- **Several pages in one cell:** type them separated by commas, or tick
  **Allow multiple selections** for this column once (setup step 3) and pick
  them in the dropdown. Either way the website reads them.
- Groups work independently: a group updates as soon as it has at least one
  row. Groups with no rows keep the content bundled with the website.
- The team's current sheet uses `Tab` as the name of this column. The website
  accepts both names.
- Avoid right-click "copy image address" links from Google search results.
  They contain `gstatic` or encrypted tokens and expire. For guaranteed
  uptime, a logo can also be stored with the website
  (`src/frontend/static/assets/logos/…`, then referenced `logos/…`).

## Testimonies tab

One row per testimony.

| Column | What goes in it |
| --- | --- |
| `Name` | The person's name (required) |
| `Role/Title` | e.g. `Foreman at Waters & Bugbee`. Shown under the name |
| `Testimony Text` | The testimonial (required). A row with empty text stays hidden until it is filled in |
| `Picture` | Optional headshot. Same rules as pictures above. Blank shows the placeholder headshot |

## Resources tab

One row per card.

| Column | What goes in it |
| --- | --- |
| `Section` | The group the card sits under, shown as a title on the page. Type it on the section's **first row** and leave it blank on the rows that follow. **A new name makes a new group**, with no other change needed |
| `Section intro` | The sentence under the section title. Fill it on the section's first row only. Optional |
| `Title` | Required. The card's heading. A row without a title stays hidden |
| `Icon` | Optional. `Image`, or one of the dropdown names (`People`, `Hard hat`, `Megaphone`, `Toolbox`, `Heart`, `Phone`, `Book`, `Video`, `Shield`, `Clipboard`, `Flag`, `List`, `Note`, `Users`, `Handshake`, `Lightbulb`, `Chat`, `Globe`, `Calendar`, `Envelope`). Blank or unknown shows the toolbox icon. **A picture link in the next column always shows the picture** |
| `Image link` | Optional picture, shown instead of the icon (a logo, for example). Blank keeps the icon. If the picture cannot be loaded, the icon shows instead. Same rules as pictures above: a Google Drive link shared as "Anyone with the link", or a path such as `static/assets/…` |
| `Description` | One or two sentences |
| `Link` | Optional web page (`https://…`). **A card with no link is shown as a plain card**, without the "Visit resource" line. Anything that is not a web link is ignored |

In a row that has pictures, a card without one gets a tile of the same size
with its icon, so the titles line up.

## Links tab

One row per link. `Name` is a fixed list: the website matches it exactly.

| Name | What it controls | A blank URL |
| --- | --- | --- |
| `instagram` | The Instagram icon in the footer | No icon |
| `linkedin` | The LinkedIn icon in the footer | No icon |
| `orderForm` | Order Materials: the form button and the embedded form | Keeps the current form |
| `contactEmail` | Contact page: the email shown, and what the Copy button copies | Keeps the current email |
| `viewResources` | Resources page: the "View Resources" button | Keeps the current address |
| `survey` | The "Take the Survey" buttons (menu and Home page) | Keeps the current address |

`URL` must be a full web address (`https://…`), except `viewResources` and
`survey`, which may also be an address inside the site
(`questionnaire/?resources=1`, `questionnaire/`).
`contactEmail` must be an email address.

## Order Materials tab (not connected yet)

Edits here have no effect until a later update connects this tab. The columns
are final, so the tab can be filled in ahead of time.

| Column | What goes in it |
| --- | --- |
| `Group` | A card on the page, e.g. `Vinyl Banners`, `Posters`, `Stickers`. Type it on the group's **first row**. A new name makes a new card |
| `Size` | The text on the size button, e.g. `Large (36"×60")`. Leave blank for a group with one set of photos. The first size of a group is shown first |
| `Badge` | Optional small pill at the top of the photo, e.g. `In Use` |
| `Image` | The photo. Same rules as pictures above |
| `Label` | Optional small pill at the bottom of the photo, e.g. `36" × 60" Banner` |
| `Caption` | The sentence under the photo |
| `Image description` | Optional. Read out to people who cannot see the picture. Blank uses the label or caption |
| `Icon` | The icon next to the group's title, on its first row. Same names as the Resources tab |

## Survey Resources tab (not connected yet)

Edits here have no effect until a later update connects this tab. The columns
are final, so the tab can be filled in ahead of time. One row per resource.

- **English:** `Title`, `Priority` (1 shows first: 1 = 24/7 crisis lines,
  2 = ongoing support, 3 = programs and meetings, 4 = information and
  training sites), `Topics` (any of `depression`, `alcohol`, `substances`,
  `abuse`, `gambling`, `firearm_access`, separated by commas), `Note line`,
  `Description`, and up to five buttons: a call button, two text buttons and
  two website buttons. A resource with several topics lists them separated by
  commas; for the dropdown to offer several, see setup step 3.
- **Each button has its own columns:** the text shown on the button, and the
  number or link it goes to (text buttons can also carry a pre-filled
  message). Leave a button-text cell blank for an automatic label such as
  `Call 1-800-…` or the website's name.
- **Spanish and Portuguese:** title, note line, description and button text.
  Leave a cell blank to fall back to English.
- `Note line` and other cells often hold values such as `24/7`. Keep them as
  plain text so Sheets does not turn them into a date.

## Survey Questions and Survey Choices tabs (not connected yet)

Edits here have no effect until a later update connects these tabs. They start
as an exact copy of the survey as it runs today, in three languages.

**Survey Questions: one row per question.** The row order is the survey order.

| Column | What goes in it |
| --- | --- |
| `#`, `Question ID` | Fixed. Never change them: together they name the column of this question's answers in the responses file |
| `Type ▾` | `Single choice` or `Multiple choice` |
| `Must answer ▾` | `Yes` or `No` |
| `Question (English) *`, `(Spanish)`, `(Portuguese)` | The question text. A blank translation shows the English text; a blank English question hides the question |
| `Ask only if · question ▾`, `· answer ▾`, `· value` | The skip rule: ask this question only when that question's answer `is` or `is not` that `Answer ID`. Blank = always ask |
| `Or also if · question ▾`, `· answer ▾`, `· value` | A second way for the question to be asked (or). Leave blank when not needed |

**Survey Choices: one row per answer.** The answers of a question show in the
order of their rows.

| Column | What goes in it |
| --- | --- |
| `Question ID ▾ *` | The question this answer belongs to |
| `Answer ID *` | Fixed. It is what gets stored when someone picks this answer. Never change it |
| `Answer (English) *`, `(Spanish)`, `(Portuguese)` | The answer text. A blank translation shows the English text; a blank English answer hides the answer |
| `None of these ▾` | `Yes` for answers like "None of the above": picking one clears the other answers of the question |
| `Points to ▾`, `Also points to ▾` | The topic or topics the answer points to. They decide which resources are recommended |
| `Removes topic ▾` | A topic this answer switches off |
| `Urgency ▾` | Blank, `Moderate` or `Urgent`. The highest one picked sets the results heading |
| `Why text`, `(Spanish)`, `(Portuguese)` | Shown under "Why are we showing you these resources?" when the answer is picked |
| `Group why text`, `(Spanish)`, `(Portuguese)` | The same, for a group of answers that say the same thing |

Rules that keep the survey and its data safe:

- **Reorder by moving rows.** Never renumber `#` afterwards: the numbers are
  names for the data, not positions, and changing them splits the answers of a
  question across two columns.
- **A question with a skip rule must come after the question it depends on.**
- **Empty rows are ignored**, wherever they are. A new question shows only once
  it has its English text and at least one answer with text.
- **Changing wording never touches the data**, because answers are stored as
  IDs, never as text.

## Survey's local resources sheet

The survey's **local** resource list comes from the team's separate
"Resources" sheet, which reaches the survey through the server. That sync runs
on a schedule and the server keeps a copy for up to four hours, so an edit
there can take hours to appear.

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
- Changes usually appear within a minute or two; allow up to about five
  minutes, because Google keeps its published copy that long. If a change
  stays away longer, the publish dialog has a **Republish now** button.
- **Publishing the entire document publishes every tab.** Keep private
  material out of this spreadsheet.

## For the website maintainer

- `src/frontend/static/content.js` reads every tab and draws the page.
- `CONTENT_SHEET_CSV`, at the top of `src/frontend/static/config.js`, is the
  published link of the spreadsheet. Each tab's link is that plus
  `&gid=<tab number>`; the number of a tab is the `gid` in the address bar
  when the tab is open in Google Sheets. An empty slot switches a tab off: the
  site shows its backup copy for that area.
- `src/frontend/static/sheet-utils.js` holds the shared helpers: CSV parsing,
  header lookup (`findHeaderRow` finds the header row in the first rows of a
  tab, which is why tabs can start with a title and an instruction line),
  caching, fetching, text escaping and link checking.
- `src/frontend/static/content.json` is the backup copy of every tab except
  Supporters and Testimonies (`supporters.json`).
- Page wording spots are marked in `index.html` with
  `data-site-text="Page|Which text"`. Add an attribute to make another piece
  of wording editable; add a row to the Page Text tab and to the backup copy.
- The icon names of the `Icon` columns are the keys of `ICONS` in
  `content.js`. A raw icon class (`fa-heart`) is accepted too.
- The Funding tab also accepts the column names it had before it was renamed
  (`Title`, `From`, `Description`), so a copy published earlier keeps working.
- A link added to `config.js` needs a deploy of that branch. After that, the
  tab is read on every page load with no further deploys.
