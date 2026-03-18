# Contributing to SkillScope

Thanks for your interest in contributing! Here's how you can help.

## Ways to Contribute

- **Add skills** — Edit `js/data.js` to add new AI skill entries
- **Report bugs** — Open an [issue](https://github.com/silverlion2/AI-Skill-Comparison/issues)
- **Suggest features** — Use the feature request template
- **Improve docs** — Fix typos, clarify instructions, add examples
- **Submit code** — Bug fixes, performance improvements, new features

## Getting Started

```bash
git clone https://github.com/silverlion2/AI-Skill-Comparison.git
cd AI-Skill-Comparison
# Open index.html in your browser — no build step needed
start index.html
```

## Pull Request Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Test by opening `index.html` in a browser
5. Commit with a clear message (`git commit -m "Add: new skill category"`)
6. Push and open a Pull Request

## Adding a New Skill

Add your skill object to the `SKILLS` array in `js/data.js`. See the [README](README.md#-customizing-skill-data) for the full schema.

## Code Style

- Use vanilla JS (no frameworks)
- Keep functions small and well-named
- Comment non-obvious logic
- Test across Chrome, Firefox, and Safari

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
