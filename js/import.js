/**
 * Import Module — Skill Upload, Scan Local, GitHub Import, Manual Entry
 * Handles all methods of bringing user skills into the SkillScope catalog.
 */

const ImportModule = {
  // ── Initialization ──

  init() {
    this.bindDropZone();
    this.bindButtons();
    this.bindManualForm();
  },

  // ── Event Binding ──

  bindDropZone() {
    const zone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    if (!zone || !fileInput) return;

    // Drag events
    ['dragenter', 'dragover'].forEach(evt => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(evt => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove('drag-over');
      });
    });

    zone.addEventListener('drop', (e) => {
      const files = e.dataTransfer.files;
      this.handleFileUpload(files);
    });

    // Click to browse
    zone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      this.handleFileUpload(e.target.files);
      fileInput.value = '';
    });
  },

  bindButtons() {
    const scanBtn = document.getElementById('scanLocalBtn');
    const githubBtn = document.getElementById('githubImportBtn');
    const manualBtn = document.getElementById('manualAddBtn');

    if (scanBtn) scanBtn.addEventListener('click', () => this.scanLocalSkills());
    if (githubBtn) githubBtn.addEventListener('click', () => {
      const input = document.getElementById('githubUrlInput');
      if (input && input.value.trim()) {
        this.importFromGitHub(input.value.trim());
      } else {
        this.showToast('Please enter a GitHub repository URL.', 'error');
      }
    });
    if (manualBtn) manualBtn.addEventListener('click', () => this.openManualForm());
  },

  bindManualForm() {
    const closeBtn = document.getElementById('manualFormClose');
    const overlay = document.getElementById('manualFormOverlay');
    const form = document.getElementById('manualSkillForm');

    if (closeBtn) closeBtn.addEventListener('click', () => overlay.classList.remove('visible'));
    if (overlay) overlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) overlay.classList.remove('visible');
    });
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitManualForm();
    });

    // ESC to close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay) overlay.classList.remove('visible');
    });
  },

  // ── 1. File Upload (JSON) ──

  async handleFileUpload(files) {
    let totalAdded = 0;
    let errors = [];

    for (const file of files) {
      if (!file.name.endsWith('.json')) {
        errors.push(`${file.name}: Only .json files are supported`);
        continue;
      }

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        // Support single skill object or array
        const skills = Array.isArray(data) ? data : [data];

        for (const raw of skills) {
          const result = this.validateSkill(raw);
          if (result.valid) {
            this.addSkillToCatalog(result.skill);
            totalAdded++;
          } else {
            errors.push(`${raw.name || raw.id || 'Unknown'}: ${result.errors.join(', ')}`);
          }
        }
      } catch (err) {
        errors.push(`${file.name}: Invalid JSON — ${err.message}`);
      }
    }

    if (totalAdded > 0) {
      this.showToast(`✅ Added ${totalAdded} skill${totalAdded > 1 ? 's' : ''} to catalog!`, 'success');
    }
    if (errors.length > 0) {
      this.showToast(`⚠️ ${errors.length} error${errors.length > 1 ? 's' : ''}: ${errors[0]}${errors.length > 1 ? ' (and more)' : ''}`, 'error');
    }
  },

  // ── 2. Scan Local Skills ──

  async scanLocalSkills() {
    // Check for File System Access API
    if ('showDirectoryPicker' in window) {
      try {
        this.showToast('📂 Select a folder containing skill files...', 'info');
        const dirHandle = await window.showDirectoryPicker({ mode: 'read' });
        const results = await this.scanDirectory(dirHandle);

        if (results.added > 0) {
          this.showToast(`✅ Scan complete! Found and added ${results.added} skill${results.added > 1 ? 's' : ''}.`, 'success');
        } else {
          this.showToast('No valid skill files found. Look for skill.json or SKILL.md files.', 'info');
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          this.showToast(`Scan failed: ${err.message}`, 'error');
        }
      }
    } else {
      // Fallback: use hidden directory input
      this.showToast('📂 Your browser has limited folder support. Select skill files from the picker.', 'info');
      const fallbackInput = document.getElementById('dirFallbackInput');
      if (fallbackInput) {
        fallbackInput.click();
        fallbackInput.onchange = async (e) => {
          await this.handleFallbackDirScan(e.target.files);
          fallbackInput.value = '';
        };
      }
    }
  },

  async scanDirectory(dirHandle, depth = 0) {
    let added = 0;
    if (depth > 5) return { added }; // Max recursion depth

    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file') {
        const name = entry.name.toLowerCase();
        if (name === 'skill.json') {
          try {
            const file = await entry.getFile();
            const text = await file.text();
            const data = JSON.parse(text);
            const skills = Array.isArray(data) ? data : [data];
            for (const raw of skills) {
              const result = this.validateSkill(raw);
              if (result.valid) {
                this.addSkillToCatalog(result.skill);
                added++;
              }
            }
          } catch (e) { /* skip invalid files */ }
        } else if (name === 'skill.md') {
          try {
            const file = await entry.getFile();
            const text = await file.text();
            const parsed = this.parseSkillMd(text);
            if (parsed) {
              const result = this.validateSkill(parsed);
              if (result.valid) {
                this.addSkillToCatalog(result.skill);
                added++;
              }
            }
          } catch (e) { /* skip invalid files */ }
        }
      } else if (entry.kind === 'directory') {
        const sub = await this.scanDirectory(entry, depth + 1);
        added += sub.added;
      }
    }

    return { added };
  },

  async handleFallbackDirScan(files) {
    let added = 0;

    for (const file of files) {
      const name = file.name.toLowerCase();
      if (name === 'skill.json') {
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          const skills = Array.isArray(data) ? data : [data];
          for (const raw of skills) {
            const result = this.validateSkill(raw);
            if (result.valid) {
              this.addSkillToCatalog(result.skill);
              added++;
            }
          }
        } catch (e) { /* skip */ }
      } else if (name === 'skill.md') {
        try {
          const text = await file.text();
          const parsed = this.parseSkillMd(text);
          if (parsed) {
            const result = this.validateSkill(parsed);
            if (result.valid) {
              this.addSkillToCatalog(result.skill);
              added++;
            }
          }
        } catch (e) { /* skip */ }
      }
    }

    if (added > 0) {
      this.showToast(`✅ Found and added ${added} skill${added > 1 ? 's' : ''}.`, 'success');
    } else {
      this.showToast('No valid skill files found in selected folder.', 'info');
    }
  },

  // ── 3. GitHub URL Import ──

  async importFromGitHub(url) {
    const githubBtn = document.getElementById('githubImportBtn');
    if (githubBtn) {
      githubBtn.disabled = true;
      githubBtn.textContent = 'Loading...';
    }

    try {
      // Parse the URL to extract owner/repo
      const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
      if (!match) {
        throw new Error('Invalid GitHub URL. Expected format: https://github.com/owner/repo');
      }

      const [, owner, repo] = match;
      const cleanRepo = repo.replace(/\.git$/, '');

      // Try skill.json first, then SKILL.md
      let skillData = null;

      try {
        const jsonUrl = `https://raw.githubusercontent.com/${owner}/${cleanRepo}/main/skill.json`;
        const resp = await fetch(jsonUrl);
        if (resp.ok) {
          const data = await resp.json();
          skillData = Array.isArray(data) ? data : [data];
        }
      } catch (e) { /* try next */ }

      if (!skillData) {
        try {
          const mdUrl = `https://raw.githubusercontent.com/${owner}/${cleanRepo}/main/SKILL.md`;
          const resp = await fetch(mdUrl);
          if (resp.ok) {
            const text = await resp.text();
            const parsed = this.parseSkillMd(text);
            if (parsed) skillData = [parsed];
          }
        } catch (e) { /* try next */ }
      }

      // Also try master branch
      if (!skillData) {
        try {
          const jsonUrl = `https://raw.githubusercontent.com/${owner}/${cleanRepo}/master/skill.json`;
          const resp = await fetch(jsonUrl);
          if (resp.ok) {
            const data = await resp.json();
            skillData = Array.isArray(data) ? data : [data];
          }
        } catch (e) { /* nothing */ }
      }

      if (!skillData || skillData.length === 0) {
        throw new Error('No skill.json or SKILL.md found in the repository root.');
      }

      let added = 0;
      for (const raw of skillData) {
        const result = this.validateSkill(raw);
        if (result.valid) {
          result.skill.sourceUrl = url;
          this.addSkillToCatalog(result.skill);
          added++;
        }
      }

      if (added > 0) {
        this.showToast(`✅ Imported ${added} skill${added > 1 ? 's' : ''} from GitHub!`, 'success');
        document.getElementById('githubUrlInput').value = '';
      } else {
        this.showToast('Skill file found but data was invalid.', 'error');
      }
    } catch (err) {
      this.showToast(`GitHub import failed: ${err.message}`, 'error');
    } finally {
      if (githubBtn) {
        githubBtn.disabled = false;
        githubBtn.textContent = 'Import';
      }
    }
  },

  // ── 4. Manual Form Entry ──

  openManualForm() {
    const overlay = document.getElementById('manualFormOverlay');
    if (overlay) overlay.classList.add('visible');
  },

  submitManualForm() {
    const form = document.getElementById('manualSkillForm');
    const formData = new FormData(form);

    const raw = {
      id: formData.get('skillId') || 'user-' + Date.now(),
      name: formData.get('skillName'),
      description: formData.get('skillDesc'),
      author: formData.get('skillAuthor') || 'User',
      category: formData.get('skillCategory'),
      tags: (formData.get('skillTags') || '').split(',').map(t => t.trim()).filter(Boolean),
      tier: formData.get('skillTier') || 'free',
      price: formData.get('skillPrice') || null,
      purchaseUrl: formData.get('skillPurchaseUrl') || null,
      trustTier: formData.get('skillTrustTier') || 'unknown',
      qualityScore: parseInt(formData.get('skillScore')) || 50,
      scoreBreakdown: {
        quality: parseInt(formData.get('scoreQuality')) || 50,
        popularity: parseInt(formData.get('scorePopularity')) || 50,
        maintenance: parseInt(formData.get('scoreMaintenance')) || 50,
        security: parseInt(formData.get('scoreSecurity')) || 50,
        documentation: parseInt(formData.get('scoreDocumentation')) || 50,
      },
      features: (formData.get('skillFeatures') || '').split(',').map(f => f.trim()).filter(Boolean),
      pros: (formData.get('skillPros') || '').split(',').map(p => p.trim()).filter(Boolean),
      cons: (formData.get('skillCons') || '').split(',').map(c => c.trim()).filter(Boolean),
      userReviews: [],
    };

    const result = this.validateSkill(raw);
    if (result.valid) {
      this.addSkillToCatalog(result.skill);
      this.showToast(`✅ "${result.skill.name}" added to catalog!`, 'success');
      document.getElementById('manualFormOverlay').classList.remove('visible');
      form.reset();
    } else {
      this.showToast(`Validation failed: ${result.errors.join(', ')}`, 'error');
    }
  },

  // ── Shared Helpers ──

  /**
   * Validate a raw skill object and fill defaults
   */
  validateSkill(data) {
    const errors = [];

    if (!data || typeof data !== 'object') {
      return { valid: false, errors: ['Not a valid object'], skill: null };
    }

    // Required fields
    if (!data.name || typeof data.name !== 'string') errors.push('Missing "name"');
    if (!data.category || typeof data.category !== 'string') errors.push('Missing "category"');

    // Validate category exists
    if (data.category && !CATEGORIES.find(c => c.id === data.category)) {
      errors.push(`Unknown category "${data.category}". Valid: ${CATEGORIES.map(c => c.id).join(', ')}`);
    }

    if (errors.length > 0) {
      return { valid: false, errors, skill: null };
    }

    // Check for duplicate ID
    const id = data.id || 'user-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    if (SKILLS.find(s => s.id === id)) {
      return { valid: false, errors: [`Skill with ID "${id}" already exists`], skill: null };
    }

    // Build skill with defaults
    const skill = {
      id,
      name: data.name,
      description: data.description || 'No description provided.',
      author: data.author || 'User',
      category: data.category,
      tags: Array.isArray(data.tags) ? data.tags : [],
      tier: data.tier === 'premium' ? 'premium' : 'free',
      price: data.price || null,
      purchaseUrl: data.purchaseUrl || null,
      trustTier: ['verified', 'community', 'experimental', 'unknown'].includes(data.trustTier) ? data.trustTier : 'unknown',
      qualityScore: Math.max(0, Math.min(100, parseInt(data.qualityScore) || 50)),
      scoreBreakdown: {
        quality: Math.max(0, Math.min(100, parseInt(data.scoreBreakdown?.quality) || 50)),
        popularity: Math.max(0, Math.min(100, parseInt(data.scoreBreakdown?.popularity) || 50)),
        maintenance: Math.max(0, Math.min(100, parseInt(data.scoreBreakdown?.maintenance) || 50)),
        security: Math.max(0, Math.min(100, parseInt(data.scoreBreakdown?.security) || 50)),
        documentation: Math.max(0, Math.min(100, parseInt(data.scoreBreakdown?.documentation) || 50)),
      },
      features: Array.isArray(data.features) ? data.features : [],
      pros: Array.isArray(data.pros) ? data.pros : [],
      cons: Array.isArray(data.cons) ? data.cons : [],
      userReviews: Array.isArray(data.userReviews) ? data.userReviews : [],
      userAdded: true,
      sourceUrl: data.sourceUrl || null,
    };

    // Add computed fields
    addComputedFields(skill);

    return { valid: true, errors: [], skill };
  },

  /**
   * Add a validated skill to the global SKILLS array and re-render
   */
  addSkillToCatalog(skill) {
    SKILLS.push(skill);
    // Update the cached skill map so evaluate/compare can find this skill
    if (App._skillMap) App._skillMap.set(skill.id, skill);
    App.renderSkills();
    App.renderPremiumShowcase();
    this.updateImportedCount();
    this.updateHeroBadge();
  },

  /**
   * Update the imported skills counter badge
   */
  updateImportedCount() {
    const badge = document.getElementById('importedCount');
    const count = SKILLS.filter(s => s.userAdded).length;
    if (badge) {
      badge.textContent = count;
      badge.closest('.imported-count-badge').style.display = count > 0 ? 'inline-flex' : 'none';
    }
  },

  /**
   * Update the hero badge with dynamic counts
   */
  updateHeroBadge() {
    const badge = document.querySelector('.hero-badge');
    if (badge) {
      const userCount = SKILLS.filter(s => s.userAdded).length;
      const builtIn = SKILLS.length - userCount;
      badge.innerHTML = `<span class="dot"></span>${SKILLS.length} skills indexed · ${CATEGORIES.length} categories${userCount > 0 ? ` · ${userCount} imported` : ''}`;
    }
  },

  /**
   * Parse SKILL.md with YAML frontmatter
   * Expected format:
   * ---
   * name: My Skill
   * category: code
   * qualityScore: 85
   * ...
   * ---
   * Description text here
   */
  parseSkillMd(content) {
    const match = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)/);
    if (!match) return null;

    const yamlBlock = match[1];
    const description = match[2].trim();

    // Simple YAML parser for flat and simple nested structures
    const data = {};
    let currentKey = null;
    let listItems = [];

    for (const line of yamlBlock.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;

      // List item
      if (trimmed.startsWith('- ')) {
        if (currentKey) {
          listItems.push(trimmed.slice(2).trim());
        }
        continue;
      }

      // Save previous list
      if (currentKey && listItems.length > 0) {
        data[currentKey] = listItems;
        listItems = [];
        currentKey = null;
      }

      // Key-value pair
      const kvMatch = trimmed.match(/^(\w+)\s*:\s*(.*)/);
      if (kvMatch) {
        const key = kvMatch[1];
        const value = kvMatch[2].trim();

        if (value === '' || value === '|') {
          // Next lines are a list or block
          currentKey = key;
        } else {
          // Parse inline value
          data[key] = this.parseYamlValue(value);
        }
      }
    }

    // Save trailing list
    if (currentKey && listItems.length > 0) {
      data[currentKey] = listItems;
    }

    // Add description from body
    if (description && !data.description) {
      data.description = description;
    }

    // Handle scoreBreakdown if individual scores are at root level
    if (!data.scoreBreakdown && (data.quality || data.popularity || data.maintenance || data.security || data.documentation)) {
      data.scoreBreakdown = {
        quality: parseInt(data.quality) || 50,
        popularity: parseInt(data.popularity) || 50,
        maintenance: parseInt(data.maintenance) || 50,
        security: parseInt(data.security) || 50,
        documentation: parseInt(data.documentation) || 50,
      };
    }

    return data;
  },

  parseYamlValue(val) {
    // Remove surrounding quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      return val.slice(1, -1);
    }
    // Boolean
    if (val === 'true') return true;
    if (val === 'false') return false;
    if (val === 'null') return null;
    // Number
    if (/^\d+(\.\d+)?$/.test(val)) return parseFloat(val);
    // Inline array [a, b, c]
    if (val.startsWith('[') && val.endsWith(']')) {
      return val.slice(1, -1).split(',').map(v => this.parseYamlValue(v.trim()));
    }
    return val;
  },

  /**
   * Show a toast notification
   */
  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => toast.classList.add('visible'));

    // Auto-dismiss
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 400);
    }, 5000);
  },
};
