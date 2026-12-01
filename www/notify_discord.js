/* File: scripts/notify_discord.js
   Exact sync with summon.js (Hourly Mythical Banner) & challenge.js (30m / 24h / Weekly Challenges)
   Supports 1 shared DISCORD_WEBHOOK_URL or separate DISCORD_BANNER_WEBHOOK / DISCORD_CHALLENGE_WEBHOOK */

const BASE_ASSET_URL =
  process.env.GAME_ASSET_BASE_URL ||
  'https://nguyenhoangnamtony02-cpu.github.io/anime-battle-defense/www';

const BANNER_WEBHOOK = process.env.DISCORD_BANNER_WEBHOOK || process.env.DISCORD_WEBHOOK_URL || '';
const CHALLENGE_WEBHOOK = process.env.DISCORD_CHALLENGE_WEBHOOK || process.env.DISCORD_WEBHOOK_URL || '';
const FORCE_ALL = process.env.FORCE_SEND_ALL === 'true';

// Exact summonable Mythical pool from data.js / summon.js (!evoOnly && !secretStageOnly)
const SUMMONABLE_MYTHICALS = [
  { id: 'u_m01', name: 'Friezo',   hp: 15500, atk: 4100, type: 'AoE'  },
  { id: 'u_m02', name: 'Itachy',   hp: 14200, atk: 4550, type: 'AoE'  },
  { id: 'u_m03', name: 'Enal',     hp: 14600, atk: 4380, type: 'AoE'  },
  { id: 'u_m04', name: 'All Mite', hp: 21000, atk: 3900, type: 'Tank' }
];

const STORY_MAPS = [
  { id: 'm1', name: 'Map 1: New Sea' },
  { id: 'm2', name: 'Map 2: Leaf Village' },
  { id: 'm3', name: 'Map 3: Earth' }
];

const STAGES_PER_MAP = 30;

const CHALLENGE_TIERS = [
  {
    id: 'c30m',
    title: '30-MINUTE CHALLENGE',
    diff: 'EASY',
    emoji: '🟢',
    durationMs: 30 * 60 * 1000,
    rewards: '+500 EXP • +50 YEN • +5 Trait • +3 Stats • 2 Random Stars • +1 Limit Token'
  },
  {
    id: 'c24h',
    title: '24-HOUR CHALLENGE',
    diff: 'HARD',
    emoji: '🟠',
    durationMs: 24 * 60 * 60 * 1000,
    rewards: '+3,500 EXP • +250 YEN • +25 Trait • +15 Stats • 5 Random Stars • +5 Limit Tokens'
  },
  {
    id: 'c7d',
    title: 'WEEKLY CHALLENGE',
    diff: 'EXTREME',
    emoji: '🔴',
    durationMs: 7 * 24 * 60 * 60 * 1000,
    rewards: '+15,000 EXP • +900 YEN • +150 Trait • +100 Stats • 15 Random Stars • +15 Limit Tokens'
  }
];

// Exact hash algorithm from summon.js
function getFeaturedMythicals(nowMs) {
  const hourBucket = Math.floor(nowMs / 3600000);
  const shuffled = [...SUMMONABLE_MYTHICALS];
  let seed = hourBucket * 2654435761;
  for (let i = shuffled.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return {
    featured: shuffled.slice(0, 3),
    nextResetSec: (hourBucket + 1) * 3600
  };
}

// Exact hash algorithm from challenge.js
function seededIndex(seed, mod) {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h % mod;
}

function getChallengeAssignments(nowMs) {
  const allStages = [];
  STORY_MAPS.forEach((m) => {
    for (let s = 1; s <= STAGES_PER_MAP; s++) {
      allStages.push({ key: `${m.id}_${s}`, map: m, stageNum: s });
    }
  });

  const orderedIds = ['c7d', 'c24h', 'c30m'];
  const usedKeys = new Set();
  const result = {};

  orderedIds.forEach((tierId, idx) => {
    const tier = CHALLENGE_TIERS.find((t) => t.id === tierId);
    const bucket = Math.floor(nowMs / tier.durationMs);
    let attempt = 0;
    let picked = allStages[0];

    while (attempt < allStages.length) {
      const seed = bucket * 100003 + (idx + 1) * 7919 + attempt * 31;
      const cand = allStages[seededIndex(seed, allStages.length)];
      if (!usedKeys.has(cand.key)) {
        picked = cand;
        usedKeys.add(cand.key);
        break;
      }
      attempt++;
    }

    result[tierId] = {
      tier,
      mapName: picked.map.name,
      stageNum: picked.stageNum,
      nextResetSec: Math.floor(((bucket + 1) * tier.durationMs) / 1000)
    };
  });

  return result;
}

async function postWebhook(url, payload) {
  if (!url) return;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Discord Webhook failed (${res.status}): ${txt}`);
  }
}

async function main() {
  if (!BANNER_WEBHOOK && !CHALLENGE_WEBHOOK) {
    console.log('No DISCORD_WEBHOOK_URL configured. Skipping notification.');
    return;
  }

  const nowMs = Date.now();
  const minuteUtc = new Date(nowMs).getUTCMinutes();
  const isHourlyBoundary = FORCE_ALL || minuteUtc < 30;

  const { featured, nextResetSec } = getFeaturedMythicals(nowMs);
  const challenges = getChallengeAssignments(nowMs);

  const bannerEmbed = {
    title: '🌟 ANIME CATS SUMMON — HOURLY RATE-UP',
    description: `**80% Mythical Rate-Up** • Next Rotation: <t:${nextResetSec}:R>`,
    color: 0xf97316,
    thumbnail: { url: `${BASE_ASSET_URL}/logo.jpg` },
    fields: featured.map((u, idx) => ({
      name: `${idx === 0 ? '🔥' : idx === 1 ? '⚡' : '✨'} ${u.name} (Mythical)`,
      value: `ATK: **${u.atk.toLocaleString()}** • HP: **${u.hp.toLocaleString()}** • ${u.type}`,
      inline: true
    })),
    footer: { text: 'THE BATTLE DEFENSE • Hourly Banner Rotation' },
    timestamp: new Date(nowMs).toISOString()
  };

  const challengeEmbed = {
    title: '⚔️ CHALLENGE MODE — ACTIVE ROTATION',
    description: 'Clear the exact stage in Story Mode to unlock • **1 Clear per Rotation!**',
    color: 0x06b6d4,
    fields: ['c30m', 'c24h', 'c7d'].map((id) => {
      const c = challenges[id];
      return {
        name: `${c.tier.emoji} ${c.tier.title} (${c.tier.diff})`,
        value: `**Stage:** ${c.mapName} — **Stage ${c.stageNum}**\n**Resets:** <t:${c.nextResetSec}:R>\n**Rewards:** ${c.tier.rewards}`,
        inline: false
      };
    }),
    footer: { text: 'THE BATTLE DEFENSE • Timed Rotation Trials' },
    timestamp: new Date(nowMs).toISOString()
  };

  // If using 1 shared channel, combine into 1 clean message on the hour
  if (BANNER_WEBHOOK && BANNER_WEBHOOK === CHALLENGE_WEBHOOK) {
    const embeds = isHourlyBoundary ? [bannerEmbed, challengeEmbed] : [challengeEmbed];
    await postWebhook(BANNER_WEBHOOK, {
      username: 'THE BATTLE DEFENSE',
      avatar_url: `${BASE_ASSET_URL}/logo.jpg`,
      embeds
    });
    console.log(`Sent ${embeds.length} embed(s) to shared Discord channel.`);
    return;
  }

  if (BANNER_WEBHOOK && isHourlyBoundary) {
    await postWebhook(BANNER_WEBHOOK, {
      username: 'Battle Defense Banner',
      avatar_url: `${BASE_ASSET_URL}/logo.jpg`,
      embeds: [bannerEmbed]
    });
    console.log('Sent Banner embed.');
  }

  if (CHALLENGE_WEBHOOK) {
    await postWebhook(CHALLENGE_WEBHOOK, {
      username: 'Battle Defense Challenge',
      avatar_url: `${BASE_ASSET_URL}/logo.jpg`,
      embeds: [challengeEmbed]
    });
    console.log('Sent Challenge embed.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});