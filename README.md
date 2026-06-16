<p align="center">
  <img src="social-preview.png" alt="SkillScope — AI Skill Comparison & Rating" width="720">
</p>

<h1 align="center">🔬 SkillScope — AI Skill Comparison & Rating</h1>

<p align="center">
  <strong>Discover, rate, and compare AI agent skills side-by-side.</strong><br>
  Find premium skills that actually deliver — with detailed benchmarks, radar charts, and community reviews.
</p>

<p align="center">
  <a href="https://github.com/silverlion2/AI-Skill-Comparison/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/silverlion2/AI-Skill-Comparison?style=for-the-badge&logo=github&color=f4c430"></a>
  <a href="https://github.com/silverlion2/AI-Skill-Comparison/network/members"><img alt="Forks" src="https://img.shields.io/github/forks/silverlion2/AI-Skill-Comparison?style=for-the-badge&logo=git&color=8b5cf6"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-22d3ee.svg?style=for-the-badge"></a>
  <a href="https://github.com/silverlion2/AI-Skill-Comparison/commits/main"><img alt="Last Commit" src="https://img.shields.io/github/last-commit/silverlion2/AI-Skill-Comparison?style=for-the-badge&color=10b981"></a>
  <a href="https://silverlion2.github.io/AI-Skill-Comparison/"><img alt="GitHub Pages" src="https://img.shields.io/badge/Demo-Live-ff6b6b?style=for-the-badge&logo=github-pages"></a>
</p>

<p align="center">
  <a href="https://silverlion2.github.io/AI-Skill-Comparison/">🌐 Live Demo</a> ·
  <a href="#-features">Features</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="#-customizing-skill-data">Add Skills</a>
</p>

---

## ✨ Features

| Feature | Description |
|---|---|
| **Individual Ratings** | Click any skill for detailed evaluation with scores, radar charts, pros/cons, and reviews |
| **Side-by-Side Compare** | Select two skills → feature-by-feature comparison with auto-generated winner |
| **5-Dimension Scoring** | Quality, Popularity, Maintenance, Security, Documentation (0-100 each) |
| **Letter Grades** | A–F grades auto-calculated from quality scores |
| **Trust Tiers** | Verified > Community > Experimental with visual indicators |
| **Premium Showcase** | Highlighted premium skills with purchase CTAs |
| **Smart Search** | Real-time search across names, features, tags, descriptions |
| **Category Filtering** | Browse by News, Podcasts, Code, Notes, Data, Automation |
| **Skill Import** | Upload JSON, scan local folders, import from GitHub, or add manually |
| **Keyboard Shortcuts** | ⌘K to search, ESC to close panels |
| **Responsive** | Works on desktop, tablet, and mobile |

---

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/silverlion2/AI-Skill-Comparison.git
cd AI-Skill-Comparison

# Just open the HTML file — no build step needed!
start index.html     # Windows
open index.html      # macOS
xdg-open index.html  # Linux
```

### Deploy to GitHub Pages

1. Push to a GitHub repository
2. Go to **Settings → Pages → Source**: Deploy from branch → `main`
3. Your site is live at `https://<username>.github.io/AI-Skill-Comparison/`

---

## 📝 Customizing Skill Data

All skill data lives in `js/data.js`. Edit this file to add your own AI skills:

```js
{
  id: 'your-skill-id',
  name: 'Your Skill Name',
  description: 'What it does...',
  author: 'AuthorName',
  category: 'code',              // news | podcasts | notes | code | data | automation
  tags: ['tag1', 'tag2'],
  tier: 'premium',               // 'free' or 'premium'
  price: '$9.99/mo',             // null for free
  purchaseUrl: 'https://...',    // null for free
  trustTier: 'verified',         // 'verified', 'community', 'experimental'
  qualityScore: 85,              // 0-100
  scoreBreakdown: {
    quality: 90,
    popularity: 80,
    maintenance: 85,
    security: 88,
    documentation: 82
  },
  features: ['Feature 1', 'Feature 2'],
  pros: ['Pro 1', 'Pro 2'],
  cons: ['Con 1'],
  userReviews: [
    { author: 'User', rating: 5, comment: 'Great!', date: '2026-03-01' }
  ]
}
```

---

## 🏗️ Architecture

```
├── index.html          # Single-page application
├── css/styles.css      # Design system (dark mode, glassmorphism)
├── js/
│   ├── data.js         # Skill catalog + scoring helpers
│   ├── app.js          # Main controller (search, filter, routing)
│   ├── rating.js       # Individual evaluation (radar chart, reviews)
│   ├── comparison.js   # Side-by-side compare engine
│   └── import.js       # Skill import (JSON, local scan, GitHub, manual)
├── _config.yml         # GitHub Pages SEO config
├── CONTRIBUTING.md     # Contribution guidelines
└── LICENSE             # MIT License
```

Inspired by [Skillsmith](https://github.com/smith-horn/skillsmith)'s comparison engine and [agent-skills-CLI](https://github.com/Karanjot786/agent-skills-cli)'s quality scoring.

---

## 🤝 Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

- 🐛 [Report a bug](https://github.com/silverlion2/AI-Skill-Comparison/issues/new?template=bug_report.md)
- 💡 [Request a feature](https://github.com/silverlion2/AI-Skill-Comparison/issues/new?template=feature_request.md)
- ⭐ Star the repo if you find it useful!

---

## 🏷️ Topics

`ai-skills` `ai-agents` `skill-comparison` `ai-tools` `benchmark` `rating` `github-pages` `open-source` `javascript` `ai-tool-comparison` `llm-skills` `agent-skills`

> **Note:** Add these as [repository topics](https://github.com/silverlion2/AI-Skill-Comparison/settings) in GitHub Settings for improved discoverability.

---

## 📄 License

[MIT](LICENSE) © silverlion2

<!-- discoverability:start -->
## Discoverability

- **Project:** SkillScope
- **Summary:** A dashboard for discovering, rating, benchmarking, and comparing AI agent skills with side-by-side evaluations, radar charts, community reviews, and leaderboards.
- **Primary keywords:** ai-skills, ai-agents, benchmarking, comparison, ratings, leaderboard, developer-tools, dashboard, javascript, data-visualization
- **Use cases:** AI skill benchmarking, Side-by-side agent skill comparison, Community review and rating workflows
<!-- discoverability:end -->
