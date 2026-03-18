/**
 * App Controller — Main application logic
 * Handles rendering, search, filters, navigation, and interaction routing
 */

const App = {
  selectedForCompare: [],
  activeCategory: null,
  activeFilter: 'all',
  searchQuery: '',

  init() {
    this.renderCategories();
    this.renderSkills();
    this.renderPremiumShowcase();
    this.bindEvents();
    this.bindKeyboard();
  },

  // ── Rendering ──

  renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = CATEGORIES.map(cat => {
      const count = SKILLS.filter(s => s.category === cat.id).length;
      return `
        <div class="category-card" data-category="${cat.id}">
          <div class="icon">${cat.icon}</div>
          <div class="name">${cat.name}</div>
          <div class="desc">${count} skills</div>
        </div>
      `;
    }).join('');
  },

  renderSkills(skills = null) {
    const grid = document.getElementById('skillsGrid');
    const emptyState = document.getElementById('emptyState');
    const filtered = skills || this.getFilteredSkills();

    if (filtered.length === 0) {
      grid.innerHTML = '';
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';
    grid.innerHTML = filtered.map(skill => this.renderSkillCard(skill)).join('');
  },

  renderSkillCard(skill) {
    const stars = '★'.repeat(Math.round(skill.starRating)) + '☆'.repeat(5 - Math.round(skill.starRating));
    const isSelected = this.selectedForCompare.includes(skill.id);

    return `
      <div class="skill-card ${skill.tier === 'premium' ? 'premium' : ''} ${isSelected ? 'selected' : ''}"
           data-skill-id="${skill.id}"
           onclick="App.handleSkillClick('${skill.id}', event)">
        <div class="skill-card-header">
          <div>
            <div class="skill-card-title">${skill.name}</div>
            <div class="skill-card-author">by ${skill.author}</div>
          </div>
          <div class="skill-card-badges">
            ${skill.tier === 'premium'
              ? `<span class="badge badge-premium">⭐ Premium</span>`
              : '<span class="badge badge-free">Free</span>'}
            <span class="badge badge-tier badge-tier-${skill.trustTier}">${TRUST_TIER_LABELS[skill.trustTier].icon}</span>
          </div>
        </div>
        <div class="skill-card-desc">${skill.description}</div>
        <div class="skill-card-meta">
          <div class="skill-card-score">
            <span class="score-number" style="color: ${RatingModule.getGradeColor(skill.letterGrade)}">${skill.qualityScore}</span>
            <span class="score-grade grade-${skill.letterGrade}">${skill.letterGrade}</span>
          </div>
          <div class="star-rating">${stars}</div>
          <div class="skill-card-actions">
            <button class="btn btn-outline" onclick="event.stopPropagation(); App.addToCompare('${skill.id}')" title="Add to compare">⚖️</button>
            <button class="btn btn-primary" onclick="event.stopPropagation(); App.openEvaluation('${skill.id}')" title="Evaluate">🔍</button>
          </div>
        </div>
      </div>
    `;
  },

  renderPremiumShowcase() {
    const grid = document.getElementById('premiumGrid');
    const premiumSkills = SKILLS.filter(s => s.tier === 'premium').sort((a, b) => b.qualityScore - a.qualityScore).slice(0, 6);

    grid.innerHTML = premiumSkills.map(skill => `
      <div class="premium-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <div>
            <div class="premium-card-title">${skill.name}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">by ${skill.author} · ${CATEGORIES.find(c => c.id === skill.category)?.name}</div>
          </div>
          <span class="score-grade grade-${skill.letterGrade}" style="font-size: 1rem; width: 36px; height: 36px;">${skill.letterGrade}</span>
        </div>
        <div class="premium-card-price">${skill.price}</div>
        <div class="premium-card-desc">${skill.description}</div>
        <ul class="premium-card-features">
          ${skill.features.slice(0, 5).map(f => `<li>${f}</li>`).join('')}
          ${skill.features.length > 5 ? `<li>+${skill.features.length - 5} more features</li>` : ''}
        </ul>
        <div style="display: flex; gap: 0.5rem;">
          <a href="${skill.purchaseUrl}" class="btn btn-premium btn-lg" style="flex: 1; justify-content: center;">Purchase</a>
          <button class="btn btn-outline" onclick="App.openEvaluation('${skill.id}')">Details</button>
        </div>
      </div>
    `).join('');
  },

  // ── Filtering ──

  getFilteredSkills() {
    let filtered = [...SKILLS];

    // Category filter
    if (this.activeCategory) {
      filtered = filtered.filter(s => s.category === this.activeCategory);
    }

    // Tier/grade filter
    if (this.activeFilter === 'free') {
      filtered = filtered.filter(s => s.tier === 'free');
    } else if (this.activeFilter === 'premium') {
      filtered = filtered.filter(s => s.tier === 'premium');
    } else if (this.activeFilter === 'grade-a') {
      filtered = filtered.filter(s => s.letterGrade === 'A');
    } else if (this.activeFilter === 'grade-b') {
      filtered = filtered.filter(s => s.letterGrade === 'B');
    } else if (this.activeFilter === 'grade-c') {
      filtered = filtered.filter(s => s.qualityScore >= 60);
    }

    // Search
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q) ||
        s.tags.some(t => t.toLowerCase().includes(q)) ||
        s.features.some(f => f.toLowerCase().includes(q)) ||
        CATEGORIES.find(c => c.id === s.category)?.name.toLowerCase().includes(q)
      );
    }

    return filtered;
  },

  // ── Event Handlers ──

  bindEvents() {
    // Search
    const searchBar = document.getElementById('searchBar');
    searchBar.addEventListener('input', (e) => {
      this.searchQuery = e.target.value;
      this.renderSkills();
    });

    // Filter pills
    document.getElementById('filterBar').addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;

      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      this.activeFilter = pill.dataset.filter;
      this.renderSkills();
    });

    // Category cards
    document.getElementById('categoriesGrid').addEventListener('click', (e) => {
      const card = e.target.closest('.category-card');
      if (!card) return;

      const cat = card.dataset.category;
      if (this.activeCategory === cat) {
        this.activeCategory = null;
        card.classList.remove('active');
      } else {
        document.querySelectorAll('.category-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.activeCategory = cat;
      }
      this.renderSkills();

      // Scroll to skills
      document.getElementById('skills').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Compare bar remove buttons
    document.querySelectorAll('.compare-bar .remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const slot = e.target.dataset.slot;
        if (slot === 'a') this.selectedForCompare.shift();
        else this.selectedForCompare.pop();
        this.updateCompareBar();
        this.renderSkills();
      });
    });

    // Compare button
    document.getElementById('compareBtn').addEventListener('click', () => {
      if (this.selectedForCompare.length === 2) {
        this.openComparison();
      }
    });

    // Close evaluation
    document.getElementById('evalClose').addEventListener('click', () => {
      document.getElementById('evalOverlay').classList.remove('visible');
    });

    document.getElementById('evalOverlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        document.getElementById('evalOverlay').classList.remove('visible');
      }
    });

    // Close comparison
    document.getElementById('compareClose').addEventListener('click', () => {
      document.getElementById('compareOverlay').classList.remove('visible');
    });

    document.getElementById('compareOverlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        document.getElementById('compareOverlay').classList.remove('visible');
      }
    });

    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('navLinks').classList.toggle('open');
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
      const navbar = document.getElementById('navbar');
      if (window.scrollY > 50) {
        navbar.style.background = 'rgba(10, 10, 26, 0.95)';
      } else {
        navbar.style.background = 'rgba(10, 10, 26, 0.85)';
      }
    });

    // Nav links active state
    document.querySelectorAll('.navbar-links a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        document.querySelectorAll('.navbar-links a').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        document.getElementById('navLinks').classList.remove('open');
      });
    });
  },

  bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      // ⌘K or Ctrl+K focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchBar').focus();
      }

      // Escape close overlays
      if (e.key === 'Escape') {
        document.getElementById('evalOverlay').classList.remove('visible');
        document.getElementById('compareOverlay').classList.remove('visible');
      }
    });
  },

  // ── Interactions ──

  handleSkillClick(skillId, event) {
    // Don't trigger if clicking action buttons
    if (event.target.closest('.btn')) return;
    this.openEvaluation(skillId);
  },

  openEvaluation(skillId) {
    const skill = SKILLS.find(s => s.id === skillId);
    if (!skill) return;

    RatingModule.render(skill);
    document.getElementById('evalOverlay').classList.add('visible');
  },

  addToCompare(skillId) {
    if (this.selectedForCompare.includes(skillId)) {
      this.selectedForCompare = this.selectedForCompare.filter(id => id !== skillId);
    } else {
      if (this.selectedForCompare.length >= 2) {
        this.selectedForCompare.shift();
      }
      this.selectedForCompare.push(skillId);
    }
    this.updateCompareBar();
    this.renderSkills();
  },

  updateCompareBar() {
    const bar = document.getElementById('compareBar');
    const slotA = document.getElementById('compareSlotA').querySelector('.name');
    const slotB = document.getElementById('compareSlotB').querySelector('.name');
    const btn = document.getElementById('compareBtn');

    if (this.selectedForCompare.length === 0) {
      bar.classList.remove('visible');
      return;
    }

    bar.classList.add('visible');
    const skillA = SKILLS.find(s => s.id === this.selectedForCompare[0]);
    slotA.textContent = skillA ? skillA.name : '—';

    if (this.selectedForCompare.length >= 2) {
      const skillB = SKILLS.find(s => s.id === this.selectedForCompare[1]);
      slotB.textContent = skillB ? skillB.name : '—';
      btn.disabled = false;
      btn.style.opacity = '1';
    } else {
      slotB.textContent = 'Select another...';
      btn.disabled = true;
      btn.style.opacity = '0.5';
    }
  },

  openComparison() {
    if (this.selectedForCompare.length !== 2) return;

    const skillA = SKILLS.find(s => s.id === this.selectedForCompare[0]);
    const skillB = SKILLS.find(s => s.id === this.selectedForCompare[1]);
    if (!skillA || !skillB) return;

    ComparisonModule.render(skillA, skillB);
    document.getElementById('compareOverlay').classList.add('visible');
  },
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => App.init());
