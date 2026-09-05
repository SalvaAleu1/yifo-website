# YIFO Static Content Workflow

This website intentionally remains a static website until YIFO has funding for a database and content-management system.

## Important rule

**Never edit the generated top-level HTML pages directly.**

The editable source pages are in `body/`, shared layout files are in `partials/`, styles are in `css/`, JavaScript is in `js/`, and images are in `assets/images/`.

The deployment build runs `npm run build`, which executes `build.sh` and regenerates the top-level pages.

## Adding a new program

1. Add or update the program in `body/programs.html`.
2. Use only confirmed YIFO information.
3. Add the relevant category in `data-cats` when necessary: `youth`, `climate`, `innovation`, `livelihoods`, `environment`, or `community`.
4. Add a suitable image under `assets/images/`.
5. Use an informative `alt` description.
6. If the program is featured on the homepage, update `body/index.html` as well.
7. If the program has a specific project, update `body/projects.html`.
8. Run `npm run build` before deployment.

## Adding news or a story

1. Add the story card to `body/stories.html`.
2. Include its category, headline, summary, image, and date/status when available.
3. Use a real YIFO image when one exists; otherwise use the appropriate temporary agriculture or youth illustration already stored in `assets/images/`.
4. Do not invent dates, beneficiaries, results, partnerships, funding, locations, or statistics.
5. If the story should appear on the homepage, update the latest-stories section in `body/index.html`.
6. Run `npm run build` before deployment.

## Images

Temporary editorial illustrations currently available:

- `assets/images/farmer-placeholder.svg` — agriculture, farming, climate, environment, and farmer-related sections.
- `assets/images/youth-placeholder.svg` — youth, leadership, opportunities, training, and youth-development sections.

These are temporary visual assets. They should be replaced with YIFO's own photographs when suitable photographs become available.

## Accuracy standard

Do not publish:

- invented impact statistics;
- unconfirmed partners;
- unconfirmed project status;
- fake staff or board members;
- fictional beneficiary stories;
- placeholder phrases such as "coming soon" or "to be confirmed" on public content;
- claims that forms, subscriptions, or submissions are stored when no backend exists.

When a project is proposed but not funded or implemented, say so clearly.

## Future CMS migration

The static content structure is deliberately kept simple so it can later be migrated to a database/CMS. When funding is available, the future system can replace the HTML editing workflow with authenticated staff accounts, database-backed programs/news/projects, image storage, approvals, and an admin dashboard without changing the public information architecture unnecessarily.
