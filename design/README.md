# design/

Screen prototypes in plain HTML + CSS: Rumo's "local Figma". Not deployed, not part of CI or code analysis.

## Open

Serve the **repository root**, not this folder, so the relative import of `front/src/styles/tokens.css` resolves:

```bash
python3 -m http.server 8000   # from the repository root
```

Then open <http://localhost:8000/design/>.

## Layout

| Path | Contents |
|---|---|
| `index.html` | Gallery with a link to every screen |
| `telas/` | One screen per file, named after the screen in Portuguese (`em-construcao.html`) |
| `mock/` | Fake data for the screens, realistic on purpose: long titles, company without a logo, empty lists |
| `assets/base.css` | Element defaults shared by the prototypes |

## Rules

- Import the tokens from `../../front/src/styles/tokens.css`; never copy token values. Use only semantic tokens (`var(--color-*)`, `var(--space-*)`...).
- No framework and no build step: a prototype opens as a static file. Prototypes are written in pt-BR only; translation happens in the Angular app.
- A prototype is a reference, not a contract. Once a screen exists in Angular, the component wins; update or delete the prototype.
- Add every new screen to `index.html`.
- Rules and roles of the design system: `front/docs/design-system/MASTER.md`.
