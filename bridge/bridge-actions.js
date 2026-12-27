// Reads shared with other agent sites through the action bridge.
// Everything returned here is already shown on the public page (the 40 public
// MIT skills), so reads are shared with every site.
import { SKILLS, CATEGORIES } from "../skills-data.js";

class BridgeActions {
  static EVERY_SITE = ["*"];
  static search(query = "", category = "All") {
    const q = String(query || "").toLowerCase().trim();
    return SKILLS.filter(s =>
      (category === "All" || s.category === category) &&
      (!q || (s.name + " " + s.description + " " + s.category).toLowerCase().includes(q) ||
       q.split(/\s+/).some(w => w.length > 2 && (s.name + " " + s.description).toLowerCase().includes(w))));
  }
  static registerActions(actions) {
    actions.register({
      name: "get_directory_state",
      description: "Read the directory overview: total skills, the five categories with counts, author, install commands, source repo and license. Call before answering general questions about this directory.",
      effect: "read", availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        site: "Agentic Marketing Skills", author: "Sunali Agus Eko Purnomo",
        authorUrl: "https://sunaliagus.github.io/", totalSkills: SKILLS.length,
        categories: CATEGORIES.map(c => ({ name: c, count: SKILLS.filter(s => s.category === c).length })),
        installAll: "npx skills add sunaliagus/marketing-agent-skills",
        sourceRepo: "https://github.com/sunaliagus/marketing-agent-skills", license: "MIT",
      }),
    });
    actions.register({
      name: "search_skills",
      description: "Search the 40 marketing skills by keyword and optionally one category. Returns matching skills with name, category, description, inputs needed, single-skill install command and source URL. Recommend only skills it returns.",
      effect: "read", availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: {
          query: { type: "string", maxLength: 120, description: "Keywords from the goal, e.g. 'etsy listing'." },
          category: { type: "string", enum: ["All", ...CATEGORIES], description: "Category to limit to, or All." },
        },
      },
      execute: (args) => {
        const results = BridgeActions.search(args.query || "", args.category || "All");
        return { ok: true, count: results.length, skills: results };
      },
    });
    actions.register({
      name: "get_skill",
      description: "Read one skill's full directory record by exact name: category, description, when to use, inputs needed, install command and source URL.",
      effect: "read", availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object", additionalProperties: false, required: ["name"],
        properties: { name: { type: "string", enum: SKILLS.map(s => s.name), description: "Exact skill name from search_skills." } },
      },
      execute: (args) => {
        const s = SKILLS.find(x => x.name === args.name);
        return s ? { ok: true, skill: { ...s } } : { ok: false, reason: `No skill named ${args.name} in this directory.` };
      },
    });
  }
}
export const registerActions = BridgeActions.registerActions;
