/**
 * AI Skill Catalog — Data Layer
 * Inspired by Skillsmith's SkillSummary + ScoreBreakdown model
 * and agent-skills-CLI quality scoring dimensions.
 */

const TRUST_TIER_RANK = {
  verified: 4,
  community: 3,
  experimental: 2,
  unknown: 1,
};

const TRUST_TIER_LABELS = {
  verified: { label: 'Verified', color: '#10b981', icon: '✓' },
  community: { label: 'Community', color: '#6366f1', icon: '👥' },
  experimental: { label: 'Experimental', color: '#f59e0b', icon: '🧪' },
  unknown: { label: 'Unknown', color: '#6b7280', icon: '?' },
};

function getLetterGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function getVerdict(score) {
  if (score >= 85) return { text: 'Excellent', color: '#10b981' };
  if (score >= 70) return { text: 'Good', color: '#6366f1' };
  if (score >= 50) return { text: 'Average', color: '#f59e0b' };
  return { text: 'Below Average', color: '#ef4444' };
}

function getStarRating(score) {
  return Math.round((score / 100) * 5 * 10) / 10;
}

const CATEGORIES = [
  { id: 'news', name: 'News Aggregation', icon: '📰', description: 'Curate & summarize news from multiple sources' },
  { id: 'podcasts', name: 'Podcast Analysis', icon: '🎙️', description: 'Extract insights and knowledge from podcasts' },
  { id: 'notes', name: 'Note-Taking', icon: '📝', description: 'Intelligent note management and organization' },
  { id: 'code', name: 'Code Generation', icon: '💻', description: 'Generate, refactor, and optimize code' },
  { id: 'data', name: 'Data Analysis', icon: '📊', description: 'Analyze datasets and generate insights' },
  { id: 'automation', name: 'Automation', icon: '⚙️', description: 'Automate workflows and repetitive tasks' },
];

const SKILLS = [
  // ── News Aggregation ──
  {
    id: 'news-morning-brief',
    name: 'Morning Brief AI',
    description: 'Comprehensive morning news aggregator that curates top stories from 50+ sources, generates executive summaries, and categorizes by industry vertical. Supports custom source lists and priority keywords.',
    author: 'SkillForge',
    category: 'news',
    tags: ['news', 'aggregation', 'summary', 'morning-briefing', 'multi-source'],
    tier: 'premium',
    price: '$9.99/mo',
    purchaseUrl: '#purchase-morning-brief',
    trustTier: 'verified',
    qualityScore: 92,
    scoreBreakdown: { quality: 95, popularity: 88, maintenance: 90, security: 94, documentation: 93 },
    features: ['50+ news sources', 'Executive summaries', 'Industry categorization', 'Custom keywords', 'Scheduled delivery', 'Sentiment analysis', 'Trend detection'],
    pros: ['Best-in-class source coverage', 'Highly accurate summaries', 'Excellent documentation', 'Active maintenance'],
    cons: ['Premium only', 'Requires API key setup', 'English-only sources'],
    userReviews: [
      { author: 'TechLead_Sarah', rating: 5, comment: 'Replaced my entire morning routine. The executive summaries save me 30+ minutes daily.', date: '2026-03-10' },
      { author: 'DataDriven_Mike', rating: 4, comment: 'Great for tech news. Wish it had more international sources.', date: '2026-03-05' },
      { author: 'PM_Jessica', rating: 5, comment: 'The industry categorization is spot-on. Essential for product strategy.', date: '2026-02-28' },
    ],
  },
  {
    id: 'news-headline-scan',
    name: 'HeadlineScan',
    description: 'Lightweight news scanner that pulls headlines from RSS feeds and provides quick keyword-based filtering. Good for basic news monitoring with minimal setup.',
    author: 'OpenSkills',
    category: 'news',
    tags: ['news', 'rss', 'headlines', 'lightweight'],
    tier: 'free',
    price: null,
    purchaseUrl: null,
    trustTier: 'community',
    qualityScore: 64,
    scoreBreakdown: { quality: 60, popularity: 72, maintenance: 55, security: 68, documentation: 65 },
    features: ['RSS feed parsing', 'Keyword filtering', 'Simple output'],
    pros: ['Free and open source', 'Easy to set up', 'Low resource usage'],
    cons: ['Limited sources (RSS only)', 'No summarization', 'Basic filtering', 'Infrequent updates'],
    userReviews: [
      { author: 'DevJunior_Alex', rating: 3, comment: 'Works for basic use but lacks depth. Good starting point.', date: '2026-02-20' },
      { author: 'FreelancerTom', rating: 4, comment: 'Perfect for my simple needs. No frills, just works.', date: '2026-01-15' },
    ],
  },
  {
    id: 'news-deep-digest',
    name: 'DeepDigest',
    description: 'AI-powered news analysis engine that goes beyond headlines — performs entity extraction, event correlation, and generates multi-perspective analysis reports.',
    author: 'NeuralWorks',
    category: 'news',
    tags: ['news', 'analysis', 'NLP', 'entity-extraction', 'correlation'],
    tier: 'premium',
    price: '$14.99/mo',
    purchaseUrl: '#purchase-deep-digest',
    trustTier: 'verified',
    qualityScore: 88,
    scoreBreakdown: { quality: 92, popularity: 80, maintenance: 88, security: 90, documentation: 85 },
    features: ['Entity extraction', 'Event correlation', 'Multi-perspective analysis', 'Custom reports', 'API access', 'Historical trends'],
    pros: ['Deep analysis beyond headlines', 'Excellent NLP engine', 'API available', 'Verified security'],
    cons: ['Higher price point', 'Steeper learning curve', 'Heavy resource usage'],
    userReviews: [
      { author: 'Analyst_Rachel', rating: 5, comment: 'The entity extraction and event correlation are game-changers for market research.', date: '2026-03-12' },
      { author: 'Journalist_Dan', rating: 4, comment: 'Incredible depth of analysis. Takes a bit to learn the full feature set.', date: '2026-02-25' },
    ],
  },

  // ── Podcast Analysis ──
  {
    id: 'pod-brain',
    name: 'PodBrain Pro',
    description: 'Advanced podcast analysis skill that extracts structured domain knowledge, key takeaways, speaker insights, and generates searchable knowledge bases from podcast episodes.',
    author: 'SkillForge',
    category: 'podcasts',
    tags: ['podcast', 'analysis', 'knowledge-extraction', 'transcription', 'searchable'],
    tier: 'premium',
    price: '$12.99/mo',
    purchaseUrl: '#purchase-podbrain',
    trustTier: 'verified',
    qualityScore: 89,
    scoreBreakdown: { quality: 91, popularity: 85, maintenance: 92, security: 88, documentation: 90 },
    features: ['Auto transcription', 'Key takeaway extraction', 'Speaker identification', 'Knowledge base generation', 'Episode summaries', 'Topic clustering', 'Export to notes'],
    pros: ['Comprehensive analysis pipeline', 'Great knowledge base feature', 'Integrates with note-taking', 'Regular updates'],
    cons: ['Premium only', 'Processing can be slow for long episodes', 'Requires good audio quality'],
    userReviews: [
      { author: 'PodcastFan_Lisa', rating: 5, comment: 'Turns 2-hour podcasts into actionable notes in minutes. Absolute must-have!', date: '2026-03-14' },
      { author: 'Researcher_Kim', rating: 4, comment: 'Knowledge base feature is amazing. Wish it handled noisy audio better.', date: '2026-03-01' },
    ],
  },
  {
    id: 'pod-simple',
    name: 'PodSummary',
    description: 'Basic podcast summarizer that generates episode summaries from RSS feed descriptions and show notes. No transcription — works with existing metadata only.',
    author: 'CommunitySkills',
    category: 'podcasts',
    tags: ['podcast', 'summary', 'rss', 'metadata'],
    tier: 'free',
    price: null,
    purchaseUrl: null,
    trustTier: 'community',
    qualityScore: 52,
    scoreBreakdown: { quality: 48, popularity: 60, maintenance: 40, security: 55, documentation: 50 },
    features: ['RSS feed parsing', 'Show notes extraction', 'Basic summary'],
    pros: ['Free', 'Quick setup', 'No audio processing needed'],
    cons: ['No actual audio analysis', 'Limited to metadata', 'Unmaintained', 'Poor documentation'],
    userReviews: [
      { author: 'CasualUser_Bob', rating: 2, comment: 'Only works with show notes, not the actual audio. Misleading name.', date: '2026-01-20' },
      { author: 'StudentDev_Amy', rating: 3, comment: 'Fine for what it is, but don\'t expect real podcast analysis.', date: '2026-02-10' },
    ],
  },
  {
    id: 'pod-clips',
    name: 'ClipCaster',
    description: 'Podcast clip extraction tool that identifies key moments, generates shareable clips with captions, and creates highlight reels from long-form audio content.',
    author: 'AudioLabs',
    category: 'podcasts',
    tags: ['podcast', 'clips', 'highlights', 'captions', 'social-media'],
    tier: 'premium',
    price: '$7.99/mo',
    purchaseUrl: '#purchase-clipcaster',
    trustTier: 'community',
    qualityScore: 76,
    scoreBreakdown: { quality: 78, popularity: 82, maintenance: 70, security: 72, documentation: 75 },
    features: ['Key moment detection', 'Clip generation', 'Auto captions', 'Highlight reels', 'Social media formatting'],
    pros: ['Great for content repurposing', 'Good social media integration', 'Popular in community'],
    cons: ['Audio quality dependent', 'Limited language support', 'Maintenance could be better'],
    userReviews: [
      { author: 'ContentCreator_Zoe', rating: 4, comment: 'Perfect for creating social media content from podcasts. Saves hours of editing.', date: '2026-03-08' },
    ],
  },

  // ── Note-Taking ──
  {
    id: 'notes-neural',
    name: 'NeuralNotes',
    description: 'AI-enhanced note-taking skill with auto-organization, semantic linking, spaced repetition scheduling, and intelligent search across all your notes.',
    author: 'SkillForge',
    category: 'notes',
    tags: ['notes', 'organization', 'semantic-linking', 'spaced-repetition', 'search'],
    tier: 'premium',
    price: '$8.99/mo',
    purchaseUrl: '#purchase-neuralnotes',
    trustTier: 'verified',
    qualityScore: 91,
    scoreBreakdown: { quality: 94, popularity: 90, maintenance: 92, security: 88, documentation: 91 },
    features: ['Auto-organization', 'Semantic linking', 'Spaced repetition', 'Intelligent search', 'Multi-format support', 'Cross-reference mapping', 'Knowledge graph'],
    pros: ['Best note organization available', 'Semantic linking is exceptional', 'Active development', 'Great documentation'],
    cons: ['Premium only', 'Complex setup for full features', 'Syncing requires config'],
    userReviews: [
      { author: 'PKM_Enthusiast', rating: 5, comment: 'Finally a skill that understands knowledge management. The semantic linking is brilliant.', date: '2026-03-15' },
      { author: 'Student_Maya', rating: 5, comment: 'Spaced repetition integration is a game-changer for studying.', date: '2026-03-02' },
    ],
  },
  {
    id: 'notes-quick',
    name: 'QuickNote',
    description: 'Simple note capture skill that saves text snippets to local files with basic tagging. No frills, just fast note capture.',
    author: 'OpenSkills',
    category: 'notes',
    tags: ['notes', 'capture', 'simple', 'tagging'],
    tier: 'free',
    price: null,
    purchaseUrl: null,
    trustTier: 'community',
    qualityScore: 58,
    scoreBreakdown: { quality: 55, popularity: 65, maintenance: 50, security: 60, documentation: 55 },
    features: ['Text capture', 'Basic tagging', 'Local file storage'],
    pros: ['Free', 'Fast and lightweight', 'No dependencies'],
    cons: ['No organization', 'No search', 'No linking', 'Very basic'],
    userReviews: [
      { author: 'MinimalistDev', rating: 3, comment: 'Does exactly what it says. Nothing more, nothing less.', date: '2026-02-05' },
    ],
  },

  // ── Code Generation ──
  {
    id: 'code-architect',
    name: 'CodeArchitect Pro',
    description: 'Intelligent code generation skill that understands project architecture, generates contextually aware code, performs auto-refactoring, and suggests design patterns.',
    author: 'NeuralWorks',
    category: 'code',
    tags: ['code', 'generation', 'architecture', 'refactoring', 'design-patterns'],
    tier: 'premium',
    price: '$19.99/mo',
    purchaseUrl: '#purchase-codearchitect',
    trustTier: 'verified',
    qualityScore: 94,
    scoreBreakdown: { quality: 96, popularity: 92, maintenance: 95, security: 92, documentation: 95 },
    features: ['Architecture-aware generation', 'Auto-refactoring', 'Design pattern suggestions', 'Multi-language', 'Test generation', 'Code review', 'Performance optimization'],
    pros: ['Top-tier code quality', 'Understands project context', 'Excellent test generation', 'Highest maintenance score'],
    cons: ['Most expensive skill', 'Requires project indexing', 'Heavy initial setup'],
    userReviews: [
      { author: 'SeniorDev_Marcus', rating: 5, comment: 'This is the closest thing to having a senior architect on your team 24/7.', date: '2026-03-16' },
      { author: 'CTO_Priya', rating: 5, comment: 'ROI is incredible. Saves our team 20+ hours per week on code reviews alone.', date: '2026-03-11' },
      { author: 'Startup_Founder', rating: 4, comment: 'Worth every penny if you need high-quality code generation with architectural awareness.', date: '2026-02-20' },
    ],
  },
  {
    id: 'code-snippet',
    name: 'SnippetGen',
    description: 'Quick code snippet generator for common patterns. Supports multiple languages but generates isolated snippets without project context.',
    author: 'CommunitySkills',
    category: 'code',
    tags: ['code', 'snippets', 'generation', 'multi-language'],
    tier: 'free',
    price: null,
    purchaseUrl: null,
    trustTier: 'community',
    qualityScore: 61,
    scoreBreakdown: { quality: 58, popularity: 70, maintenance: 55, security: 62, documentation: 60 },
    features: ['Multi-language snippets', 'Common patterns', 'Copy-paste ready'],
    pros: ['Free', 'Quick for simple tasks', 'Good language coverage'],
    cons: ['No project context', 'No architecture awareness', 'Sometimes outdated patterns', 'No testing'],
    userReviews: [
      { author: 'HobbyDev_Jake', rating: 3, comment: 'Good for quick lookups but the generated code sometimes uses old patterns.', date: '2026-01-30' },
      { author: 'BootcampGrad', rating: 4, comment: 'Helpful for learning common code patterns across languages.', date: '2026-02-12' },
    ],
  },
  {
    id: 'code-test-gen',
    name: 'TestForge',
    description: 'Specialized skill focused on generating comprehensive test suites. Supports unit tests, integration tests, and E2E test scenarios with coverage analysis.',
    author: 'QualityLabs',
    category: 'code',
    tags: ['code', 'testing', 'unit-tests', 'integration', 'e2e', 'coverage'],
    tier: 'premium',
    price: '$11.99/mo',
    purchaseUrl: '#purchase-testforge',
    trustTier: 'verified',
    qualityScore: 86,
    scoreBreakdown: { quality: 90, popularity: 78, maintenance: 88, security: 85, documentation: 88 },
    features: ['Unit test generation', 'Integration tests', 'E2E scenarios', 'Coverage analysis', 'Mocking helpers', 'BDD support'],
    pros: ['Best-in-class test generation', 'Coverage analysis is thorough', 'BDD support'],
    cons: ['Testing-only (no general code gen)', 'Framework-specific setup', 'Premium pricing'],
    userReviews: [
      { author: 'QA_Lead_Chen', rating: 5, comment: 'Finally a skill that takes testing as seriously as we do. Coverage went from 45% to 90%.', date: '2026-03-09' },
    ],
  },

  // ── Data Analysis ──
  {
    id: 'data-insight-pro',
    name: 'InsightEngine Pro',
    description: 'Enterprise-grade data analysis skill with automated EDA, statistical testing, visualization generation, and natural language query interface for datasets.',
    author: 'DataWorks',
    category: 'data',
    tags: ['data', 'analysis', 'EDA', 'statistics', 'visualization', 'NLQ'],
    tier: 'premium',
    price: '$15.99/mo',
    purchaseUrl: '#purchase-insightengine',
    trustTier: 'verified',
    qualityScore: 90,
    scoreBreakdown: { quality: 93, popularity: 85, maintenance: 91, security: 90, documentation: 92 },
    features: ['Automated EDA', 'Statistical testing', 'Chart generation', 'Natural language queries', 'Data profiling', 'Anomaly detection', 'Export reports'],
    pros: ['Comprehensive analysis suite', 'Natural language queries are intuitive', 'Beautiful visualizations', 'Enterprise security'],
    cons: ['Premium only', 'Large dataset processing can be slow', 'Requires data format compliance'],
    userReviews: [
      { author: 'DataScientist_Lin', rating: 5, comment: 'Natural language queries on datasets is a dream come true. No more writing SQL for every question.', date: '2026-03-13' },
      { author: 'Analyst_Tom', rating: 4, comment: 'Great for automated EDA. Visualizations are publication-quality.', date: '2026-02-28' },
    ],
  },
  {
    id: 'data-csv-basic',
    name: 'CSV Helper',
    description: 'Basic CSV file reader and summarizer. Opens CSV files, shows column stats (mean, median, mode), and can produce simple bar charts.',
    author: 'OpenSkills',
    category: 'data',
    tags: ['data', 'csv', 'statistics', 'basic'],
    tier: 'free',
    price: null,
    purchaseUrl: null,
    trustTier: 'community',
    qualityScore: 48,
    scoreBreakdown: { quality: 45, popularity: 55, maintenance: 38, security: 50, documentation: 45 },
    features: ['CSV parsing', 'Column statistics', 'Basic bar charts'],
    pros: ['Free', 'Simple to use', 'No dependencies'],
    cons: ['CSV only', 'Very limited analysis', 'Poor maintenance', 'No advanced stats'],
    userReviews: [
      { author: 'InternDev', rating: 2, comment: 'Barely functional. Use something else if you need real analysis.', date: '2026-01-10' },
    ],
  },

  // ── Automation ──
  {
    id: 'auto-workflow',
    name: 'WorkflowMaster',
    description: 'Powerful workflow automation skill with visual pipeline building, conditional branching, scheduled triggers, error handling, and integration with 100+ services.',
    author: 'SkillForge',
    category: 'automation',
    tags: ['automation', 'workflow', 'pipeline', 'integrations', 'scheduling'],
    tier: 'premium',
    price: '$16.99/mo',
    purchaseUrl: '#purchase-workflowmaster',
    trustTier: 'verified',
    qualityScore: 93,
    scoreBreakdown: { quality: 95, popularity: 90, maintenance: 94, security: 93, documentation: 92 },
    features: ['Visual pipeline builder', 'Conditional branching', 'Scheduled triggers', 'Error handling', '100+ integrations', 'Retry logic', 'Logging & monitoring'],
    pros: ['Most comprehensive automation skill', 'Excellent integrations', 'Robust error handling', 'Top security score'],
    cons: ['Premium only', 'Complex for simple tasks', 'Learning curve for advanced features'],
    userReviews: [
      { author: 'DevOps_Eric', rating: 5, comment: 'Replaced 5 separate tools we were using. The integration library is incredible.', date: '2026-03-17' },
      { author: 'SysAdmin_Pat', rating: 5, comment: 'Error handling and retry logic saved us from countless production issues.', date: '2026-03-06' },
    ],
  },
  {
    id: 'auto-cron',
    name: 'CronRunner',
    description: 'Simple task scheduler that runs commands on a cron schedule. Basic if/else conditionals based on exit codes. No integrations beyond shell commands.',
    author: 'CommunitySkills',
    category: 'automation',
    tags: ['automation', 'cron', 'scheduler', 'shell'],
    tier: 'free',
    price: null,
    purchaseUrl: null,
    trustTier: 'experimental',
    qualityScore: 42,
    scoreBreakdown: { quality: 40, popularity: 50, maintenance: 30, security: 42, documentation: 38 },
    features: ['Cron scheduling', 'Shell command execution', 'Basic conditionals'],
    pros: ['Free', 'Familiar cron syntax', 'Lightweight'],
    cons: ['Shell-only automation', 'No integrations', 'Poor error handling', 'Experimental trust tier', 'Barely maintained'],
    userReviews: [
      { author: 'HobbyAdmin', rating: 2, comment: 'Basically just a cron wrapper. Use the real cron instead.', date: '2025-12-15' },
    ],
  },
  {
    id: 'auto-api-chain',
    name: 'APIChain',
    description: 'API orchestration skill that chains multiple API calls together, handles authentication, transforms data between calls, and manages rate limiting.',
    author: 'IntegrationLabs',
    category: 'automation',
    tags: ['automation', 'api', 'orchestration', 'chaining', 'rate-limiting'],
    tier: 'premium',
    price: '$10.99/mo',
    purchaseUrl: '#purchase-apichain',
    trustTier: 'community',
    qualityScore: 79,
    scoreBreakdown: { quality: 82, popularity: 75, maintenance: 78, security: 80, documentation: 76 },
    features: ['API chaining', 'Auth management', 'Data transformation', 'Rate limiting', 'Response caching', 'Error retries'],
    pros: ['Great for API workflows', 'Good auth handling', 'Rate limiting built-in'],
    cons: ['API-focused only', 'No visual builder', 'Community-maintained'],
    userReviews: [
      { author: 'BackendDev_Sam', rating: 4, comment: 'Exactly what I needed for chaining microservice calls. Rate limiting is a nice touch.', date: '2026-03-04' },
    ],
  },
];

/**
 * Add computed fields (letterGrade, starRating, verdict) to a skill object.
 * Called automatically for built-in skills; also used by ImportModule for user-added skills.
 */
function addComputedFields(skill) {
  skill.letterGrade = getLetterGrade(skill.qualityScore);
  skill.starRating = getStarRating(skill.qualityScore);
  skill.verdict = getVerdict(skill.qualityScore);
  return skill;
}

// Add computed fields to built-in skills
SKILLS.forEach(addComputedFields);

// Freeze categories (static), but keep SKILLS mutable for user imports
Object.freeze(CATEGORIES);
