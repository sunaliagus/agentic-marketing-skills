import test from "node:test"; import assert from "node:assert/strict";
import { App } from "../app.js";
import { registerActions } from "../site-actions.js";
import { registerActions as bridgeRegister } from "../bridge/bridge-actions.js";
const collect = fn => { const m = {}; fn({ register: d => m[d.name] = d }); return m; };
test("directory has 40 skills in 5 categories of 8", () => {
  const s = App.page.getState(); assert.equal(s.totalSkills, 40);
  assert.deepEqual(s.categories.map(c => c.count), [8,8,8,8,8]);
  assert.equal(s.author, "Sunali Agus Eko Purnomo");
});
test("search finds etsy skill, get_skill grounded", () => {
  const r = App.page.search("etsy"); assert.ok(r.some(x => x.name === "etsy-listing-seo"));
  const g = App.page.getSkill("rubric-design"); assert.equal(g.ok, true);
  assert.match(g.skill.installOne, /--skill rubric-design$/);
  assert.equal(App.page.getSkill("nope").ok, false);
});
test("setFilter validates category", () => {
  assert.equal(App.page.setFilter("", "Bogus").ok, false);
  const ok = App.page.setFilter("", "SEO & Search"); assert.equal(ok.visibleCount, 8);
  App.page.setFilter("", "All");
});
test("actions register with right effects; bridge shares reads only", () => {
  const a = collect(registerActions);
  assert.deepEqual(Object.keys(a).sort(), ["get_directory_state","get_skill","search_skills","set_directory_filter"]);
  assert.equal(a.set_directory_filter.effect, "write");
  const b = collect(bridgeRegister);
  assert.deepEqual(Object.keys(b).sort(), ["get_directory_state","get_skill","search_skills"]);
  for (const d of Object.values(b)) { assert.equal(d.effect, "read"); assert.equal(d.availability, "bridge"); }
});
