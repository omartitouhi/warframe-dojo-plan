# Plan: a dojo decoration planner for every player

## Goal

Turn the clan's decoration plan into a tool any Warframe player can use:

1. Bring their own dojo blueprint.
2. Decorate it room by room, in a top-down editor with a 3D preview.
3. See capacity and cost as they go.
4. Save it, and share it with a link.

Our clan's dojo stays on the site as the featured example plan.

**What sets it apart:** DojoCAD and the Dojo Planner already handle blueprints. Nobody handles decoration well. Blueprint tools are a solved problem, so we lean on them (import their links) and put our effort into decoration.

## What we already have

| Piece | Where | Reuse |
| --- | --- | --- |
| Blueprint editor and validator, with saved layouts, share links (LZString) and DojoCAD links | `atlas/index.html` | As is. It already works for any player's blueprint. |
| Blueprint to room geometry: rotating rooms, doors, neighbours, entrances | `src/build.js` (runs in Node) | Move into the browser. |
| True room outlines | `src/shapes.json` | As is. |
| Placement engine (recipes to exact pieces), inside-the-walls check | `src/layout.js` | Becomes "auto-decorate" and the validator. |
| Floor themes and room recipes | `src/content.js` | Becomes templates, plus our clan's plan. |
| 3D viewer with instanced stand-in shapes for every decoration | `src/viewer.js` | Becomes the preview and the editor's 3D view. |
| Capacity and credit rules | `cost()` and `catOf()` in `layout.js` | Replaced by a real catalog file. |

## What's missing

- **Decoration data comes from code, not a file.** The plan is built once from `content.js` for one blueprint (the `moon` layout). There is nothing a player can save or load.
- **No decoration editor.** The site displays plans but can't change them.
- **No decoration catalog.** Costs are worked out from name patterns, which breaks on new items and can't power a search panel.
- **Blueprint processing runs only in Node**, at build time.

## Key decisions

These are my recommendations. Change any of them before we start.

1. **No backend in the first version.** Everything runs in the browser and stays free on GitHub Pages. Plans are saved in the browser, exported as files and shared as links. Accounts come later, and only if people actually use the tool.
2. **Plain JavaScript, no framework.** The code is already plain JS. Split it into ES modules the browser loads directly, and keep `build.js` only for packing the release. A rewrite in React or similar would cost weeks and gain little.
3. **The top-down 2D view is the main editor; 3D is the preview.** Placing pieces precisely is much easier from above. 3D shows how it looks, and you can select pieces in it.
4. **One plan file holds everything:** the blueprint, plus pieces per room.

### Plan file (draft)

```json
{
  "format": 1,
  "name": "Moonlit Sanctum",
  "author": "",
  "blueprint": "h1,0,0,0,0_cs,0,-40,0,2_...",
  "floors": { "0": { "name": "Arrival Concourse", "palette": ["#e8e2d0", "#2a2f36", "#c9a24a", "#2aa79b", "#fff1d6"] } },
  "rooms": {
    "12": {
      "theme": "tenno-ceremony",
      "pieces": [
        { "d": "tenno-light-standard", "x": -6.5, "z": 4, "y": 0, "rot": 90, "s": 1, "ph": 1 }
      ]
    }
  }
}
```

- `blueprint` uses the atlas's existing layout string, so import and export match what the atlas already does.
- Rooms are keyed by their index in the blueprint. Pieces use the room frame the site already uses: `x` across from the entrance, `z` depth into the room, `y` height, rotation in 15° steps.
- `d` is a catalog id, not a display name, so renaming an item in the catalog doesn't break saved plans.

## Phases

### Phase 0: Groundwork (no visible change)

- Move the blueprint processing in `build.js` (rotation, doors, neighbours, entrance) into a browser module, `src/blueprint.js`. Node imports the same file.
- Build `src/catalog.json` from the wiki's decoration list: id, name, category, capacity, credit and resource cost, and how to get it (bought, earned, vault). Write a script that refreshes it.
- Define the plan format above, and write `src/plan.js` to load, check and save it.
- Expand our clan's recipes into a plan file, `plans/clan.json`, and make the site draw from that file.

**Done when** the current site looks exactly the same but draws from `plans/clan.json`.

### Phase 1: Any blueprint

- A "Decorate this dojo" button in the atlas opens the current layout in the decoration view.
- Also accept an atlas share link, a DojoCAD link or a pasted layout string.
- Rooms with no pieces show as empty, with their real outline, doors and fixed structures.
- **Auto-decorate:** choose a theme for a floor or a room, and the existing recipe engine fills it. A player gets a full first draft in one click, then edits it.

**Done when** someone can paste their DojoCAD link and walk through their own dojo in 3D with an auto-decorated draft.

### Phase 2: Room editor (the core of the project)

- A catalog panel with search, category filters and a capacity cost on each item.
- Place, move, rotate (15° steps, matching the game), scale, set height, duplicate, delete, select several.
- Snap to a grid and to walls, with an option to turn snapping off.
- Warn when a piece sits outside the walls, using `inShape()`.
- A capacity meter per room and for the whole dojo, plus credit and resource totals.
- Undo and redo. Keyboard shortcuts (R rotate, Del delete, Ctrl+D duplicate, Ctrl+Z undo). Visible focus.
- The 3D preview updates live, and clicking a piece in 3D selects it.
- Phase 1 and Phase 2 tags (identity vs fill-out) carry over from the current plan.

**Done when** a new player can decorate an empty room from scratch in a few minutes without help. **Test this with real players before moving on.** If the editor doesn't feel good, the later phases don't matter.

### Phase 3: Save and share

- Autosave to the browser, with a list of the player's plans (open, rename, duplicate, delete).
- Export and import a `.json` file.
- **Share link:** compress the plan into the link with LZString, like the atlas does. A full dojo with thousands of pieces can be too long for a link, so in that case offer a share link for one room, or the file.
- Shared links open read-only, with a "Copy to my plans" button.

**Done when** a player can send a link on Discord and a clanmate sees the same dojo.

### Phase 4: Public launch

- A landing page that explains the tool in one screen, with the clan dojo as a live demo.
- A short first-run guide (the atlas already has a tour that can be reused).
- Viewing works on phones. Editing can stay desktop-only at first.
- A credits page: DojoCAD (MIT), the Warframe Wiki (CC BY-SA), the Dojo Planner (see risks).
- A fan-site notice: not affiliated with Digital Extremes, and placement is approximate.
- A neutral name and repository: no longer "our clan's plan."

### Phase 5 (later, only if people use it): Accounts and gallery

- A backend (Supabase is the simplest fit), with Discord login, since that's where the player base is.
- Plans stored online, a public gallery, likes, and "copy this plan."
- Clan editing: several people work on one dojo.
- Needs moderation for names and plan titles, which is a real ongoing cost.

## Risks and open questions

| Risk | What to do |
| --- | --- |
| The room drawings traced from the Dojo Planner (stom66) have no clear license | Ask the author for permission before launch. If they say no, switch those rooms to the DojoCAD art the site already falls back to. |
| Digital Extremes' fan content rules | Stay non-commercial, use no DE logos, extract no game models, and show the notice. Ads or donations need checking first. |
| The catalog goes stale with each game update | The refresh script from Phase 0. Make it easy for players to report a missing item. |
| Share links too long for big plans | Room links and file export (Phase 3). A real fix needs the Phase 5 backend. |
| Performance with ~10,000 pieces | The viewer already uses instanced meshes. Editing must update one instance, not rebuild the floor. |
| Players expect the real in-game models | Say clearly that the shapes are stand-ins. Improve the most common ones over time. |

## Decisions for you

1. The site's new name.
2. Is Discord login the plan for Phase 5, or should we skip accounts for good?
3. Should the repository move off your personal GitHub, to a neutral organization?
4. Who are the first testers for the Phase 2 editor? (Clanmates are ideal.)

## Suggested first step

Phase 0, starting with the catalog and the plan format. They decide the shape of everything after, and the existing site proves they work before any new screen gets built.
