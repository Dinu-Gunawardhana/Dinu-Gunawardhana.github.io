# Dinushi Gunawardhana · Portfolio website

A fast, modern portfolio for **IT Support, Cloud Computing and Information Security**.
Plain HTML, CSS and JavaScript: no frameworks, no build step, so it deploys as-is to **GitHub Pages** and **Netlify** (both free).

---

## What's inside

```
portfolio-site/
├── index.html                  ← the main page (edit your text here)
├── projects/wazuh-siem.html    ← case study template (copy for each project)
├── assets/
│   ├── css/style.css           ← all styling; colours are at the top
│   ├── js/main.js              ← all interactive features
│   └── img/                    ← favicon, avatar placeholder, social preview image
├── 404.html                    ← custom "page not found"
├── netlify.toml                ← Netlify config + security headers
├── .github/workflows/pages.yml ← auto-deploy to GitHub Pages
├── robots.txt, sitemap.xml     ← SEO
└── site.webmanifest            ← installable app info
```

## Trending features included

| Feature | Where |
| --- | --- |
| Dark / light theme that follows your system setting, with a **circular reveal animation** (View Transitions API) | Sun/moon button, top right |
| **Command palette** (press `Ctrl + K` or `⌘ + K`) to jump anywhere | "Search" button in the nav |
| **Animated terminal** hero that types out who you are | Hero, right side |
| **Bento grid** About section | About |
| **Scroll-driven animations** (pure CSS `animation-timeline`, with a JS fallback for older browsers) | Cards fade in as you scroll; progress bar at the top |
| **Spotlight glow** that follows the mouse on cards | All cards |
| Infinite **tech stack marquee** | Skills |
| **Project filter** chips with animated transitions | Projects |
| **Live GitHub repos** pulled from the GitHub API | "Latest from my GitHub" |
| Count-up stats | Under the hero |
| Contact form via **Netlify Forms** (falls back to your email app on GitHub Pages) + copy-email button | Contact |
| SEO: meta tags, Open Graph preview image, JSON-LD structured data, sitemap | `<head>` of `index.html` |
| **Security headers** (CSP, HSTS, X-Frame-Options and more) | `netlify.toml` |
| Accessibility: skip link, keyboard focus, `prefers-reduced-motion` support | Throughout |

---

## Step 1: Personalise it (about 1 hour)

1. **Your photo:** put a square photo at `assets/img/avatar.jpg` (at least 400×400 px). In `index.html`, change `assets/img/avatar.svg` to `assets/img/avatar.jpg`.
2. **Your CV:** export a *public* CV PDF **without your phone number and referees**, name it `Dinushi_Gunawardhana_CV.pdf` and put it in `assets/`. (The "Download CV" button points there.)
3. **Internship dates:** in `index.html`, search for `TODO` and set your real end month.
4. **Projects:** when you finish a case study, change its card link from `href="#" aria-disabled="true"` to the page, e.g. `href="projects/secure-remote-access.html"`.
5. **Certifications:** when you pass one, change `<span class="cert-state progress">In progress</span>` to `<span class="cert-state done">Certified · Mar 2027</span>` and add your Credly link.
6. **Colours (optional):** change `--accent` and `--accent-2` at the top of `assets/css/style.css`.

## Step 2: Preview on your computer

You need [VS Code](https://code.visualstudio.com/) and [Git](https://git-scm.com/downloads).

1. Open the `portfolio-site` folder in VS Code.
2. Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.
3. Edit and save; the browser refreshes automatically.

(Or, if you have Python: run `python -m http.server 8000` in the folder and open http://localhost:8000.)

## Step 3: Put it on GitHub

1. Sign in to GitHub as **Dinu-Gunawardhana**.
2. Click **New repository**. Name it exactly **`Dinu-Gunawardhana.github.io`**, set it to **Public**, and don't add a README.
3. In a terminal inside the `portfolio-site` folder:

   ```bash
   git init
   git add .
   git commit -m "Launch portfolio website"
   git branch -M main
   git remote add origin https://github.com/Dinu-Gunawardhana/Dinu-Gunawardhana.github.io.git
   git push -u origin main
   ```

## Step 4: Host on GitHub Pages (free)

1. In the repository, go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Go to the **Actions** tab. The "Deploy to GitHub Pages" workflow runs on every push (re-run it once if it ran before step 2).
4. After about a minute your site is live at **https://dinu-gunawardhana.github.io/**

## Step 5: Host on Netlify too (free, serverless)

Netlify gives you the working contact form, security headers and preview links for every change.

1. Go to [netlify.com](https://www.netlify.com/) → **Sign up with GitHub**.
2. **Add new site → Import an existing project → GitHub** → pick `Dinu-Gunawardhana.github.io`.
3. Build settings: leave **Build command empty** and set **Publish directory** to `.` (the `netlify.toml` already says this).
4. Click **Deploy**. You get a URL like `random-name.netlify.app`.
5. **Site configuration → Change site name** → e.g. `dinushi-gunawardhana` → your site is `https://dinushi-gunawardhana.netlify.app`.
6. **Turn on the contact form:** go to **Forms** in the Netlify site menu → **Enable form detection**, then redeploy (Deploys → Trigger deploy). Submissions appear under Forms and can be emailed to you (Forms → Form notifications).

Every `git push` now updates **both** GitHub Pages and Netlify automatically.

> Quick alternative: drag the `portfolio-site` folder onto https://app.netlify.com/drop for an instant deploy (no Git needed, but no auto-updates).

## Step 6: Optional custom domain

Buy a domain like `dinushi.dev` (about USD 10 to 15/year, or free for a year with the [GitHub Student Developer Pack](https://education.github.com/pack)). Point it at **one** host (Netlify is easiest: Domain management → Add a domain), then update the URLs in `index.html` (`canonical`, `og:url`, `og:image`), `robots.txt` and `sitemap.xml`.

## Step 7: Check quality and security

- **Lighthouse:** Chrome → right-click → Inspect → **Lighthouse** → Analyze. Aim for 90+ in all four scores.
- **Security headers:** test your Netlify URL at https://securityheaders.com. With `netlify.toml` you should get an **A**. Screenshot it for a "How this site is secured" blog post.
- **Social preview:** paste your URL into a LinkedIn post draft to see the preview card.
- **Mobile:** open the site on your phone and try the menu, theme toggle and form.

## Step 8: Promote it

- Add the URL to your **GitHub profile** (Edit profile → Website) and a **profile README**.
- Add it to **LinkedIn**: Contact info → Website, and the **Featured** section.
- Add it to the header of your CV.
- Write a LinkedIn post announcing it, with a screenshot.

---

## Adding a new project case study

1. Copy `projects/wazuh-siem.html` → `projects/your-project.html`.
2. Keep the 8 headings: Problem, Architecture, What I built, Security considerations, Testing and evidence, Results, What I'd do next, Links.
3. Replace the grey placeholder boxes with images: `<img src="../assets/img/your-diagram.svg" alt="Describe the diagram" />`.
4. **Use screenshots from your home lab, never your employer's systems.** Blur IP addresses, hostnames, usernames and domains.
5. Link the card in `index.html`, add the page to `sitemap.xml`, and add a command to the `commands` list in `assets/js/main.js`.

## Notes

- The Netlify contact form only works on Netlify. On GitHub Pages it opens the visitor's email app instead.
- If you add scripts or fonts from other websites, add their domain to the `Content-Security-Policy` line in `netlify.toml`, or the browser will block them.
