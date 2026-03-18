# 🔬 SkillScope — AI Skill Comparison & Rating

**Discover, rate, and compare AI agent skills side-by-side.** Find premium skills that actually deliver.

> Open-source tool built for the AI skills community. Deploy to GitHub Pages in seconds.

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
| **Keyboard Shortcuts** | ⌘K to search, ESC to close panels |
| **Responsive** | Works on desktop, tablet, and mobile |

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/your-username/skillscope.git
cd skillscope

# Just open the HTML file — no build step needed!
start index.html     # Windows
open index.html      # macOS
xdg-open index.html  # Linux
```

Or deploy to **GitHub Pages**:
1. Push to a GitHub repository
2. Go to Settings → Pages → Source: Deploy from branch → `main`
3. Your site is live!

## 📝 Customizing Skill Data

All skill data lives in `js/data.js`. Edit this file to add your own skills:

```js
{
  id: 'your-skill-id',
  name: 'Your Skill Name',
  description: 'What it does...',
  author: 'AuthorName',
  category: 'code',              // Must match a CATEGORIES id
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

## 🏗️ Architecture

Inspired by [Skillsmith](https://github.com/smith-horn/skillsmith)'s comparison engine and [agent-skills-CLI](https://github.com/Karanjot786/agent-skills-cli)'s quality scoring.

```
├── index.html          # Single-page application
├── css/styles.css      # Design system (dark mode, glassmorphism)
├── js/
│   ├── data.js         # Skill catalog + scoring helpers
│   ├── app.js          # Main controller (search, filter, routing)
│   ├── rating.js       # Individual evaluation (radar chart, reviews)
│   └── comparison.js   # Side-by-side compare (Skillsmith patterns)
└── README.md
```

## 📄 License

MIT © Open Source
