// Directory page logic. The manual UI and the agent actions share App.page.
import { SKILLS, CATEGORIES } from "./skills-data.js";

export class App {
  static page = {
    state: { query: "", category: "All", version: 0 },
    catalogIds() { return SKILLS.map(s => s.name); },
    categories() { return CATEGORIES.slice(); },
    search(query = "", category = "All") {
      const q = String(query || "").toLowerCase().trim();
      return SKILLS.filter(s =>
        (category === "All" || s.category === category) &&
        (!q || (s.name + " " + s.description + " " + s.category).toLowerCase().includes(q) ||
         q.split(/\s+/).some(w => w.length > 2 && (s.name + " " + s.description).toLowerCase().includes(w))));
    },
    getSkill(name) {
      const s = SKILLS.find(x => x.name === name);
      return s ? { ok: true, skill: { ...s } } : { ok: false, reason: `No skill named ${name} in this directory.` };
    },
    getState() {
      const results = this.search(this.state.query, this.state.category);
      return {
        site: "Agentic Marketing Skills",
        author: "Sunali Agus Eko Purnomo",
        authorUrl: "https://sunaliagus.github.io/",
        totalSkills: SKILLS.length,
        categories: CATEGORIES.map(c => ({ name: c, count: SKILLS.filter(s => s.category === c).length })),
        installAll: "npx skills add sunaliagus/marketing-agent-skills",
        installClone: "git clone https://github.com/sunaliagus/marketing-agent-skills && cd marketing-agent-skills && ./install.sh",
        sourceRepo: "https://github.com/sunaliagus/marketing-agent-skills",
        license: "MIT",
        currentFilter: { ...this.state },
        visibleCount: results.length,
        visibleSkills: results.map(s => s.name),
      };
    },
    setFilter(query = "", category = "All") {
      if (category !== "All" && !CATEGORIES.includes(category))
        return { ok: false, reason: `Unknown category: ${category}. Use one of: All, ${CATEGORIES.join(", ")}.` };
      this.state = { query: String(query || ""), category, version: this.state.version + 1 };
      App.render();
      return { ok: true, ...this.getState() };
    },
  };

  static render() {
    if (typeof document === "undefined") return;
    const grid = document.querySelector("#skill-grid");
    if (!grid) return;
    const { query, category } = App.page.state;
    const results = App.page.search(query, category);
    const count = document.querySelector("#result-count");
    if (count) count.textContent = `${results.length} of ${SKILLS.length} skills`;
    const search = document.querySelector("#search");
    if (search && search.value !== query) search.value = query;
    document.querySelectorAll("[data-category]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.category === category)));
    grid.replaceChildren(...results.map(s => {
      const card = document.createElement("article"); card.className = "card";
      const h = document.createElement("h3"); h.textContent = s.name;
      const cat = document.createElement("p"); cat.className = "cat"; cat.textContent = s.category;
      const d = document.createElement("p"); d.textContent = s.description;
      const inp = document.createElement("p"); inp.className = "inputs"; inp.textContent = "Inputs: " + s.inputs;
      const code = document.createElement("code"); code.textContent = s.installOne;
      const a = document.createElement("a"); a.href = s.sourceUrl; a.textContent = "View SKILL.md ↗";
      card.append(h, cat, d, inp, code, a);
      return card;
    }));
    if (!results.length) {
      const p = document.createElement("p"); p.textContent = "No skills match. Try a shorter search or another category.";
      grid.append(p);
    }
  }

  static init() {
    if (typeof document === "undefined") return;
    const bar = document.querySelector("#category-bar");
    if (bar) {
      for (const c of ["All", ...CATEGORIES]) {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = c; b.dataset.category = c;
        b.setAttribute("aria-pressed", String(c === "All"));
        b.addEventListener("click", () => App.page.setFilter(App.page.state.query, c));
        bar.append(b);
      }
    }
    document.querySelector("#search")?.addEventListener("input", e =>
      App.page.setFilter(e.target.value, App.page.state.category));
    App.render();
  }
}
if (typeof document !== "undefined") App.init();
