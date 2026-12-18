# Portfolio

My personal portfolio site, built with **Jekyll** (a Ruby static site generator) and hosted on **GitHub Pages**.

**Live site:** https://vasken-p.github.io

## How the site works

The homepage is the **outside of an 8-bit HQ tower**. It opens at street level, and scrolling up climbs the tower. Clicking the yellow door goes inside, where each floor is its own page. An elevator panel on the right moves between floors (keyboard: `U`/`D`, `L` and `1`–`5`, `Esc` to exit).

Inside, the text is hidden in the room: **objects that glow and sparkle open a panel when clicked**, and a second click puts it away. **Quick view** (the switch on the landing page, or `Q` inside) shows every floor as plain text instead.

| Floor | Room | Clickable objects |
|---|---|---|
| L | Lobby | Reception desk: who I am |
| 1 | Career plan | Roadmap pins NOW / NEXT / GOAL, holo-table: why I do this |
| 2 | Origin | Framed photo: my story · trophy case: badges · diary: milestones |
| 3 | Gadget lab | Gadget rack: skills · Morse telegraph: MasterMorse |
| 4 | Lounge | Arcade cabinet: rhythm game · wall calendar: calendar app |
| 5 | Signal deck | Beacon console: contact |

**Heroes** hang around the HQ and share fun facts when clicked (click again to dismiss): Overtime (Lobby), Cipher (Origin), Firewall (Lab) and Respawn (Lounge) each have a 40% chance of being on their floor per visit, always in the same spot. Pat Powers flies past the top of the tower on the landing page every 20–30 seconds; clicking him makes him hover while his fact is open. Add `?heroes=all` to a floor's URL to see every hero at once. Heroes are set in `_data/heroes.yml`.

Everything is driven by data: the rooms and their objects are in `_data/floors.yml`, and the text they show is in `_data/profile.yml` and `_projects/`.

## Structure

| Path | What's in it |
|---|---|
| `_config.yml` | Name, email, GitHub username, links |
| `_data/profile.yml` | Intro, hero file, career plan, mission, story, badges, diary milestones, skills |
| `_data/floors.yml` | The floors: names, links, how each room is drawn, and its objects (position, sprite, what it opens) |
| `_data/sprites.yml` | Size of every object sprite (generated with the art) |
| `_data/heroes.yml` | The heroes: floor, spot, spawn chance, fun fact |
| `_projects/*.md` | One briefing room per project, on the floor set by `floor:`. Set `private: true` to hide a repo link |
| `_layouts/` | `outside` (tower), `floor` (every interior page), `project` (briefing rooms) |
| `_includes/stage.html`, `info.html` | The room's objects, and the panel each one opens |
| `assets/js/tower.js` | Draws the tower on a canvas |
| `assets/js/hq.js` | Elevator rides, doors, guide prompt, keyboard shortcuts |
| `assets/img/views/` | The window view for each floor, higher floors see more sky |
| `assets/img/room/` | Room art: ceiling, floor and wall tiles, lab monitors, and every object in `sprites/` |

All the pixel art is original and generated with code.

## Run it locally

```bash
bundle install
bundle exec jekyll serve
# then open http://localhost:4000
```

## Deploy

Push to the `main` branch of the `<username>.github.io` repo. In **Settings → Pages**, set the source to *Deploy from a branch* → `main` / `(root)`. GitHub runs Jekyll and publishes the site.
