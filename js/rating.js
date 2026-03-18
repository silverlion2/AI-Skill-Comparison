/**
 * Rating Module — Individual Skill Evaluation
 * Renders detailed evaluation panel with scores, radar chart, pros/cons, reviews
 */

const RatingModule = {
  /**
   * Render the full evaluation panel for a skill
   */
  render(skill) {
    const container = document.getElementById('evalContent');
    const stars = this.renderStars(skill.starRating);
    const gradeColor = this.getGradeColor(skill.letterGrade);

    container.innerHTML = `
      <div class="eval-header">
        <div class="eval-score-big">
          <div class="eval-score-number" style="color: ${gradeColor}">${skill.qualityScore}</div>
          <div class="eval-score-label">Quality Score</div>
          <div class="eval-grade-big grade-${skill.letterGrade}" style="color: ${gradeColor}; background: ${gradeColor}22">${skill.letterGrade}</div>
        </div>
        <div class="eval-info">
          <h2>${skill.name}</h2>
          <div class="eval-author">by ${skill.author}</div>
          <div class="eval-stars">${stars}</div>
          <div class="eval-desc">${skill.description}</div>
          <div class="eval-badges">
            ${skill.tier === 'premium'
              ? `<span class="badge badge-premium">⭐ Premium ${skill.price}</span>`
              : '<span class="badge badge-free">Free</span>'}
            <span class="badge badge-tier badge-tier-${skill.trustTier}">${TRUST_TIER_LABELS[skill.trustTier].icon} ${TRUST_TIER_LABELS[skill.trustTier].label}</span>
            <span class="eval-verdict" style="background: ${skill.verdict.color}22; color: ${skill.verdict.color}; border: 1px solid ${skill.verdict.color}33">
              ${skill.verdict.text}
            </span>
          </div>
        </div>
      </div>

      <!-- Score Breakdown -->
      <div class="eval-section">
        <div class="eval-section-title">📊 Score Breakdown</div>
        <div class="score-bars" id="scoreBars">
          ${this.renderScoreBars(skill.scoreBreakdown)}
        </div>
      </div>

      <!-- Radar Chart -->
      <div class="eval-section">
        <div class="eval-section-title">🎯 Skill Profile</div>
        <div class="radar-container">
          <canvas class="radar-canvas" id="radarChart" width="300" height="300"></canvas>
        </div>
      </div>

      <!-- Features -->
      <div class="eval-section">
        <div class="eval-section-title">✨ Features</div>
        <div class="features-grid">
          ${skill.features.map(f => `<span class="feature-tag">${f}</span>`).join('')}
        </div>
      </div>

      <!-- Pros & Cons -->
      <div class="eval-section">
        <div class="eval-section-title">⚖️ Pros & Cons</div>
        <div class="pros-cons">
          <div>
            <ul class="pros-list">
              ${skill.pros.map(p => `<li><span class="icon">✓</span> ${p}</li>`).join('')}
            </ul>
          </div>
          <div>
            <ul class="cons-list">
              ${skill.cons.map(c => `<li><span class="icon">✗</span> ${c}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <!-- User Reviews -->
      <div class="eval-section">
        <div class="eval-section-title">💬 User Reviews (${skill.userReviews.length})</div>
        <div class="reviews-list">
          ${skill.userReviews.map(r => this.renderReview(r)).join('')}
        </div>
      </div>

      <!-- Premium Upsell (if free skill) -->
      ${this.renderUpsell(skill)}

      <!-- Action Buttons -->
      <div style="display: flex; gap: 0.75rem; margin-top: 1.5rem; justify-content: center; flex-wrap: wrap;">
        ${skill.tier === 'premium'
          ? `<a href="${skill.purchaseUrl}" class="btn btn-premium btn-lg">⭐ Purchase ${skill.price}</a>`
          : ''}
        <button class="btn btn-outline btn-lg" onclick="App.addToCompare('${skill.id}'); document.getElementById('evalOverlay').classList.remove('visible');">
          📊 Add to Compare
        </button>
      </div>
    `;

    // Animate score bars after render
    requestAnimationFrame(() => {
      setTimeout(() => this.animateScoreBars(skill.scoreBreakdown), 100);
      this.drawRadarChart(skill.scoreBreakdown);
    });
  },

  renderStars(rating) {
    const full = Math.floor(rating);
    const hasHalf = rating - full >= 0.5;
    let html = '';
    for (let i = 0; i < 5; i++) {
      if (i < full) html += '★';
      else if (i === full && hasHalf) html += '★';
      else html += '☆';
    }
    return `${html} <span style="color: var(--text-muted); font-size: 0.8em;">${rating.toFixed(1)}</span>`;
  },

  getGradeColor(grade) {
    const colors = { A: '#10b981', B: '#3b82f6', C: '#f59e0b', D: '#f97316', F: '#ef4444' };
    return colors[grade] || '#6b7280';
  },

  getBarColor(score) {
    if (score >= 85) return '#10b981';
    if (score >= 70) return '#3b82f6';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  },

  renderScoreBars(breakdown) {
    const dimensions = [
      { key: 'quality', label: 'Quality' },
      { key: 'popularity', label: 'Popularity' },
      { key: 'maintenance', label: 'Maintenance' },
      { key: 'security', label: 'Security' },
      { key: 'documentation', label: 'Documentation' },
    ];

    return dimensions.map(d => `
      <div class="score-bar-row">
        <div class="score-bar-label">${d.label}</div>
        <div class="score-bar-track">
          <div class="score-bar-fill" data-score="${breakdown[d.key]}" style="background: ${this.getBarColor(breakdown[d.key])}; width: 0%;"></div>
        </div>
        <div class="score-bar-value" style="color: ${this.getBarColor(breakdown[d.key])}">${breakdown[d.key]}</div>
      </div>
    `).join('');
  },

  animateScoreBars(breakdown) {
    document.querySelectorAll('#scoreBars .score-bar-fill').forEach(el => {
      const score = el.dataset.score;
      el.style.width = score + '%';
    });
  },

  renderReview(review) {
    const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
    return `
      <div class="review-card">
        <div class="review-header">
          <span class="review-author">${review.author}</span>
          <span class="review-date">${review.date}</span>
        </div>
        <div class="review-stars">${stars}</div>
        <div class="review-comment">${review.comment}</div>
      </div>
    `;
  },

  renderUpsell(skill) {
    if (skill.tier === 'premium') return '';

    // Find a premium skill in the same category
    const premiumAlt = SKILLS.find(s => s.category === skill.category && s.tier === 'premium');
    if (!premiumAlt) return '';

    return `
      <div class="upsell-card">
        <h3>⭐ Premium Alternative Available</h3>
        <p><strong>${premiumAlt.name}</strong> scores ${premiumAlt.qualityScore}/100 (Grade ${premiumAlt.letterGrade}) with ${premiumAlt.features.length} features vs ${skill.features.length} in this free skill.</p>
        <a href="${premiumAlt.purchaseUrl}" class="btn btn-premium btn-lg">View ${premiumAlt.name} — ${premiumAlt.price}</a>
      </div>
    `;
  },

  /**
   * Draw radar chart on canvas
   */
  drawRadarChart(breakdown) {
    const canvas = document.getElementById('radarChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const maxR = Math.min(W, H) / 2 - 40;

    ctx.clearRect(0, 0, W, H);

    const labels = ['Quality', 'Popularity', 'Maintenance', 'Security', 'Documentation'];
    const values = [breakdown.quality, breakdown.popularity, breakdown.maintenance, breakdown.security, breakdown.documentation];
    const n = labels.length;
    const angleStep = (2 * Math.PI) / n;
    const startAngle = -Math.PI / 2;

    // Draw grid rings
    for (let ring = 1; ring <= 4; ring++) {
      const r = (ring / 4) * maxR;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = startAngle + i * angleStep;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw axis lines
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + maxR * Math.cos(angle), cy + maxR * Math.sin(angle));
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw data polygon
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const angle = startAngle + idx * angleStep;
      const r = (values[idx] / 100) * maxR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    // Fill with gradient
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    gradient.addColorStop(0, 'rgba(124, 58, 237, 0.3)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = 'rgba(124, 58, 237, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw data points
    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const r = (values[i] / 100) * maxR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);

      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = '#7c3aed';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Draw labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillStyle = '#9898b8';

    for (let i = 0; i < n; i++) {
      const angle = startAngle + i * angleStep;
      const labelR = maxR + 22;
      const x = cx + labelR * Math.cos(angle);
      const y = cy + labelR * Math.sin(angle);
      ctx.fillText(labels[i], x, y);
    }
  },
};
