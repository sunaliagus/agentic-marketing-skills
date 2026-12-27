// Registers this website's operations with the agent runtime (manifest actions.module).
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_directory_state",
      description: "Read the directory overview: total skills, the five categories with counts, author, install commands, source repo, license, and the filter currently shown on the page. Call before answering general questions about this directory.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    });
    actions.register({
      name: "search_skills",
      description: "Search the 40 marketing skills by keyword and optionally one category. Returns matching skills with name, category, description, inputs needed, single-skill install command and source URL. Call this to find or recommend skills for a goal; recommend only skills it returns.",
      effect: "read",
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: {
          query: { type: "string", maxLength: 120, description: "Keywords from the visitor's goal, e.g. 'etsy listing' or 'email funnel'. Empty for all." },
          category: { type: "string", enum: ["All", ...App.page.categories()], description: "Category to limit to, or All." },
        },
      },
      execute: (args) => {
        const results = App.page.search(args.query || "", args.category || "All");
        return { ok: true, count: results.length, skills: results };
      },
    });
    actions.register({
      name: "get_skill",
      description: "Read one skill's full directory record by exact name: category, description, when to use, inputs needed, install command and source URL. Call when the visitor asks about a specific skill.",
      effect: "read",
      inputSchema: {
        type: "object", additionalProperties: false, required: ["name"],
        properties: { name: { type: "string", enum: App.page.catalogIds(), description: "Exact skill name from search_skills or get_directory_state." } },
      },
      execute: (args) => App.page.getSkill(args.name),
    });
    actions.register({
      name: "set_directory_filter",
      description: "Set the search text and category filter visibly shown in the directory on this page, so the visitor sees the matching skill cards. Call only when the visitor asks to show or filter skills on the page. Reversible: they can change it back. Returns the updated state.",
      effect: "write",
      inputSchema: {
        type: "object", additionalProperties: false,
        properties: {
          query: { type: "string", maxLength: 120, description: "Search text to show in the directory search box." },
          category: { type: "string", enum: ["All", ...App.page.categories()], description: "Category filter to apply, or All." },
        },
      },
      execute: (args) => App.page.setFilter(args.query || "", args.category || "All"),
    });
  }
}
export const registerActions = SiteActions.registerActions;
