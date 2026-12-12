# Portfolio

My personal portfolio site, built with **Jekyll** (a Ruby static site generator) and hosted on **GitHub Pages**.

**Live site:** https://vasken-p.github.io

## Structure

| Path | What's in it |
|---|---|
| `_config.yml` | Name, email, GitHub username, links |
| `_data/profile.yml` | About text, skills, highlights, volunteer work and hobbies |
| `_projects/*.md` | One file per project. Each becomes its own page at `/projects/<name>/` |
| `_layouts/`, `_includes/` | HTML templates |
| `assets/css/style.css` | All styles (light and dark mode) |
| `assets/js/site.js` | Mobile menu, active-section nav, scroll-in animations |

## Adding a project

Copy one of the files in `_projects/`, change the front matter (`title`, `summary`, `repo`, `tags`, and optionally `youtube` for a pitch video ID), and write the page body in Markdown.

## Run it locally

```bash
bundle install
bundle exec jekyll serve
# then open http://localhost:4000
```

## Deploy

Push to the `main` branch of the `<username>.github.io` repo. In **Settings → Pages**, set the source to *Deploy from a branch* → `main` / `(root)`. GitHub runs Jekyll and publishes the site.
