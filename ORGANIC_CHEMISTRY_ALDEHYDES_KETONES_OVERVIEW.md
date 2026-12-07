# 🧪 Organic Chemistry: Aldehydes, Ketones & Carboxylic Acids Module Overview

> **Context & Target Audience:**  
> Designed for **CBSE Class 12 Chemistry / Board & Competitive Exams (NEET/JEE)**, strictly following NCERT curriculum standards.  
> This document details the pedagogical architecture, component implementation, chemical rendering engine, SVG diagram systems, and JSON data schemas.

---

## 1. Directory & File Structure

```
c:/StudentAssist-main/
├── src/
│   ├── data/Boards/Chemistry/organic/
│   │   └── aldehyde-ketone-carboxlylic-acid.json   # 36 study blocks, 52 reaction transformations, 7 molecules
│   └── components/Chemistry/
│       ├── OrganicChapterExplorer.jsx               # Master view controller, state & navigation
│       ├── ChemFormula.jsx                          # Chemical formula parser & board-exam ReactionBox
│       ├── OrganicDiagramEngine.jsx                 # Custom SVG illustrations & Molecule 2D Lab
│       └── FormatText.jsx                           # Bold/italic/markdown inline formatter
```

---

## 2. Core System Architecture

### A. View Modes (`OrganicChapterExplorer.jsx`)
The module has been streamlined into three dedicated views:

1. **`Study` (`studio`)**:
   - The primary study interface.
   - Built around a **single-column study deck** with a minimalist top navigation bar (`Previous` $\leftarrow$ `Topic X of 36` $\rightarrow$ `Next`).
   - Features keyboard shortcuts:
     - `ArrowLeft` / `k`: Previous topic
     - `ArrowRight` / `j`: Next topic
     - `m`: Toggle topic as mastered / completed
     - `b`: Toggle topic bookmark
   - Persists mastery and bookmarks in `localStorage` (`chem_completed_akca`, `chem_bookmarks_akca`) with an SVG circular progress indicator in the hero banner.
   - Renders each topic using the unified `TopicCard` component.

2. **`Reactions` (`matrix`)**:
   - A single-column vertical catalogue of all 52 chemical reactions across the chapter.
   - Every row contains:
     - Part badge (e.g., `Part 2A • #9`)
     - Reaction / Block title
     - Deep link button (`Open →`) to jump directly to that specific topic in Study Mode
     - Full textbook-standard `ReactionBox`
     - NCERT conditions/notes
   - Real-time search filter for substrates, reagents, products, or topic names.

3. **`Molecules` (`structures`)**:
   - Interactive 2D chemical structure explorer.
   - Supports 7 key chapter molecules (Ethanal, Propanone, Formaldehyde, Benzaldehyde, Acetophenone, Benzophenone, Acrolein).
   - Displays IUPAC name, common name, board exam significance, SMILES notation, and custom 2D SVG molecular representations.

*(Note: Redundant duplicated views like "Flow", "Traps", and "Exam Prep" tabs were completely removed).*

---

## 3. TopicCard: The Core Study Unit

Every study unit displays:
- **Part & Type Badge**: Categorized by CBSE track and question weight (e.g., `Part 1 • Reaction | 2–3 Marks`).
- **Key Takeaways (`must_remember`)**: Crisp, high-yield NCERT takeaways.
- **Custom SVG Diagram (`OrganicDiagramEngine`)**: When applicable, displays interactive educational diagrams (Carbonyl Geometry, Nucleophilic Addition, Aldol, Cannizzaro, Acidity, etc.).
- **Board-Exam Reaction Boxes (`reaction_table`)**: Clean, formatted chemical reactions via `ReactionBox`.
- **Electron Flow Mechanism (`mechanism_sketch`)**: Clean step-by-step bounding boxes with directional SVG reaction arrows and tags for `+ bond formed` / `− bond broken`.
- **Common Mistakes (`trap`)**: Visual warnings against common student mistakes in board exams.
- **Board Exam Strategy (`exam_trigger`)**:
  - `When you see:` Typical question phrasing from CBSE past papers.
  - `Think:` Problem-solving trigger and logic.
  - `Answer Steps:` Exact skeleton required to secure full marks.
- **Cross References (`cross_ref`)**: Jump to related topics in the chapter.

---

## 4. Chemical Rendering Engine (`ChemFormula.jsx`)

### Dual Representation Strategy
To align with board exam standards and NCERT textbook aesthetics, compounds are represented in one of two ways:

1. **Aromatic / Benzene Ring Compounds**:
   - Automatically detected via regex (`benzene`, `toluene`, `benzaldehyde`, `benzoic acid`, `acetophenone`, `benzophenone`, `phenol`, `aniline`, or formulas like `C6H5CHO`).
   - Rendered using `ChemStructureInline` as inline SVG hexagonal rings with functional groups attached.
2. **Aliphatic & Formulaic Species**:
   - Rendered with `ChemFormula`.
   - Converts raw numbers into unicode subscripts (e.g., `CH3CHO` $\to$ `CH₃CHO`, `H2O` $\to$ `H₂O`).
   - Converts hyphens and equals signs into typographic bonds (`—` for single bond, `═` for double bond, `≡` for triple bond).
   - Supports inline KaTeX math when wrapped in `$..$` delimiters.

### `ReactionBox` Component Layout
```
+-----------------------------------------------------------------------------------------+
|                                                                                         |
|       [Substrate SVG / Formula]        [Reagents / Conditions]       [Product SVG / Formula]   |
|               CH₃CHO              ------------------------->             CH₃CH₂OH       |
|             (Ethanal)                     (SVG Arrow)                    (Ethanol)      |
|                                                                                         |
|  -------------------------------------------------------------------------------------  |
|  * Note: Catalytic hydrogenation using Ni/Pt/Pd at room temperature.           [Copy]   |
+-----------------------------------------------------------------------------------------+
```
- Substrate and product cards display both the chemical formula and compound name.
- Chemical reaction arrows are crisp SVGs (`<svg width="100" height="16">`), eliminating messy ASCII `->` or generic HTML arrows.
- One-click reaction copy button copies standard reaction notation to the clipboard.

---

## 5. Custom Diagram Engine (`OrganicDiagramEngine.jsx`)

Provides custom SVG diagrams for core Class 12 concepts:

1. **Carbonyl Geometry & Polarization (`CarbonylGeometry`)**:
   - $sp^2$ hybridized carbonyl carbon, trigonal planar $120^\circ$ bond angle.
   - $\sigma$ and $\pi$ orbital depiction, oxygen lone pairs.
   - Dipole moment arrow indicating $\delta^+ \text{C} = \text{O} \delta^-$ polarization.
2. **Nucleophilic Addition Mechanism (`NucleophilicAddition`)**:
   - 3-step sequence: Nu⁻ attack at $107^\circ$ Bürgi–Dunitz angle, tetrahedral $sp^3$ intermediate, and protonation.
3. **Aldol Condensation Pathway (`AldolPathway`)**:
   - $\alpha$-hydrogen deprotonation $\to$ enolate formation $\to$ nucleophilic addition $\to$ $\beta$-hydroxy carbonyl $\to$ thermal dehydration to $\alpha,\beta$-unsaturated product.
4. **Cannizzaro Disproportionation (`CannizzaroReaction`)**:
   - Attack of $\text{OH}^-$ on non-enolizable aldehyde $\to$ hydride ($\text{H}^-$) shift $\to$ simultaneous oxidation to carboxylate salt and reduction to primary alcohol.
5. **Deoxygenation Paths (`DeoxygenationPaths`)**:
   - Side-by-side comparison of **Clemmensen Reduction** ($\text{Zn-Hg / conc. HCl}$) vs. **Wolff–Kishner Reduction** ($\text{NH}_2\text{NH}_2 \text{ / KOH, glycol, }\Delta$).
6. **Chemical Distinguishing Tests (`DistinguishingTests`)**:
   - Visual comparison of Tollens' Test (silver mirror), Fehling's Test (red $\text{Cu}_2\text{O}$ precipitate), and Iodoform Test (yellow $\text{CHI}_3$ precipitate).
7. **Carboxylate Resonance & Acidity (`CarboxylicAcidity`)**:
   - Equivalent resonance structures of carboxylate anion.
   - Inductive effect acidity ranking ladder:
     $$\text{—NO}_2 > \text{—CN} > \text{—F} > \text{—Cl} > \text{—Br} > \text{—Ph} > \text{—H} > \text{—CH}_3$$
8. **Molecules Lab (`MolecularStructureSVG`)**:
   - Clean 2D bond-angle diagrams for Ethanal, Propanone, Formaldehyde, Benzaldehyde, Acetophenone, Benzophenone, and Acrolein.

> **Design Decision**: The generic, unformatted `ReactionRibbon` fallback SVG was removed. When a topic does not have a custom diagram, the clean `ReactionBox` takes center stage without clutter.

---

## 6. Curriculum Breakdown: 5 Tracks, 36 Blocks, 52 Reactions

Data source: `src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json`

| Part | Track Name | Weightage | Block Range | Core Topics |
|:---:|:---|:---:|:---:|:---|
| **1** | Foundations & Synthesis | 2–3 Marks | `AKCA-001` to `006`, `031`, `032` | Nomenclature rules, carbonyl electronic structure, oxidation of alcohols ($\text{PCC} / \text{CrO}_3$), dehydrogenation ($\text{Cu}/573\text{K}$), ozonolysis of alkenes, alkyne hydration ($\text{Hg}^{2+}/\text{H}^+$), Stephen & Rosenmund reductions, Etard & Gattermann-Koch, physical properties & boiling point trends. |
| **2A** | Nucleophilic Addition | 3–4 Marks | `AKCA-007` to `012`, `033` | Aldehyde vs. ketone reactivity (steric + inductive), addition of $\text{HCN}$ (cyanohydrins), $\text{NaHSO}_3$ bisulfite addition (purification), Grignard reagents ($\text{RMgX} \to 1^\circ, 2^\circ, 3^\circ$ alcohols), alcohol addition (hemiacetal/acetal), ammonia derivatives ($=\text{N-G}$ table with hydrazine, phenylhydrazine, 2,4-DNP, semicarbazide). |
| **2B** | Redox & $\alpha$-Hydrogen | 4–5 Marks | `AKCA-013` to `018` | Acidity of $\alpha$-hydrogens, reduction to alcohols ($\text{NaBH}_4 / \text{LiAlH}_4$), reduction to hydrocarbons (Clemmensen vs Wolff-Kishner), Tollens' & Fehling's tests, Haloform / Iodoform test, Aldol / Cross-Aldol condensation, Cannizzaro / Cross-Cannizzaro reaction. |
| **3A** | Carboxylic Acids & Acidity | 3–4 Marks | `AKCA-019` to `024` | Carboxylic acid structure and nomenclature, acidity comparison vs alcohols/phenols, substituent effects ($K_a$ / $pK_a$), preparation via primary alcohol/aldehyde oxidation, alkylbenzene oxidation ($\text{KMnO}_4/\text{KOH}$), nitrile/amide/ester hydrolysis, Grignard carbonation with solid $\text{CO}_2$ (dry ice). |
| **3B** | Derivatives, HVZ & Step-Down | 3–4 Marks | `AKCA-025` to `030`, `034` to `036` | Nucleophilic acyl substitution mechanism, Fischer esterification equilibrium, acid chlorides ($\text{SOCl}_2, \text{PCl}_5$) & anhydrides, amide synthesis via thermal dehydration, reduction of acids ($\text{B}_2\text{H}_6 / \text{LiAlH}_4$), decarboxylation (soda-lime), Hell-Volhard-Zelinsky (HVZ) $\alpha$-halogenation, $\text{NaHCO}_3$ effervescence test, Hoffmann bromamide step-down degradation. |

---

## 7. Data Schema (TypeScript Definition)

```typescript
interface ChapterBatch {
  batch_number: number;
  is_final_batch: boolean;
  resume_from: string | null;
  chapter_meta?: {
    chapter_id: string;
    chapter_title: string;
    class: string;
    total_blocks: number;
    parts_meta: Record<string, {
      title: string;
      marks: string;
      color: string;
    }>;
    structure_library: {
      structure_id: string;
      common_name: string;
      iupac_name: string;
      smiles: string;
      significance: string;
    }[];
  };
  blocks: OrganicBlock[];
}

interface OrganicBlock {
  block_id: string;                               // e.g., "AKCA-017"
  block_number: number;                           // 1 to 36
  source_part: "1" | "2A" | "2B" | "3A" | "3B";
  block_title: string;                            // e.g., "Aldol Condensation"
  block_type: "concept" | "reaction" | "reagent_choice" | "structure_naming";
  priority: "core" | "reinforcing";
  must_remember: string[];                        // High-yield NCERT takeaways
  reaction_table?: {
    substrate_id_or_formula: string;              // e.g., "2 CH3CHO"
    reagents_conditions: string;                  // e.g., "dil. NaOH, then Δ"
    product_id_or_formula: string;                // e.g., "CH3-CH=CH-CHO"
    note: string;                                 // NCERT Board tip or stereochem note
  }[];
  mechanism_sketch?: {
    steps: {
      step_index: number;
      source_atom: string;                       // e.g., "OH⁻ attacks α-H"
      target_atom: string;                       // e.g., "Enolate intermediate"
      bond_formed?: string;                      // e.g., "C-C σ-bond"
      bond_broken?: string;                      // e.g., "C-H bond"
    }[];
  };
  trap?: string;                                 // Common student error warning
  exam_trigger?: {
    if_question_says: string;                    // Pattern in CBSE question papers
    think: string;                               // Direct problem-solving trigger
    answer_skeleton: string[];                   // Required steps to secure full marks
  }[];
  cross_ref?: string[];                          // IDs of related units (e.g., ["AKCA-013"])
}
```

---

## 8. Summary for Downstream AI Agents

When working on or extending this chapter:
1. **Always use `ChemFormula` / `ReactionBox` for reactions**: Never insert raw HTML text with `->` or generic ASCII arrows.
2. **Aromatic compounds**: Use known names (`benzene`, `toluene`, `benzaldehyde`, `benzoic acid`, etc.) so `ChemStructureInline` renders the proper SVG ring.
3. **Aliphatic compounds**: Use standard condensed notation (e.g., `CH3-CH2-CHO`), and the formatting engine will apply proper subscripts and bonds automatically.
4. **Navigation**: Keep the single-column topic card and single-column reaction matrix intact for clear exam readability.
5. **No generic SVG ribbons**: Avoid adding placeholder reaction banners to blocks that already render chemical equations via `ReactionBox`.
