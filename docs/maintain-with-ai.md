# Maintain this repo with AI

This repo is my public GitHub profile page. An AI assistant can help with wording and layout, but it must not add a claim I cannot prove.

## 1. Open the repo in VS Code

```bash
git clone https://github.com/ardituran/ardituran.git
cd ardituran
git config core.hooksPath .githooks
```

The hook blocks a commit that carries a credential value.

## 2. Rules the AI must follow

1. Never add a job title, a number, or a tool that is not in my resume. Numbers come from Squash TM or Jira.
2. Keep the honest line about still learning automation. Do not upgrade "learning" to "expert".
3. Keep the README self-contained. It uses HTML for the centered layout, so do not convert the whole page to Markdown.
4. Do not remove the alt text on an image. It is what a screen reader and a slow connection see.
5. Do not add a tracker script, a visitor counter, or a badge that needs a paid account.
6. Keep the contact email as it is. Do not add a phone number.
7. Show the diff before saving.

## 3. Ready-to-paste prompts

### Explain this repo to me

```
Read README.md and docs/maintain-with-ai.md.
Explain in 8 lines of simple English:
- what GitHub shows from this repo on my profile
- where the images come from
- what the daily workflow does
- what I must not break
Do not change any file.
```

### Change one line or one block

```
Here is the block I want to change: <paste block>.
Here is what I want it to say: <goal>.
Rewrite it with the same HTML shape and alt text, simple English.
Show the before and after, then wait for my "oke".
```

### Check the links

```
Read README.md and list every link. For each one, tell me which repo or page it
points to and whether the text of the link still describes it.
Report dead links or old names. Do not edit anything.
```

### Check before commit

```
Run git status and git diff --stat.
Tell me: which files changed, whether any claim is not in my resume,
whether any alt text was removed, and whether any credential is in the diff.
Do not commit until I say "oke".
```

## 4. Where to change what

| I want to change | File to open |
| --- | --- |
| Text, badges, links | `README.md` |
| The banner and the Pac-Man image | `assets/banner.svg`, `assets/pacman.svg` |
| The snake schedule | `.github/workflows/snake.yml` |
| The GitHub stats images | `.github/workflows/stats.yml`, `tools/generate-stats.mjs` |
| The credential check | `tools/check-no-secrets.sh` |
| Repo overview, limits, and FAQ | `docs/repo-card.md` |

## 5. Check before commit

1. `git status --short` shows only the files you meant to change.
2. Open the README preview in VS Code to see the layout.
3. Every link still points at the right repo or page.
4. No credential in the diff. The hook already checks this.
5. Branch name follows `ardituran/<type>/<YYYY-MM-DD>-<summary>`.
6. The pull request is merged to `main`, otherwise the profile page does not change.
