<div align="center">

<img src="assets/contributing-header.svg" alt="GROW WITH FUZZY SHA-REE. Every contribution helps us bloom." width="100%">

[Ways to help](#types-of-contributions) · [Setup](#development-environment) · [Workflow](#contribution-workflow) · [Standards](#coding-standards) · [Conduct](#code-of-conduct) · [Back to README](README.md)

</div>

## Welcome

Thank you for helping Fuzzy Sha-Ree grow. This website is the online home of a small handmade business, so careful contributions make a real difference.

## Why contributions matter

A clearer button, a smoother flower on an older phone or a fixed typo can be the difference between a customer finishing a bouquet and giving up.

## Types of contributions

- Bug fixes
- Accessibility and mobile improvements
- Performance, especially of the 3D scenes
- New flower shapes, wraps or accessories
- Tests and documentation

Please do **not** add prices, products, reviews or claims that the shop owners have not confirmed.

## Reporting bugs

Search existing issues first, then open one with the **Bug report** template. Include steps, device and browser. Remove any customer details from screenshots. For security problems, follow the [security policy](.github/SECURITY.md) instead of opening an issue.

## Suggesting enhancements and features

Use the **Feature request** template. Describe the need first, then your idea. For large changes, wait for agreement before writing code.

## Development environment

- Node.js 22.12 or newer (`.nvmrc` has the major version)
- A browser with WebGL2
- Git
- Python 3 with `fonttools` and `brotli`, only if you regenerate the SVG headers

## Repository setup

1. **Fork** the repository on GitHub.
2. **Clone** your fork and connect the original:

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>
git remote add upstream https://github.com/<owner>/<your-repository>.git
```

3. **Install** dependencies:

```bash
npm ci
npm run dev
```

## Contribution workflow

```bash
git fetch upstream
git switch -c feature/new-flower-types upstream/main

# make your changes, then
npm run check

git add -A
git commit -m "feat: add a lily flower type"
git push -u origin feature/new-flower-types
```

Then open a **pull request** against `main`.

## Branch names

`type/short-description`, in lowercase with hyphens:

`feature/bouquet-builder` · `feature/new-flower-types` · `fix/mobile-layout` · `fix/checkout-validation` · `docs/readme-update` · `style/hero-section`

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/).

```text
feat: add new flower customization
fix: correct bouquet price calculation
docs: improve installation guide
style: refine product collection layout
perf: optimize 3D flower rendering
refactor: organize catalog configuration
```

## Coding standards

- TypeScript in strict mode. Avoid `any`.
- Keep prices, products and contact details in `src/config/`.
- Reuse the shared pieces in `src/components/ui.tsx` and the colour tokens in `src/styles.css`.
- Put logic that can be tested in `src/lib/` or `src/config/`.
- Share 3D geometry and materials through the caches, and give any new cache a size limit.
- Avoid new dependencies unless they earn their weight.

<details>
<summary>Adding a new flower type</summary>

1. Add its id to `FlowerType` and an entry to `FLOWERS` in `src/config/catalog.ts`.
2. Add a price under `stem` in `src/config/pricing.ts` (mark it as a sample).
3. Add its petals in `flowerGeometry` in `src/three/flowers.ts`.
4. Check it in the garden, the builder and the flat fallback (`src/components/FlatBouquet.tsx`).

</details>

## Pull request process

1. Keep each pull request to one topic.
2. Fill in the template and link the issue.
3. Add screenshots for visual changes.
4. Make sure CI passes and answer review comments.
5. A maintainer merges when it is ready.

## Testing requirements

Run `npm run check` before every pull request. Add tests in `tests/` for changes to prices, validation, orders or saved data.

Interface and 3D behaviour are not tested automatically. Please try by hand:

- [ ] Build a bouquet, add it, edit it, remove it
- [ ] Checkout with missing and complete details
- [ ] Phone width (about 390px) and desktop
- [ ] Keyboard only
- [ ] Reduced motion turned on

## Documentation

Update the README when commands, folders, settings or behaviour change. Screenshots must be real captures. The headers are generated, so edit `scripts/make_headers.py` and run `python3 scripts/make_headers.py` rather than editing the SVG files.

## Design and accessibility

- Lavender, purple and white, with soft pink and champagne gold accents
- Warm, plain wording
- Every control has a label, a visible focus state and a comfortable touch size
- Never rely on colour alone
- Motion should have a purpose and respect reduced motion
- Label sample content as sample content

## Security and responsible disclosure

Never commit `.env` files, keys or customer information. Report vulnerabilities privately as described in the [security policy](.github/SECURITY.md).

## Code of conduct

Be kind and respectful. Welcome beginners. Critique the work, not the person. Harassment, discrimination, personal attacks and sharing others' private information are not acceptable. Maintainers may edit or remove contributions, or block participants, to keep the project safe. Report problems privately through the [Facebook page](https://www.facebook.com/profile.php?id=61598285571346).

## Licence of contributions

The project is all rights reserved. By contributing, you agree to the terms in [LICENSE](LICENSE).

## Contact and acknowledgments

Fuzzy Sha-Ree was founded by **Shaina Necole O. Mugot** and **Rheil Evans T. Lunio**.
[Facebook](https://www.facebook.com/profile.php?id=61598285571346) · 09559818431

Thank you to everyone who helps us bloom.
