# Business Money Finder (community app)

A free, phone-friendly web app that helps Jamaican micro, small and medium businesses find financing they could actually get. Answer a few plain questions and see:

- **Possible loan matches** from DBJ-backed programmes, with the reasons and a source link for every fact
- **A readiness check** of what lenders will ask for, and what to do next
- **Lenders near you**, by parish
- **An AI guide** that explains terms and next steps in plain language

No sign-up, and no names or contact details are collected.

> A community project started at the Claude Community workshop at TechBeach (December 2026), shared openly with the Development Bank of Jamaica (DBJ). **Not an official DBJ service.** Lenders make all loan decisions.

## For contributors

- All wording and facts live in [`content/`](content/README.md). Edit there, not in code.
- The plan is in [`docs/build-plan.md`](docs/build-plan.md); privacy rules are in [`docs/data-and-privacy.md`](docs/data-and-privacy.md).
- Built with Next.js, TypeScript and Tailwind CSS. Run it locally:

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Secrets go in `.env.local` (never committed). See `.env.example` for the names.

## License

MIT. See [LICENSE](LICENSE).
