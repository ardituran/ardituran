# Repo notes

Notes that are kept out of `README.md` so the profile page stays short.

## Repo card

- **What is this?** My GitHub profile page. GitHub shows this README on my profile, together with two SVG images in `assets/` and a contribution snake that refreshes every day.
- **What is it for?** A short first look for recruiters and other QA people: who I am, what I use, and links to my resume and portfolio repos.
- **How does it run?** Nothing to run. Edit `README.md`, commit on a branch, open a pull request. The workflow `.github/workflows/snake.yml` redraws the snake SVG once a day into the branch `ardituran/chore/snake-output`.
- **What do I need?** A GitHub account and a text editor. The images use external badge services, so the page needs internet to show them.
- **What are the limits?** The snake image is a moving SVG on another branch, not a file here. Badge images come from third party sites and may fail to load. The pre-commit hook blocks a commit that carries a credential value. The GitHub stats block was removed from the README on 2026-12-30 because `github-readme-stats.vercel.app` answered HTTP 503 and the images did not show.

### Frequently asked questions

**Why is the snake not in this branch?** The workflow writes it to the branch `ardituran/chore/snake-output`, and the README links that file by URL. Delete the branch and the snake image stops showing.

**I edited the README but the profile page did not change.** Make sure the pull request is merged to `main`. The profile reads `README.md` from the default branch only.

**How do I add another portfolio link?** Add one more `<a>` tag in the "Where to find me" block, then check that the link opens.

## Docs

| File | Content |
| --- | --- |
| [maintain-with-ai.md](maintain-with-ai.md) | AI prompts and rules for editing the profile page |
| [repo-card.md](repo-card.md) | This file: repo overview, limits, and FAQ |
