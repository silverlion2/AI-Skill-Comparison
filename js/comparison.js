/**
 * Comparison Module — Side-by-Side Skill Comparison
 * Adapted from Skillsmith's generateDifferences + generateRecommendation patterns
 */

const ComparisonModule = {
  /**
   * Generate differences between two skills (Skillsmith pattern)
   */
  generateDifferences(skillA, skillB) {
    const differences = [];
    const bd = skillA.scoreBreakdown;
    const bdB = skillB.scoreBreakdown;

    // Quality score
    differences.push({
      field: 'Quality Score',
      a_value: skillA.qualityScore,
      b_value: skillB.qualityScore,
      winner: skillA.qualityScore > skillB.qualityScore ? 'a' : skillA.qualityScore < skillB.qualityScore ? 'b' : 'tie',
      format: 'score',
    });

    // Letter grade
    differences.push({
      field: 'Grade',
      a_value: skillA.letterGrade,
      b_value: skillB.letterGrade,
      winner: skillA.qualityScore > skillB.qualityScore ? 'a' : skillA.qualityScore < skillB.qualityScore ? 'b' : 'tie',
      format: 'text',
    });

    // Trust tier
    const trustA = TRUST_TIER_RANK[skillA.trustTier];
    const trustB = TRUST_TIER_RANK[skillB.trustTier];
    differences.push({
      field: 'Trust Tier',
      a_value: TRUST_TIER_LABELS[skillA.trustTier].label,
      b_value: TRUST_TIER_LABELS[skillB.trustTier].label,
      winner: trustA > trustB ? 'a' : trustA < trustB ? 'b' : 'tie',
      format: 'text',
    });

    // Score breakdown dimensions
    const dims = ['quality', 'popularity', 'maintenance', 'security', 'documentation'];
    const dimLabels = { quality: 'Quality', popularity: 'Popularity', maintenance: 'Maintenance', security: 'Security', documentation: 'Documentation' };

    for (const dim of dims) {
      differences.push({
        field: dimLabels[dim],
        a_value: bd[dim],
        b_value: bdB[dim],
        winner: bd[dim] > bdB[dim] ? 'a' : bd[dim] < bdB[dim] ? 'b' : 'tie',
        format: 'bar',
      });
    }

    // Features count
    differences.push({
      field: 'Features',
      a_value: skillA.features.length,
      b_value: skillB.features.length,
      winner: skillA.features.length > skillB.features.length ? 'a' : skillA.features.length < skillB.features.length ? 'b' : 'tie',
      format: 'count',
    });

    // Tier
    differences.push({
      field: 'Pricing',
      a_value: skillA.tier === 'premium' ? skillA.price : 'Free',
      b_value: skillB.tier === 'premium' ? skillB.price : 'Free',
      winner: 'tie',
      format: 'text',
    });

    return differences;
  },

  /**
   * Generate recommendation (Skillsmith weighted scoring pattern)
   */
  generateRecommendation(skillA, skillB, differences) {
    let aWins = 0;
    let bWins = 0;
    let ties = 0;

    for (const diff of differences) {
      if (diff.winner === 'a') aWins++;
      else if (diff.winner === 'b') bWins++;
      else ties++;
    }

    // Weighted bonuses (from Skillsmith)
    const trustA = TRUST_TIER_RANK[skillA.trustTier];
    const trustB = TRUST_TIER_RANK[skillB.trustTier];
    if (trustA === 4) aWins += 2;
    if (trustB === 4) bWins += 2;
    if (skillA.qualityScore > skillB.qualityScore + 5) aWins += 1;
    if (skillB.qualityScore > skillA.qualityScore + 5) bWins += 1;

    let winner, recommendation;

    if (aWins > bWins + 1) {
      winner = 'a';
      const reasons = [];
      if (skillA.qualityScore > skillB.qualityScore) reasons.push(`higher quality score (${skillA.qualityScore} vs ${skillB.qualityScore})`);
      if (trustA > trustB) reasons.push(`better trust tier (${TRUST_TIER_LABELS[skillA.trustTier].label})`);
      if (skillA.features.length > skillB.features.length) reasons.push(`more features (${skillA.features.length} vs ${skillB.features.length})`);
      recommendation = `${skillA.name} is recommended. It has ${reasons.length > 0 ? reasons.join(', ') + '.' : 'better overall metrics.'}`;
      if (skillB.tier === 'free' && skillA.tier === 'premium') {
        recommendation += ` Note: ${skillB.name} is free, while ${skillA.name} costs ${skillA.price}.`;
      }
    } else if (bWins > aWins + 1) {
      winner = 'b';
      const reasons = [];
      if (skillB.qualityScore > skillA.qualityScore) reasons.push(`higher quality score (${skillB.qualityScore} vs ${skillA.qualityScore})`);
      if (trustB > trustA) reasons.push(`better trust tier (${TRUST_TIER_LABELS[skillB.trustTier].label})`);
      if (skillB.features.length > skillA.features.length) reasons.push(`more features (${skillB.features.length} vs ${skillA.features.length})`);
      recommendation = `${skillB.name} is recommended. It has ${reasons.length > 0 ? reasons.join(', ') + '.' : 'better overall metrics.'}`;
      if (skillA.tier === 'free' && skillB.tier === 'premium') {
        recommendation += ` Note: ${skillA.name} is free, while ${skillB.name} costs ${skillB.price}.`;
      }
    } else {
      winner = 'tie';
      recommendation = `Both skills are comparable. ${skillA.name} and ${skillB.name} each have their strengths. Consider your specific needs and budget when choosing.`;
    }

    return { winner, recommendation, aWins, bWins, ties };
  },

  /**
   * Render the comparison panel
   */
  render(skillA, skillB) {
    const container = document.getElementById('compareContent');
    const differences = this.generateDifferences(skillA, skillB);
    const { winner, recommendation, aWins, bWins, ties } = this.generateRecommendation(skillA, skillB, differences);

    const winnerName = winner === 'a' ? skillA.name : winner === 'b' ? skillB.name : 'Tie';
    const winnerColor = winner === 'tie' ? '#f59e0b' : '#10b981';

    container.innerHTML = `
      <!-- Header -->
      <div class="compare-header">
        <div class="compare-skill-header" style="${winner === 'a' ? 'border-color: var(--tier-verified);' : ''}">
          <h3>${skillA.name}</h3>
          <div class="score" style="color: ${RatingModule.getGradeColor(skillA.letterGrade)}">${skillA.qualityScore}</div>
          <div style="display: flex; gap: 0.4rem; justify-content: center; flex-wrap: wrap;">
            ${skillA.tier === 'premium' ? '<span class="badge badge-premium">Premium</span>' : '<span class="badge badge-free">Free</span>'}
            <span class="badge badge-tier badge-tier-${skillA.trustTier}">${TRUST_TIER_LABELS[skillA.trustTier].label}</span>
          </div>
        </div>
        <div class="compare-vs">VS</div>
        <div class="compare-skill-header" style="${winner === 'b' ? 'border-color: var(--tier-verified);' : ''}">
          <h3>${skillB.name}</h3>
          <div class="score" style="color: ${RatingModule.getGradeColor(skillB.letterGrade)}">${skillB.qualityScore}</div>
          <div style="display: flex; gap: 0.4rem; justify-content: center; flex-wrap: wrap;">
            ${skillB.tier === 'premium' ? '<span class="badge badge-premium">Premium</span>' : '<span class="badge badge-free">Free</span>'}
            <span class="badge badge-tier badge-tier-${skillB.trustTier}">${TRUST_TIER_LABELS[skillB.trustTier].label}</span>
          </div>
        </div>
      </div>

      <!-- Comparison Table -->
      <table class="compare-table">
        <thead>
          <tr>
            <th>Metric</th>
            <th>${skillA.name}</th>
            <th>${skillB.name}</th>
          </tr>
        </thead>
        <tbody>
          ${differences.map(d => this.renderDiffRow(d)).join('')}
        </tbody>
      </table>

      <!-- Feature Comparison -->
      <div class="eval-section" style="margin-top: 2rem;">
        <div class="eval-section-title">✨ Feature Comparison</div>
        <table class="compare-table">
          <thead>
            <tr>
              <th>Feature</th>
              <th>${skillA.name}</th>
              <th>${skillB.name}</th>
            </tr>
          </thead>
          <tbody>
            ${this.renderFeatureComparison(skillA, skillB)}
          </tbody>
        </table>
      </div>

      <!-- Verdict -->
      <div class="verdict-section">
        <h3>🏆 Verdict</h3>
        <div class="verdict-winner" style="color: ${winnerColor}">
          ${winner === 'tie' ? '🤝 It\'s a Tie!' : `👑 ${winnerName} Wins!`}
        </div>
        <div class="verdict-tally">
          <div class="tally-item">
            <div class="tally-count" style="color: ${winner === 'a' ? '#10b981' : 'var(--text-secondary)'}">${aWins}</div>
            <div class="tally-label">${skillA.name} wins</div>
          </div>
          <div class="tally-item">
            <div class="tally-count" style="color: #f59e0b">${ties}</div>
            <div class="tally-label">Ties</div>
          </div>
          <div class="tally-item">
            <div class="tally-count" style="color: ${winner === 'b' ? '#10b981' : 'var(--text-secondary)'}">${bWins}</div>
            <div class="tally-label">${skillB.name} wins</div>
          </div>
        </div>
        <div class="verdict-reason">${recommendation}</div>
      </div>

      <!-- Premium CTA -->
      ${this.renderCompareCTA(skillA, skillB)}
    `;

    // Animate comparison bars
    requestAnimationFrame(() => {
      setTimeout(() => {
        document.querySelectorAll('#compareContent .compare-bar-fill').forEach(el => {
          el.style.width = el.dataset.score + '%';
        });
      }, 200);
    });
  },

  renderDiffRow(diff) {
    const aClass = diff.winner === 'a' ? 'winner' : diff.winner === 'b' ? 'loser' : '';
    const bClass = diff.winner === 'b' ? 'winner' : diff.winner === 'a' ? 'loser' : '';

    let aCell, bCell;

    if (diff.format === 'bar') {
      const colorA = RatingModule.getBarColor(diff.a_value);
      const colorB = RatingModule.getBarColor(diff.b_value);
      aCell = `<div class="compare-score-bar">
        <div class="compare-bar-track"><div class="compare-bar-fill" data-score="${diff.a_value}" style="background: ${colorA}; width: 0%;"></div></div>
        <div class="compare-bar-value" style="color: ${colorA}">${diff.a_value}</div>
      </div>`;
      bCell = `<div class="compare-score-bar">
        <div class="compare-bar-track"><div class="compare-bar-fill" data-score="${diff.b_value}" style="background: ${colorB}; width: 0%;"></div></div>
        <div class="compare-bar-value" style="color: ${colorB}">${diff.b_value}</div>
      </div>`;
    } else {
      aCell = diff.a_value;
      bCell = diff.b_value;
    }

    return `
      <tr>
        <td>${diff.field}</td>
        <td class="${aClass}">${aCell}</td>
        <td class="${bClass}">${bCell}</td>
      </tr>
    `;
  },

  renderFeatureComparison(skillA, skillB) {
    const setA = new Set(skillA.features);
    const setB = new Set(skillB.features);
    const allFeatures = [...new Set([...skillA.features, ...skillB.features])];
    return allFeatures.map(f => {
      const aHas = setA.has(f);
      const bHas = setB.has(f);
      return `
        <tr>
          <td>${f}</td>
          <td style="color: ${aHas ? 'var(--tier-verified)' : 'var(--text-muted)'}">${aHas ? '✓' : '✗'}</td>
          <td style="color: ${bHas ? 'var(--tier-verified)' : 'var(--text-muted)'}">${bHas ? '✓' : '✗'}</td>
        </tr>
      `;
    }).join('');
  },

  renderCompareCTA(skillA, skillB) {
    const premiumSkills = [skillA, skillB].filter(s => s.tier === 'premium');
    if (premiumSkills.length === 0) {
      // Both free — show upgrade prompt
      const premiumAlt = SKILLS.find(s => s.category === skillA.category && s.tier === 'premium');
      if (!premiumAlt) return '';
      return `
        <div class="upsell-card" style="margin-top: 1.5rem;">
          <h3>⭐ Looking for More?</h3>
          <p>Both of these are free skills. Check out <strong>${premiumAlt.name}</strong> (Score: ${premiumAlt.qualityScore}, Grade ${premiumAlt.letterGrade}) for a premium experience.</p>
          <a href="${premiumAlt.purchaseUrl}" class="btn btn-premium btn-lg">View ${premiumAlt.name} — ${premiumAlt.price}</a>
        </div>
      `;
    }

    if (premiumSkills.length === 1) {
      const prem = premiumSkills[0];
      const free = prem === skillA ? skillB : skillA;
      return `
        <div class="upsell-card" style="margin-top: 1.5rem;">
          <h3>⭐ Upgrade to Premium</h3>
          <p><strong>${prem.name}</strong> offers ${prem.features.length - free.features.length} more features and scores ${prem.qualityScore - free.qualityScore} points higher than ${free.name}.</p>
          <a href="${prem.purchaseUrl}" class="btn btn-premium btn-lg">Get ${prem.name} — ${prem.price}</a>
        </div>
      `;
    }

    return '';
  },
};
