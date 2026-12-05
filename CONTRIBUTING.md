# Contributing to fidelkit

Thanks for helping. You do not need to write code to contribute: a corrected spelling or a new test vector is valuable.

## Easy ways to help

- **Fix a spelling.** Month names, weekday names or number words that look wrong or unusual. Open an issue with the correct form and, if you can, where it is used.
- **Add test vectors.** Add cases to `spec/vectors.json` (numerals, number words, calendar dates, normalization). The vectors are shared with future ports to other languages, so keep them language-neutral and cite a source for calendar dates.
- **Report a bug** with the input, the output you got and the output you expected.

## Code changes

```bash
npm install
npm test        # builds with tsc, then runs every test/*.test.mjs
npm run size    # prints the gzipped size of the build
```

- Keep the library dependency-free.
- Add or update a test for every behavior change.
- Do not invent linguistic or calendar rules: cite a source in the pull request, and document ambiguous choices in the README.
- Keep the README honest: list only what works, and put missing features under Roadmap.
