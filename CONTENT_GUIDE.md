# How to update the YIFO website

You can do all of this in a web browser on github.com. When a change is saved to the `main` branch, the live site updates by itself in about a minute.

## Post an activity

**1. Upload the photos** (skip this if there are none)

1. Open the folder `content/photos`.
2. Choose **Add file**, then **Upload files**, and pick your photos (JPG or PNG).
3. Choose **Commit changes**.

Photos straight from a phone are fine. The site makes them smaller and removes hidden data such as the GPS position. The original photos stay in this repository, so do not upload anything here that must stay private.

**2. Write the update**

1. Open `content/activities/_template.md` and copy all of its text.
2. Go back to `content/activities`. Choose **Add file**, then **Create new file**.
3. Name the file with the date and a few words: `2026-12-22-farmer-training-juba.md`
4. Paste the text, replace it with your own, and choose **Commit changes**.

The update then appears on the Activities page, on the homepage (latest three) and on its project's page.

### The details at the top of the file

| Line | What to write | Needed? |
|---|---|---|
| `title` | A short, clear title | Yes |
| `date` | The day it happened, as `2026-12-22` | Yes |
| `location` | Town or payam, county, state | Yes |
| `summary` | One sentence saying what happened | Yes |
| `project` | `youth-opportunities` or `climate-environment-awareness`. Leave empty for general YIFO activities | No |
| `participants` | Who took part | No |
| `cover` | The file name of the main photo | No |
| `cover_description` | What the photo shows, for people who cannot see it | With `cover` |
| `author` | Who wrote it | No |
| `draft` | `yes` keeps it off the website | No |

Remove any line you do not need.

### Formatting the text

- Leave an empty line between paragraphs.
- `## Heading` makes a heading. `- item` makes a list. `**word**` makes bold text.
- `[YIFO](https://yifoss.org)` makes a link.
- `![What the photo shows](photo-name.jpg)` adds a photo. Put several on lines next to each other to make a gallery.

## Post a story or news

The same steps, in the folder `content/stories`. `location` is optional there.

## Publish a report

The Reports page is at https://yifoss.org/reports. A report appears there once its PDF is uploaded, and links to the page then appear on Resources and in the footer.

1. Upload the cover picture (PNG or JPG) to `content/photos`.
2. Upload the PDF to `content/reports`.

Both names must match the `file` and `cover` lines in the report's `.md` file in `content/reports`, including capital letters. For a new year, copy that `.md` file and change its details. The cover is optional.

Upload a report only after the Board has approved it: everything here becomes public.

## If the site does not update

A mistake in a file stops the update, and the live site stays as it was. Open the latest deployment in Vercel: the message names the file and says what to fix. The usual causes are a photo name spelled differently (capital letters count) or a date in the wrong form.

## Change a page

| To change | Edit |
|---|---|
| The text of a page | `body/`, for example `body/about.html` |
| A page's heading, introduction or search description | The `PAGES` list in `build.mjs` |
| Menu and footer | `partials/header.html`, `partials/footer.html` |
| Colors and layout | `css/style.css` |
| Team photos | `assets/images/team/` (720 × 900 pixels) |

To add a project: create its page in `body/projects/`, add it to `PROJECTS` and `PAGES` in `build.mjs`, and add a card in `body/projects.html`.

The drawings in `assets/images/scenes/` stand in until YIFO has its own photographs.

## Writing for the website

- Write as the organization: state what YIFO does. Do not describe the page, explain how a button works or announce what is missing.
- Keep it short and factual. A heading and one sentence are often enough.
- A section with no content stays off the page until there is something to show.

## Before you publish

- Get permission before showing someone's face, name or words. For children, get it from a parent or guardian.
- Publish a number only if you have the record behind it.
- Say clearly when something is planned and not yet done or funded.
- Name a partner only after the partnership is confirmed.

## Adding a community quote

Once the person has agreed, add this to the "Community voices" section of `body/impact.html`:

```html
<blockquote class="statement">Their exact words.</blockquote><p>Name, place, activity, year</p>
```
