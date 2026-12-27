# Agentic Marketing Skills

An open agentic website: a directory of 40 production-ready marketing Agent Skills
(SEO, ads & funnels, content & social, commerce KDP/Etsy/shops, AI evaluation &
operations) that people can browse and AI agents can search, recommend and act on.

Built for the [Cognizant Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/)
by **Sunali Agus Eko Purnomo** — https://sunaliagus.github.io
Skills source: https://github.com/sunaliagus/marketing-agent-skills · MIT License.

Install all 40 skills into your agent:

```bash
npx skills add sunaliagus/marketing-agent-skills
```

## How it works

- **Front agent** (`marketing_skills_assistant`) routes a visitor's goal to one of five
  specialist agents: `seo_specialist`, `ads_specialist`, `content_specialist`,
  `commerce_specialist`, `evaluation_specialist`.
- Specialists answer only from site actions over the real directory data
  (`skills-data.js`, generated from each skill's SKILL.md frontmatter): no invented
  skills, metrics or install commands.
- Site actions: `get_directory_state`, `search_skills`, `get_skill` (reads) and
  `set_directory_filter` (reversible write that filters the visible directory).
- Other agent websites can call this network at `<site>/agentic_marketing_skills`;
  the bridge shares the three public reads with every site (all data is already
  public). The page filter write stays local to this page.
- BYOK chat: Mozilla Otari router by default (`https://api.otari.ai/api/v1`);
  visitors bring their own key in AI model settings. Visitor messages and the
  page data the assistant reads go to the LLM provider the visitor chooses.

## Run locally

```bash
node <agentic-web-repo>/skills/agentify-website/scripts/serve_site.mjs . --port 8080
# open http://localhost:8080/
```

Rebuild the network after editing `agentic_marketing_skills.hocon` or the manifest:

```bash
node <agentic-web-repo>/skills/agentify-website/scripts/build_network.mjs agentic_marketing_skills.hocon --manifest agent-manifest.json
node --test "tests/*.test.mjs"
```

Never hand-edit generated files: `agentic_marketing_skills.network.json`,
`agent-mcp.json`, `.well-known/*`, `bridge/action-bridge.html`,
`bridge/agent-manifest.json`.

## Publish (GitHub Pages)

1. Create a public repo named `agentic-marketing-skills` under your account.
2. Push this folder's contents to its `main` branch.
3. Repo Settings → Pages → Source: Deploy from a branch → `main` / root.
4. Site URL: `https://sunaliagus.github.io/agentic-marketing-skills/`
   Network URL: `https://sunaliagus.github.io/agentic-marketing-skills/agentic_marketing_skills`

Note: GitHub Pages does not send the CORS headers in `_headers` (that file is for
Netlify-style hosts). The manifest/network CORS check may warn on Pages; if the
conformance check fails on CORS there, host on Netlify/Cloudflare Pages instead,
which honor `_headers`. No `X-Frame-Options` may be set on `bridge/`.

## Files

`index.html` page + assistant mount · `styles.css` · `app.js` directory UI and
`App.page` operations · `skills-data.js` generated 40-skill data · `site.js`
assistant mount · `site-actions.js` agent actions · `bridge/bridge-actions.js`
shared public reads · `agentic_marketing_skills.hocon` network source ·
`agent-manifest.json`, `links.json` · `runtime/` browser runtime (copied
unchanged from the agentify-website skill) · `tests/` Node tests ·
`DEVPOST_DRAFT.md` submission draft.
