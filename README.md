# Warframe dojo decoration plan

A room-by-room decoration plan for our clan dojo, with a 3D model you can rotate and a 3D picture of every decorated room.

**Open it:** https://omartitouhi.github.io/warframe-dojo-plan/

The site has two pages, switched with the tabs at the top:

- **Decoration plan** (`index.html`): the decoration design for every room.
- **Blueprint atlas** (`atlas/`): the dojo blueprint planner and validator, opening on our moon layout. Room artwork in the atlas is from [DojoCAD](https://github.com/buff0000n/dojocad) (MIT License).

## What's inside

- 12 floors (B1, G and 1 to 10), 112 rooms, laid out exactly as our blueprint.
- Each floor has one theme. Every room, corridors, lifts and reactors included, has its own design: colours, lighting, and a numbered build list of real in-game decorations.
- True room shapes: every room is drawn with its real floor outline, traced from the [Warframe Dojo Planner](https://dojoplanner.stom66.co.uk/) room drawings and checked against the in-game map art. Pits, pillars and fixed structures are marked, and no piece sits outside the walls.
- Exact placement for every piece (about 10,000 in total): across and deep from the room's entrance, height, rotation in 15° steps and scale, shown as a top-down diagram and a full position table.
- Each room is split into Phase 1 (the pieces that give it its identity) and Phase 2 (fill-out), with capacity and credit estimates.
- The 3D pieces are stand-ins built from simple shapes, not the in-game models, but each is detailed enough to recognise (legs, cushions, frames, emblems), with wood, metal, stone, fabric, leaf and gold textures and outlined edges so every piece reads clearly.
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
| `shapes.json` | The true floor outline of each room type (made by `shapes.js`). |
| `shapes.js` | Traces the room outlines. See "Room shapes" below. |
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

## Room shapes

`src/shapes.json` holds the real outline of every room type. It was made like this:

1. Download the room drawings from the Warframe Dojo Planner (`https://dojoplanner.stom66.co.uk/img/tiles/<name>.svg`; the names are listed in `src/shapes.js`) into a folder.
2. Run `node src/shapes.js path/to/that/folder`. It needs Chrome or Edge installed, which it runs headless to draw the shapes.

Each planner drawing is turned and scaled until it best matches the in-game map art that DojoCAD bundles in the atlas, and is used when the two agree (80% overlap or more). Rooms the planner doesn't have (newer chambers such as Duviri Cave, Kuva Asteroid and Ostron Cove), and the barracks, whose planner drawing is out of date, use the map art instead. Both maps draw the Dry Dock and the Obstacle Course only as walkway outlines, so those two are treated as one open floor.
