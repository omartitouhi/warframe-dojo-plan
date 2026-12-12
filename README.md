# Warframe dojo decoration plan

A room-by-room decoration plan for our clan dojo, with a 3D model you can rotate and a 3D picture of every decorated room.

**Open it:** https://omartitouhi.github.io/warframe-dojo-plan/

## What's inside

- 11 floors (B1 to 10), 112 rooms, laid out exactly as our blueprint.
- Each floor has one theme. Each decorated room has its colours, lighting, and a list of real in-game decorations with where to place them.
- The 3D shapes are simple stand-ins that show placement and colour, not the in-game models.
- Decoration names and capacity costs come from the official wiki: https://wiki.warframe.com/w/Dojo_Decorations

## Editing

The page is built from the files in `src/`:

| File | What it holds |
| --- | --- |
| `content.js` | Floor themes and every room's design. Edit this to change the plan. |
| `viewer.js` | The 3D viewer and room pictures. |
| `body.html`, `shell.html` | Page layout and styles. |
| `geo.json` | Room footprints taken from the blueprint. |

After editing, rebuild `index.html` with Node.js. The build reads the rooms from the blueprint file `Dojo_Atlas_10.html`, which is not in this repo:

```
node src/build.js path/to/Dojo_Atlas_10.html
```
