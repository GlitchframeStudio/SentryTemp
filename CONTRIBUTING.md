# Contributing to SentryTemp

Thank you for helping make **SentryTemp** better!

## Ways to Contribute

1. **Report Bugs** — Open an issue with steps to reproduce, OS/browser info, and screenshots if relevant.
2. **Suggest Features** — Share ideas for new threat monitors, integrations, or desktop features.
3. **Submit Pull Requests** — Fork the repository, create a feature branch (`git checkout -b feat/your-feature`), and open a PR against `main`.

## Local Development

```bash
npm run install:all
npm run db:setup
cp .env.example .env
npm start
```

Before opening a pull request, please verify:

```bash
npm run type-check
npm run lint
```

## Support the Project

If SentryTemp helps your team or workflow, consider supporting future open-source releases:
- [GitHub Sponsors](https://github.com/sponsors/GlitchframeStudio)
- [Ko-fi](https://ko-fi.com/glitchframestudio)
