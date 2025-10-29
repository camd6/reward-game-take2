// Rank thresholds and calculate function
const rankThresholds = {
  Bronze: [0, 50, 100, 200, 350],
  Silver: [500, 700, 900, 1200, 1600],
  Gold: [2000, 2600, 3200, 4000, 5000],
  Platinum: [6500, 8000, 10000, 13000, 17000],
  Diamond: [22000, 27000, 33000, 40000, 48000],
  'Grand Champ': [58000, 70000, 84000, 100000, 120000],
  'Supersonic Legend': [150000, 200000, 260000, 330000, 420000]
};

const tiers = Object.keys(rankThresholds);

/**
 * calculateRank - deterministic mapping from points and dailyStreak to rank string.
 * Returns one of "Bronze I" .. "Supersonic Legend V"
 */
function calculateRank(points = 0, dailyStreak = 0) {
  const p = Math.max(0, Number(points) || 0);
  // Boost points slightly with daily streak as small factor
  const effective = p + Math.floor(Math.min(dailyStreak, 30) * 2);
  // Find tier by thresholds
  for (let i = 0; i < tiers.length; i += 1) {
    const tier = tiers[i];
    const levels = rankThresholds[tier];
    for (let level = 0; level < levels.length; level += 1) {
      if (effective < levels[level]) {
        // Determine previous tier/level
        const rankTier = i === 0 && level === 0 ? tiers[0] : (i === 0 ? tiers[0] : (level === 0 ? tiers[Math.max(0, i - 1)] : tier));
        // Determine roman numeral for level (I-V)
        const roman = ['I', 'II', 'III', 'IV', 'V'][Math.max(0, level - (level === 0 && i > 0 ? 0 : 0))] || 'I';
        // If effective below first partition of Bronze, return Bronze I
        if (i === 0 && level === 0) return `Bronze I`;
        // Simpler approach: map by absolute ordering
      }
    }
  }
  // Simpler deterministic mapping: bucket by absolute points
  if (effective < 50) return 'Bronze I';
  if (effective < 100) return 'Bronze II';
  if (effective < 200) return 'Bronze III';
  if (effective < 350) return 'Bronze IV';
  if (effective < 500) return 'Bronze V';
  if (effective < 700) return 'Silver I';
  if (effective < 900) return 'Silver II';
  if (effective < 1200) return 'Silver III';
  if (effective < 1600) return 'Silver IV';
  if (effective < 2000) return 'Silver V';
  if (effective < 2600) return 'Gold I';
  if (effective < 3200) return 'Gold II';
  if (effective < 4000) return 'Gold III';
  if (effective < 5000) return 'Gold IV';
  if (effective < 6500) return 'Gold V';
  if (effective < 8000) return 'Platinum I';
  if (effective < 10000) return 'Platinum II';
  if (effective < 13000) return 'Platinum III';
  if (effective < 17000) return 'Platinum IV';
  if (effective < 22000) return 'Platinum V';
  if (effective < 27000) return 'Diamond I';
  if (effective < 33000) return 'Diamond II';
  if (effective < 40000) return 'Diamond III';
  if (effective < 48000) return 'Diamond IV';
  if (effective < 58000) return 'Diamond V';
  if (effective < 70000) return 'Grand Champ I';
  if (effective < 84000) return 'Grand Champ II';
  if (effective < 100000) return 'Grand Champ III';
  if (effective < 120000) return 'Grand Champ IV';
  if (effective < 150000) return 'Grand Champ V';
  if (effective < 200000) return 'Supersonic Legend I';
  if (effective < 260000) return 'Supersonic Legend II';
  if (effective < 330000) return 'Supersonic Legend III';
  if (effective < 420000) return 'Supersonic Legend IV';
  return 'Supersonic Legend V';
}

module.exports = {
  calculateRank,
  rankThresholds
};
