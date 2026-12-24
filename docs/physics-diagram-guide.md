# Vesper Physics Diagrams — Authoring Guide

**Rule zero: nobody writes SVG.** Not you, not Gemini, not Claude.

AI models are bad at SVG because SVG is *pixel geometry*: the model has to do trigonometry in its head for every arrow tip, angle arc and label. That is where the wrong arrows, wrong angles, overlapping labels and "E₊q shorter than E₋q" mistakes come from.

Instead, each diagram is a small **JSON scene spec** written in *physics language*. The engine (`src/features/physics/diagram/engine.js`) computes all of the geometry:

| You write | The engine computes |
|---|---|
| `"dir": {"field": ["qp"]}` | exact direction of E at that point from Coulomb's law |
| `"dir": {"sum": ["Ep", "En"]}` | exact resultant vector (magnitude + direction) |
| `"scale_group": "E"` | arrow lengths **proportional to the real magnitudes** |
| `{"type": "field_lines"}` | field lines traced numerically (RK4), arrows along E, never crossing |
| `{"type": "angle", "vertex": "O", "from": …, "to": …}` | the arc, on the correct side, with θ placed in it |
| any `label` | collision-free placement (no label overlaps another label, charge or arrow) |
| `"dir": {"force_in_field": 0, "on": "qn"}` | force direction flipped automatically for negative charges |

Colours come from the Vesper theme variables, so Night/Paper switching just works.

---

## Workflow

1. Create `src/content/physics/<chapter>/diagrams/<ID>.json` (or `src/content/chemistry/…`: chemistry figures use the same tool). The file name must be the ID, e.g. `electric-charges/diagrams/PHY12-CH01-FIG12.json`.
2. Run `node scripts/physics-diagrams.mjs lint`. This checks for:
   - broken references and bad expressions
   - a zero field where an arrow is requested
   - labels that overlap or fall outside the canvas
   - p not pointing from −q to +q
3. Open `http://localhost:5179/dev/physics-diagrams` (dev only). Step through the build-up and flip Night/Paper.
4. Run `node scripts/physics-diagrams.mjs coverage` to see which `visual_ref` IDs in the chapter JSON still have no diagram.
5. Optionally run `node scripts/physics-diagrams.mjs fmt` to tidy the formatting.
6. Optionally run `node scripts/physics-diagrams.mjs export` (or `export paper`) to write static SVGs to `diagram-export/` for print or PDF.

**Nothing else is needed.** Once the spec file exists, every `visual_ref`, `visual_refs`, `step_visual_ref` and `diagram_refs` entry with that ID renders it automatically. A spec takes priority over an older hand-drawn `.svg` with the same ID.

### Step-by-step figures in derivations

Give elements a `"step": n`, and add a `"steps"` array of captions. Then put the plain ID on each working line that should show the figure:

```json
{ "step_no": 2, "step_visual_ref": "PHY12-CH01-FIG05", ... }
```

The app starts from the bare set-up and draws one more stage at each mention, so a figure with 3 build-up steps should be mentioned on 3 lines. Elsewhere, `FIG05@2` shows everything up to step 2, and `FIG05@0` shows only the set-up (use it in practice questions, so the figure does not give away the answer). So one spec gives you a whole sequence of board-exam figures that grow with the derivation, and they always stay consistent with each other.

---

## Spec skeleton

```json
{
  "id": "PHY12-CH01-FIG05",
  "title": "Dipole Equatorial Field Vector Resolution",
  "alt": "One or two sentences describing the figure for screen readers.",
  "size": [640, 420],
  "params": {"a": 1.6, "r": 2.7},
  "world": {"x": [-4.4, 4.4], "y": [-1.3, 4.7]},
  "scale_groups": {"E": {"max_length": 1.75}},
  "elements": [ ... ],
  "steps": [ {"caption": "..."}, {"caption": "..."} ]
}
```

- **World units, y points UP**, origin wherever you like. Pick `world` so everything fits with a little margin. Aspect ratio is preserved, so angles on screen are exact.
- **Angles are in degrees**, counter-clockwise from +x: 0 is right, 90 is up, 180 is left, −90 is down.
- **Any number can be an expression** using `params`, e.g. `"-a"`, `"2*a"`, `"a*sin(th)"`. `sin`, `cos` and `tan` take degrees. Also available: `sqrt`, `exp`, `abs`, `atan2(y, x)` (returns degrees), `min`, `max` and `pi`.
- Elements are processed **in order**: only reference ids defined *above*.

## Points (anywhere a point is expected)

| Form | Meaning |
|---|---|
| `[x, y]` | world coordinates (numbers or expressions) |
| `"P"` | the position of element `P` (charge or point) |
| `"Ep.tip"` / `"Ep.tail"` | the ends of a vector |
| `{"polar": [r, deg], "from": "O"}` | r units from O at angle deg (`from` is optional and defaults to the origin) |
| `{"mid": ["A", "B"]}` | midpoint |
| `{"lerp": ["A", "B", 0.3]}` | 30 % of the way from A to B |
| `{"offset": ["P", dx, dy]}` | P shifted by (dx, dy) |
| `{"foot": ["P", "A", "B"]}` | foot of the perpendicular from P onto line AB |

## Directions (`dir` of a vector)

| Form | Meaning |
|---|---|
| `30` | fixed angle in degrees |
| `{"toward": "X"}` / `{"away": "X"}` | toward or away from a point |
| `{"along": ["A", "B"]}` | parallel to A→B |
| `{"field": ["q1", "q2"]}` or `{"field": "all"}` | **net E at the tail**, computed from those charges |
| `{"sum": ["v1", "v2"]}` | **vector sum** of earlier vectors (magnitude too) |
| `{"coulomb_on": "q2", "by": ["q1"]}` | Coulomb force on q2 due to q1 |
| `{"force_in_field": 0, "on": "qn"}` | force qE on a charge in a uniform field at angle 0 (auto-flips for −q) |
| `{"perp_to": <dir>}` | perpendicular to another direction |
| `{"vector": "Ep"}` | same direction as vector Ep |

Vector length can be set three ways:
- `"length": 1.5` gives a fixed length in world units
- `"to": <point>` gives an exact tip
- `"scale_group": "E"` gives a length proportional to |E|, with the largest vector in the group equal to `scale_groups.E.max_length`. **Use this for every set of fields or forces that will be compared.**

## Element reference

| type | key fields | notes |
|---|---|---|
| `charge` | `id, at, q, label, label_dir, radius, hidden` | `q` is signed and relative, e.g. `1`, `-1`, `2`. The colour and ± glyph are automatic. `label: false` hides the label. `hidden: true` adds to the field but is not drawn (image charges for conductors). |
| `point` | `id, at, label, label_dir, dot` | `dot: false` gives an invisible helper point |
| `vector` | `id, from, dir \| to, length \| scale_group, style, label` | styles: `field`, `force`, `dipole`, `normal`, `velocity`, `ink`. A vector starting on a charge starts at its edge. |
| `components` | `vector, axis, labels` | dashed x/y projections of a vector. `axis` is in degrees (default 0). `labels: ["E cosθ", "E sinθ"]` |
| `segment` | `from, to, style, label, extend` | styles: `ink`, `guide` (dashed), `faint`, `dim`. It is trimmed at charge edges. |
| `dimension` | `from, to, offset, label` | measurement arrow with extension lines. `offset` is in world units; + puts it left of from→to and − puts it right. |
| `angle` | `vertex, from, to, radius, label` | `from`/`to` can be points, `{"deg": 0}` or `{"vector": "id"}`. The smaller angle is drawn. |
| `right_angle` | `vertex, from, to, size` | the ⌐ mark |
| `arc_arrow` | `center, r, from_deg, to_deg, label` | rotation or torque sense. Decreasing degrees means clockwise. |
| `field_lines` | `sources, bounds, lines_per_unit, phase, seed_from, exclude, fill_negative` | traced from the listed charges only. `bounds` is `[x0, y0, x1, y1]`. Use one per panel. `seed_from` lists the charges lines start from (default: all positive sources). `exclude: [{center, r}]` stops lines at a conductor surface. `fill_negative: false` turns off back-tracing from negative charges. |
| `uniform_field` | `region, dir, count, style, label, arrow_mid` | parallel field lines |
| `radial_field` | `center, r0, r1, count, phase, inward` | radial arrows (point charge, Gaussian sphere, top view of a wire) |
| `plate` | `from, to, sign, thickness, label` | charged plate or sheet edge-on. `sign` is `"+"`, `"-"` or omitted for a neutral metal plate. |
| `signs` | `from, to, count, sign` | a row of + or − (wire, sheet) |
| `ring_signs` | `center, r, count, sign, from_deg, to_deg` | ± around a shell or ring. `from_deg`/`to_deg` give a partial arc (induced charge on one side). |
| `circle` | `center, r, style, fill` | `style: gauss` gives a dashed Gaussian outline |
| `sphere` | `center, r, style` | circle + equator ellipse, so it reads as a 3D Gaussian sphere |
| `cylinder` | `from, to, r, tilt` | axis from→to with elliptical caps. The cap at `to` is fully visible; the `from` cap shows its back half dashed. |
| `box` | `origin, size: [w, h, depth]` | oblique cuboid with hidden edges dashed (flux cube) |
| `curve` | `x, y, t: [t0, t1], samples, closed, arrow, label, label_t` | parametric curve. `x` and `y` are expressions in `t` (trig in degrees). Use it for curved transfer arrows and irregular Gaussian surfaces. |
| `ellipse` | `center, rx, ry, rotation, from_deg, to_deg` | a ring seen edge-on, or a partial ellipse |
| `trajectory` | `id, from, v: [vx, vy], a: [ax, ay], t_max \| until_x, arrow, label` | projectile path of a charge in a uniform field (parabola). Its `id` gives the end point, but only to elements listed after it. |
| `polygon` / `polyline` | `points, style, fill` | escape hatch, still in world coordinates |
| `axes` | `origin, x_length, y_length, x_label, y_label` | |
| `rect` | `region` | panel frame or region band |
| `text` | `at, text, font: "ui" \| "math", size, anchor, role` | fixed-position note. Keep it short. |

Every element accepts `"step": n`.

## Label syntax (TeX-lite)

```
\vec{E}_{+q}    →  E with an arrow, subscript +q
\hat{n}         →  n with a hat
q_1, r^2, E_{net}
\theta \lambda \sigma \epsilon \tau \phi \Delta \pi \mu   (or type θ λ σ ε τ φ Δ directly)
2a\sin\theta    →  2a sin θ
```

Don't use the combining arrow character (E⃗). Many fonts render it as a box. Use `\vec{E}`.

## Physics rules the specs must respect (CBSE marking)

- Dipole moment **p points from −q to +q**. Write `"dir": {"along": ["qn", "qp"]}` and add `"role": "dipole_moment"` so lint checks it.
- Use **computed** directions (`field`, `sum`, `coulomb_on`, `force_in_field`) instead of typed angles wherever physics decides the direction.
- Fields or forces that the student compares go in **one `scale_group`**, so their lengths are honest.
- Gaussian surfaces use `style: "gauss"` (dashed). Area vectors and normals point **outward**.
- θ in flux is measured from the **normal**, and θ in torque is measured between **p and E**.
- Field lines: use `field_lines`. Never hand-draw curves.

---

## Prompt for your AI agent (paste this into the Gemini / Claude skill)

> You create diagrams for Vesper, a CBSE Class 12 physics app. **You never output SVG, paths or pixel coordinates.** You output one JSON scene spec per diagram, following the guide above exactly.
>
> For each requested diagram ID:
> 1. Read the blueprint row: title, must-show elements, exam drawing rule.
> 2. Choose `params` for the lengths (a, r, R …) with realistic proportions, and a `world` box that fits everything with about 0.4 units of margin.
> 3. Place charges and points with coordinates or `polar`/`mid`/`foot` references. Get every direction from physics: `field`, `sum`, `coulomb_on`, `force_in_field`, `along`. Never type an angle that physics could compute.
> 4. Put every set of vectors that will be compared into one `scale_group`.
> 5. If the figure supports a derivation or worked example, split it into `steps` that match the marking scheme: set-up, then the vectors, then the resolution, then the result. Write one plain-English caption per step in daily-use notation (use k, not 1/4πε₀).
> 6. Labels use TeX-lite: `\vec{E}_{+q}`, `\hat{n}`, `θ`. Keep them short, and move long explanations into captions.
> 7. Output only the JSON in a code block, with the file name `<ID>.json`. Then list which derivation lines should reference the ID, one line per build-up step.
>
> After I save the file and run `node scripts/physics-diagrams.mjs lint`, I will paste any issues back to you. Fix only the elements mentioned.

### Worked example to imitate

See `electric-charges/diagrams/PHY12-CH01-FIG05.json`, a 4-step equatorial-field derivation. It shows:
- E₊q and E₋q computed from the charges
- equal lengths via `scale_group`
- components that cancel and add
- θ at the correct vertex
- the resultant from `sum`
