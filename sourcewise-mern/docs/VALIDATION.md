# Validation and testing status

## Verified during creation

- 6 pure comparison tests passed with Node.js `node --test`.
- JS/JSX files were checked for parser syntax errors using the installed TypeScript parser (no parse diagnostics).
- Nonnegative cost, quantity and minimum order validation exists in backend Mongoose schema.
- AI prompt includes caution not to invent supplier prices.
- Demo records are explicitly fictional and automatically remain unverified.

## Not executed in this build environment

The build environment could not contact the public npm registry (DNS EAI_AGAIN). Therefore frontend production bundling (`npm run build`) and full MongoDB-backed API integration **could not be executed here**. The packages are defined in package.json and should be installed on a machine with npm registry access. Run the commands in README to validate the complete application on your computer.

## Recommended user acceptance checklist

- [ ] Copy `.env.example` to `.env` and configure secure credentials.
- [ ] Start MongoDB, install dependencies, start API and Vite.
- [ ] Log in with configured admin credentials.
- [ ] Add one product and two suppliers.
- [ ] Add two user-entered quotes with original URLs and dates.
- [ ] Check that quantity × unit price plus other costs matches displayed landed total.
- [ ] Check that an unverified quote is never auto-recommended.
- [ ] Check that an eligible in-stock, manually checked quote with lead time can be recommended.
- [ ] Check CSV and Excel exports open correctly.
- [ ] Check analysis works without an OpenAI API key.
- [ ] Optionally check server-side OpenAI analysis with a valid key.
- [ ] Check edit and delete behavior, and that quoted suppliers/products cannot be deleted before their quotes.
- [ ] Confirm layout on mobile and desktop browsers.
