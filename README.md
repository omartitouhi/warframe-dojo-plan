# Warframe dojo decoration plan

A room-by-room decoration plan for our clan dojo, with a 3D model you can rotate and a 3D picture of every decorated room.

**Open it:** https://omartitouhi.github.io/warframe-dojo-plan/

The site has two pages, switched with the tabs at the top:

- **Decoration plan** (`index.html`): the decoration design for every room.
- **Blueprint atlas** (`atlas/`): the dojo blueprint planner and validator, opening on our moon layout. Room artwork in the atlas is from [DojoCAD](https://github.com/buff0000n/dojocad) (MIT License).

## What's inside

- 11 floors (B1 to 10), 112 rooms, laid out exactly as our blueprint.
- Each floor has one theme. Every room, corridors, lifts and reactors included, has its own design: colours, lighting, and a numbered build list of real in-game decorations.
- Exact placement for every piece (about 11,000 in total): across and deep from the room's entrance, height, rotation in 15° steps and scale, shown as a top-down diagram and a full position table.
- Each room is split into Phase 1 (the pieces that give it its identity) and Phase 2 (fill-out), with capacity and credit estimates.
- The 3D shapes are simple stand-ins that show placement and colour, not the in-game models.
- Decoration names and capacity costs come from the official wiki: https://wiki.warframe.com/w/Dojo_Decorations

## Editing

The page is built from the files in `src/`:

| File | What it holds |
| --- | --- |
| `content.js` | Floor themes, corridor styles and every room's layout recipes. Edit this to change the plan. |
| `layout.js` | Turns the recipes into exact positions, and designs the corridors, lifts and reactors. |
| `viewer.js` | The 3D viewer and room pictures. |
| `body.html`, `shell.html` | Page layout and styles. |
| `geo.json` | Room footprints taken from the blueprint. |
| `atlas.js` | Copies the blueprint atlas into `atlas/index.html` and adds the page tabs. |

After editing, rebuild `index.html` with Node.js. The build reads the rooms from `atlas/index.html`:

```
node src/build.js
```

If the blueprint changes, copy the new atlas in first, then rebuild:

```
node src/atlas.js path/to/Dojo_Atlas_10.html
node src/build.js
```
