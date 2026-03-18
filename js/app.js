/**
 * App Controller — Main application logic
 * Handles rendering, search, filters, navigation, and interaction routing
 */

const App = {
  selectedForCompare: [],
  activeCategory: null,
  activeFilter: 'all',
  searchQuery: '',

  // Cached DOM refs (populated in init)
  _dom: {},
  // Skill lookup map for O(1) access
  _skillMap: null,
  // Category lookup map
  _categoryMap: null,
  // Scroll rAF guard
  _scrollTicking: false,

  // ── Utility: Debounce ──
  _debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  init() {
    // Cache DOM references
    this._dom = {
      categoriesGrid: document.getElementById('categoriesGrid'),
      skillsGrid: document.getElementById('skillsGrid'),
      emptyState: document.getElementById('emptyState'),
      premiumGrid: document.getElementById('premiumGrid'),
      searchBar: document.getElementById('searchBar'),
      filterBar: document.getElementById('filterBar'),
      compareBar: document.getElementById('compareBar'),
      compareSlotA: document.getElementById('compareSlotA'),
      compareSlotB: document.getElementById('compareSlotB'),
      compareBtn: document.getElementById('compareBtn'),
      evalOverlay: document.getElementById('evalOverlay'),
      compareOverlay: document.getElementById('compareOverlay'),
      navbar: document.getElementById('navbar'),
      navLinks: document.getElementById('navLinks'),
    };

    // Build lookup maps
    this._skillMap = new Map(SKILLS.map(s => [s.id, s]));
    this._categoryMap = new Map(CATEGORIES.map(c => [c.id, c]));

    this.renderCategories();
    this.renderSkills();
    this.renderPremiumShowcase();
    this.bindEvents();
    this.bindKeyboard();
    ImportModule.init();
  },

  // ── Rendering ──

  renderCategories() {
    const grid = this._dom.categoriesGrid;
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
    const grid = this._dom.skillsGrid;
    const emptyState = this._dom.emptyState;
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
            ${skill.userAdded ? '<span class="badge badge-user-added">📥 User Added</span>' : ''}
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
    const grid = this._dom.premiumGrid;
    const premiumSkills = SKILLS.filter(s => s.tier === 'premium').sort((a, b) => b.qualityScore - a.qualityScore).slice(0, 6);

    grid.innerHTML = premiumSkills.map(skill => `
      <div class="premium-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
          <div>
            <div class="premium-card-title">${skill.name}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">by ${skill.author} · ${this._categoryMap.get(skill.category)?.name}</div>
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
        this._categoryMap.get(s.category)?.name.toLowerCase().includes(q)
      );
    }

    return filtered;
  },

  // ── Event Handlers ──

  bindEvents() {
    // Search (debounced)
    const debouncedSearch = this._debounce((value) => {
      this.searchQuery = value;
      this.renderSkills();
    }, 200);

    this._dom.searchBar.addEventListener('input', (e) => {
      debouncedSearch(e.target.value);
    });

    // Filter pills
    this._dom.filterBar.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;

      document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      this.activeFilter = pill.dataset.filter;
      this.renderSkills();
    });

    // Category cards
    this._dom.categoriesGrid.addEventListener('click', (e) => {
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
    this._dom.compareBtn.addEventListener('click', () => {
      if (this.selectedForCompare.length === 2) {
        this.openComparison();
      }
    });

    // Close evaluation
    document.getElementById('evalClose').addEventListener('click', () => {
      this._dom.evalOverlay.classList.remove('visible');
    });

    this._dom.evalOverlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        this._dom.evalOverlay.classList.remove('visible');
      }
    });

    // Close comparison
    document.getElementById('compareClose').addEventListener('click', () => {
      this._dom.compareOverlay.classList.remove('visible');
    });

    this._dom.compareOverlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        this._dom.compareOverlay.classList.remove('visible');
      }
    });

    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      this._dom.navLinks.classList.toggle('open');
    });

    // Navbar scroll effect (rAF-throttled)
    window.addEventListener('scroll', () => {
      if (!this._scrollTicking) {
        requestAnimationFrame(() => {
          if (window.scrollY > 50) {
            this._dom.navbar.style.background = 'rgba(10, 10, 26, 0.95)';
          } else {
            this._dom.navbar.style.background = 'rgba(10, 10, 26, 0.85)';
          }
          this._scrollTicking = false;
        });
        this._scrollTicking = true;
      }
    });

    // Nav links active state
    document.querySelectorAll('.navbar-links a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        document.querySelectorAll('.navbar-links a').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        this._dom.navLinks.classList.remove('open');
      });
    });
  },

  bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      // ⌘K or Ctrl+K focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        this._dom.searchBar.focus();
      }

      // Escape close overlays
      if (e.key === 'Escape') {
        this._dom.evalOverlay.classList.remove('visible');
        this._dom.compareOverlay.classList.remove('visible');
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
    const skill = this._skillMap.get(skillId);
    if (!skill) return;

    RatingModule.render(skill);
    this._dom.evalOverlay.classList.add('visible');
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
    const bar = this._dom.compareBar;
    const slotA = this._dom.compareSlotA.querySelector('.name');
    const slotB = this._dom.compareSlotB.querySelector('.name');
    const btn = this._dom.compareBtn;

    if (this.selectedForCompare.length === 0) {
      bar.classList.remove('visible');
      return;
    }

    bar.classList.add('visible');
    const skillA = this._skillMap.get(this.selectedForCompare[0]);
    slotA.textContent = skillA ? skillA.name : '—';

    if (this.selectedForCompare.length >= 2) {
      const skillB = this._skillMap.get(this.selectedForCompare[1]);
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

    const skillA = this._skillMap.get(this.selectedForCompare[0]);
    const skillB = this._skillMap.get(this.selectedForCompare[1]);
    if (!skillA || !skillB) return;

    ComparisonModule.render(skillA, skillB);
    this._dom.compareOverlay.classList.add('visible');
  },
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => App.init());
