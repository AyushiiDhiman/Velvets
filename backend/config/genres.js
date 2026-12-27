// Genre metadata served to the UI. `key` matches Book.genre in MongoDB.
module.exports = [
  { key: 'self-help',       label: 'Self-Help',   emoji: '📚', color: '#f2b45a', desc: 'Grow and transform yourself' },
  { key: 'rom-com',         label: 'Rom-Com',     emoji: '💕', color: '#ef7fa0', desc: 'Love, laughs and happy endings' },
  { key: 'thriller',        label: 'Thriller',    emoji: '🔪', color: '#e0605a', desc: 'Edge-of-your-seat suspense' },
  { key: 'mystery',         label: 'Mystery',     emoji: '🕵️', color: '#9a86d8', desc: 'Whodunits and clever puzzles' },
  { key: 'science-fiction', label: 'Sci-Fi',      emoji: '🚀', color: '#7a9cf0', desc: 'Future tech and space' },
  { key: 'fantasy',         label: 'Fantasy',     emoji: '🐉', color: '#52c7a0', desc: 'Magic, quests and other worlds' },
  { key: 'biography',       label: 'Biography',   emoji: '🌟', color: '#e6b980', desc: 'Real lives, real inspiration' },
  { key: 'bestseller',      label: 'Bestsellers', emoji: '⭐', color: '#e8c25a', desc: 'Most loved books worldwide' },
];
