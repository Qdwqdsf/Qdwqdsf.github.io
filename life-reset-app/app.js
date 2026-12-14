/* Life Reset — 66 Day Habit Static PWA
 * Pure ES6+ dependency-free app. Storage key: lifeResetV1.
 */
(function () {
  'use strict';

  /* =========================================================================
   * 1. CONSTANTS & I18N
   * ========================================================================= */
  const STORAGE_KEY = 'lifeResetV1';
  const GEMINI_KEY_STORAGE = 'lifeResetGeminiKey';
  const PROGRAM_DAYS = 66;
  const TARGET_70_DAYS = Math.ceil(PROGRAM_DAYS * 0.7); // 47 days >= 70%
  const NORMAL_SKIP_PENALTY = 15;
  const HARD_SKIP_PENALTY = 30;
  const PERFECT_DAY_BONUS = 50;
  const MAX_PHOTO_CHARS = 220000;

  const STAT_KEYS = ['wisdom', 'confidence', 'strength', 'discipline', 'focus'];
  const STAT_META = {
    wisdom: { en: 'Wisdom', zh: '智慧 Wisdom', color: '#5EA8FF', short: 'WIS' },
    confidence: { en: 'Confidence', zh: '自信 Confidence', color: '#FF7AB8', short: 'CON' },
    strength: { en: 'Strength', zh: '力量 Strength', color: '#FF6B6B', short: 'STR' },
    discipline: { en: 'Discipline', zh: '自律 Discipline', color: '#FF7A1A', short: 'DIS' },
    focus: { en: 'Focus', zh: '專注 Focus', color: '#A78BFA', short: 'FOC' }
  };

  const I18N = {
    'zh-Hant': {
      appName: 'Life Reset',
      tagline: '66日人生重塑 RPG',
      navHome: '任務',
      navRating: '評級',
      navJournal: '日記',
      navWorkout: '訓練',
      navSeason: '賽季',
      navTools: '工具',
      settings: '設定',
      dayLabel: (d) => `DAY ${d}/${PROGRAM_DAYS}`,
      streakDays: (n) => `${n} 日連勝`,
      level: '等級',
      totalXp: '總 XP',
      todayQuests: '今日任務',
      addQuest: '新增任務',
      edit: '編輯',
      delete: '刪除',
      skip: '跳過',
      complete: '完成',
      undo: '取消完成',
      hardMode: 'HARD MODE',
      hardModeOn: '硬核模式開啟',
      backfillNotice: '補記過去日子：完成/跳過仍可結算。',
      futureNotice: '未來日子只供預覽，未能提前完成。',
      perfectDayTitle: 'PERFECT DAY!',
      perfectDayDesc: '今日全部任務達成，額外獲得 +50 XP！',
      levelUpTitle: 'LEVEL UP!',
      journalTitle: '日記 Journal',
      cardsTitle: '卡牌 Cards',
      characterTitle: '角色與 Boss',
      ratingTitle: '能力評級',
      seasonTitle: '本地賽季聯賽',
      workoutTitle: '訓練中心',
      toolsTitle: '工具箱',
      settingsTitle: '系統設定',
      back: '返回',
      save: '儲存',
      cancel: '取消',
      close: '關閉',
      confirm: '確認',
      search: '搜尋',
      noData: '暫無紀錄',
      localLeagueBadge: '本地離線聯賽（Local League）'
    },
    en: {
      appName: 'Life Reset',
      tagline: '66-Day Habit RPG',
      navHome: 'Home',
      navRating: 'Stats',
      navJournal: 'Journal',
      navWorkout: 'Workout',
      navSeason: 'Season',
      navTools: 'Tools',
      settings: 'Settings',
      dayLabel: (d) => `DAY ${d}/${PROGRAM_DAYS}`,
      streakDays: (n) => `${n}-Day Streak`,
      level: 'Level',
      totalXp: 'Total XP',
      todayQuests: 'Daily Quests',
      addQuest: 'Add Quest',
      edit: 'Edit',
      delete: 'Delete',
      skip: 'Skip',
      complete: 'Complete',
      undo: 'Undo',
      hardMode: 'HARD MODE',
      hardModeOn: 'Hard Mode Active',
      backfillNotice: 'Backfilling past date: completions and skips apply normally.',
      futureNotice: 'Future date is view-only until that day arrives.',
      perfectDayTitle: 'PERFECT DAY!',
      perfectDayDesc: 'All quests cleared today. Bonus +50 XP awarded!',
      levelUpTitle: 'LEVEL UP!',
      journalTitle: 'Journal',
      cardsTitle: 'Cards',
      characterTitle: 'Character & Boss',
      ratingTitle: 'Rating & Insight',
      seasonTitle: 'Local Season League',
      workoutTitle: 'Workout Hub',
      toolsTitle: 'Tools',
      settingsTitle: 'Settings',
      back: 'Back',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      confirm: 'Confirm',
      search: 'Search',
      noData: 'No records yet',
      localLeagueBadge: 'Local Offline League'
    }
  };

  /* =========================================================================
   * 2. ORIGINAL DATA CATALOGS
   * ========================================================================= */
  const CLASSES = [
    {
      id: 'strategist',
      nameZh: '策士 Strategist',
      nameEn: 'Strategist',
      descZh: '擅長深度專注與清晰規劃，智慧與專注成長最快。',
      descEn: 'Built for deep focus and strategic clarity. Wisdom & Focus lead.',
      bonus: { wisdom: 6, focus: 6, discipline: 3, confidence: 2, strength: 1 }
    },
    {
      id: 'vanguard',
      nameZh: '先鋒 Vanguard',
      nameEn: 'Vanguard',
      descZh: '以行動力同體能突破極限，力量與自信兼備。',
      descEn: 'Relentless physical momentum. Strength & Confidence lead.',
      bonus: { strength: 7, confidence: 5, discipline: 4, focus: 1, wisdom: 1 }
    },
    {
      id: 'monk',
      nameZh: '行者 Iron Monk',
      nameEn: 'Iron Monk',
      descZh: '克制誘惑、穩如泰山，自律與專注雙修。',
      descEn: 'Unshakeable daily rhythm. Discipline & Focus lead.',
      bonus: { discipline: 7, focus: 5, wisdom: 3, strength: 2, confidence: 1 }
    },
    {
      id: 'creator',
      nameZh: '創造者 Creator',
      nameEn: 'Creator',
      descZh: '輸出作品與表達想法，自信與智慧同步躍升。',
      descEn: 'Ships ideas daily. Confidence & Wisdom lead.',
      bonus: { confidence: 6, wisdom: 5, focus: 4, discipline: 2, strength: 1 }
    },
    {
      id: 'scholar',
      nameZh: '博學者 Scholar',
      nameEn: 'Scholar',
      descZh: '每日閱讀、思考與覆盤，全面穩定進步。',
      descEn: 'Learns and reflects relentlessly. Wisdom & Discipline lead.',
      bonus: { wisdom: 7, discipline: 4, focus: 4, confidence: 2, strength: 1 }
    }
  ];

  const ONBOARDING_GOALS = [
    { id: 'fitness', zh: '建立體能同運動習慣', en: 'Build strength & consistent workouts', stat: 'strength' },
    { id: 'focus', zh: '戒除分心，提升深度專注', en: 'Eliminate distraction & boost deep focus', stat: 'focus' },
    { id: 'reading', zh: '每日閱讀同吸收新知識', en: 'Read daily & sharpen thinking', stat: 'wisdom' },
    { id: 'discipline', zh: '早睡早起，建立鐵血自律', en: 'Fix sleep rhythm & iron discipline', stat: 'discipline' },
    { id: 'confidence', zh: '紀錄成長，建立真實自信', en: 'Track wins & build grounded confidence', stat: 'confidence' }
  ];

  const QUEST_BLUEPRINTS = [
    { id: 'q_morning', titleZh: '準時起床並飲一杯溫水', titleEn: 'Wake on target & hydrate', stat: 'discipline', xp: 25, statXp: 18, tag: 'core' },
    { id: 'q_workout', titleZh: '完成 25 分鐘體能訓練', titleEn: 'Complete 25-min workout session', stat: 'strength', xp: 40, statXp: 28, tag: 'fitness' },
    { id: 'q_focus', titleZh: '完成 1 節 25 分鐘無干擾專注', titleEn: '1x 25-min distraction-free Focus block', stat: 'focus', xp: 35, statXp: 24, tag: 'focus' },
    { id: 'q_reading', titleZh: '閱讀 15 頁書或精讀 1 篇摘要', titleEn: 'Read 15 pages or 1 book summary', stat: 'wisdom', xp: 30, statXp: 22, tag: 'reading' },
    { id: 'q_detox', titleZh: '睡前 45 分鐘減少漫無目的滑手機', titleEn: 'Limit mindless scrolling 45m before bed', stat: 'discipline', xp: 30, statXp: 20, tag: 'screen' },
    { id: 'q_journal', titleZh: '寫一篇今日覆盤日記', titleEn: 'Write a daily reflection journal entry', stat: 'confidence', xp: 30, statXp: 22, tag: 'journal' },
    { id: 'q_posture', titleZh: '整理環境＋主動完成一件拖延事項', titleEn: 'Reset desk & finish 1 avoided task', stat: 'confidence', xp: 35, statXp: 24, tag: 'confidence' },
    { id: 'q_walk', titleZh: '完成 7,000 步或戶外散步 20 分鐘', titleEn: 'Hit 7,000 steps or 20-min walk', stat: 'strength', xp: 30, statXp: 20, tag: 'steps' }
  ];

  const BOSSES = [
    { id: 'boss_1', unlockDay: 7, nameZh: '懶散迷霧 Sloth Mist', nameEn: 'Sloth Mist', maxHp: 300, rewardXp: 80, loreZh: '第一週最大的阻礙：拖延與「明天再開始」。', loreEn: 'Week 1 guardian of procrastination and excuses.' },
    { id: 'boss_2', unlockDay: 14, nameZh: '碎片幽靈 Scroll Wraith', nameEn: 'Scroll Wraith', maxHp: 550, rewardXp: 120, loreZh: '用無限短片吞噬你專注力的數碼幽靈。', loreEn: 'Feeds on fragmented attention and endless feeds.' },
    { id: 'boss_3', unlockDay: 28, nameZh: '倦怠巨像 Burnout Golem', nameEn: 'Burnout Golem', maxHp: 900, rewardXp: 180, loreZh: '第 28 日的撞牆期，唯有節奏與恢復能擊破。', loreEn: 'Mid-journey wall tested by recovery and steady rhythm.' },
    { id: 'boss_4', unlockDay: 42, nameZh: '自我懷疑 Shadow Doubt', nameEn: 'Shadow Doubt', maxHp: 1300, rewardXp: 240, loreZh: '低聲問你「堅持下去有意義嗎」的內心幻影。', loreEn: 'Whispers whether consistency really matters.' },
    { id: 'boss_5', unlockDay: 56, nameZh: '鬆懈領主 Comfort Lord', nameEn: 'Comfort Lord', maxHp: 1750, rewardXp: 320, loreZh: '接近終點前最危險的安逸陷阱。', loreEn: 'The final temptation to coast before Day 66.' },
    { id: 'boss_6', unlockDay: 66, nameZh: '舊我殘響 Past Echo', nameEn: 'Past Echo', maxHp: 2400, rewardXp: 500, loreZh: '66 日終極試煉：徹底告別舊習慣循環。', loreEn: 'Day 66 final trial: break the old loop for good.' }
  ];

  const GEAR_ITEMS = [
    { id: 'gear_headband', slot: 'Head', nameZh: '破曉頭帶', nameEn: 'Dawn Headband', reqType: 'level', reqVal: 1, reqDescZh: 'Lv.1 解鎖', reqDescEn: 'Unlock Lv.1', bonus: '+2 Focus' },
    { id: 'gear_wrist', slot: 'Wrist', nameZh: '自律護腕', nameEn: 'Iron Wristwrap', reqType: 'streak', reqVal: 3, reqDescZh: '3 日連勝解鎖', reqDescEn: '3-Day Streak', bonus: '+3 Discipline' },
    { id: 'gear_cloak', slot: 'Cloak', nameZh: '專注斗篷', nameEn: 'Deep Focus Cloak', reqType: 'xp', reqVal: 350, reqDescZh: '350 XP 解鎖', reqDescEn: '350 Total XP', bonus: '+4 Focus' },
    { id: 'gear_boots', slot: 'Boots', nameZh: '行者戰靴', nameEn: 'Stride Boots', reqType: 'workouts', reqVal: 2, reqDescZh: '完成 2 次訓練', reqDescEn: '2 Workouts', bonus: '+4 Strength' },
    { id: 'gear_tome', slot: 'Relic', nameZh: '沉思典籍', nameEn: 'Reflector Tome', reqType: 'journals', reqVal: 3, reqDescZh: '3 篇日記解鎖', reqDescEn: '3 Journal Entries', bonus: '+5 Wisdom' },
    { id: 'gear_gauntlet', slot: 'Hands', nameZh: '鍛造拳套', nameEn: 'Forge Gauntlets', reqType: 'workouts', reqVal: 6, reqDescZh: '完成 6 次訓練', reqDescEn: '6 Workouts', bonus: '+6 Strength' },
    { id: 'gear_crown', slot: 'Crown', nameZh: '破關冠冕', nameEn: 'Slayer Crest', reqType: 'bosses', reqVal: 2, reqDescZh: '擊敗 2 隻 Boss', reqDescEn: 'Defeat 2 Bosses', bonus: '+6 Confidence' },
    { id: 'gear_sunrise', slot: 'Aura', nameZh: '66日破曉光環', nameEn: 'Day 66 Sunrise Aura', reqType: 'streak', reqVal: 21, reqDescZh: '21 日連勝解鎖', reqDescEn: '21-Day Streak', bonus: '+10 All Stats' }
  ];

  const ACHIEVEMENTS = [
    { id: 'ach_first', titleZh: '第一步 First Step', titleEn: 'First Step', descZh: '完成第 1 個每日任務', descEn: 'Complete your first quest' },
    { id: 'ach_streak3', titleZh: '三日火花 3-Day Spark', titleEn: '3-Day Spark', descZh: '達成 3 日連勝', descEn: 'Reach a 3-day streak' },
    { id: 'ach_streak7', titleZh: '七日不滅 Weekly Flame', titleEn: 'Weekly Flame', descZh: '達成 7 日連勝', descEn: 'Reach a 7-day streak' },
    { id: 'ach_perfect', titleZh: '完美一日 Perfect Day', titleEn: 'Perfect Day', descZh: '單日完成所有任務', descEn: 'Clear all quests in a day' },
    { id: 'ach_lv5', titleZh: '五級覺醒 Level 5', titleEn: 'Level 5 Awakened', descZh: '角色達到 Lv.5', descEn: 'Reach character Level 5' },
    { id: 'ach_workout', titleZh: '鐵血訓練 Iron Session', titleEn: 'Iron Session', descZh: '完成 1 次正式訓練紀錄', descEn: 'Complete 1 workout session' },
    { id: 'ach_journal', titleZh: '自我對話 Chronicler', titleEn: 'Chronicler', descZh: '寫下 3 篇覆盤日記', descEn: 'Write 3 journal entries' },
    { id: 'ach_cards', titleZh: '卡牌收藏家 Collector', titleEn: 'Card Collector', descZh: '收集至少 5 張勵志卡牌', descEn: 'Collect 5 motivational cards' },
    { id: 'ach_focus', titleZh: '深度心流 Deep Flow', titleEn: 'Deep Flow', descZh: '完成 2 次番茄鐘或專注鎖定', descEn: 'Finish 2 Focus/Lock sessions' },
    { id: 'ach_boss', titleZh: '初試屠魔 Boss Slayer', titleEn: 'Boss Slayer', descZh: '擊敗第 1 隻心魔 Boss', descEn: 'Defeat your first Boss' },
    { id: 'ach_book', titleZh: '開卷有益 Bookworm', titleEn: 'Bookworm', descZh: '閱讀 3 本精選書摘', descEn: 'Read 3 book summaries' },
    { id: 'ach_day21', titleZh: '習慣成形 Day 21', titleEn: 'Day 21 Habit', descZh: '累積 21 日有達標紀錄', descEn: 'Log 21 qualifying days' }
  ];

  const LEAGUES = [
    { id: 'bronze', nameZh: '青銅組 Bronze', nameEn: 'Bronze', minXp: 0, color: '#cd7f32' },
    { id: 'silver', nameZh: '白銀組 Silver', nameEn: 'Silver', minXp: 350, color: '#cbd5e1' },
    { id: 'gold', nameZh: '黃金組 Gold', nameEn: 'Gold', minXp: 850, color: '#fbbf24' },
    { id: 'obsidian', nameZh: '黑曜組 Obsidian', nameEn: 'Obsidian', minXp: 1600, color: '#a78bfa' },
    { id: 'ember', nameZh: '烈焰組 Ember', nameEn: 'Ember', minXp: 2600, color: '#ff7a1a' },
    { id: 'legend', nameZh: '傳奇組 Legend', nameEn: 'Legend', minXp: 4000, color: '#22c55e' }
  ];

  const LOCAL_RIVALS = [
    { id: 'npc_kai', name: 'Kenji (Local Rival)', classId: 'monk', baseXp: 180, dailyRate: 38 },
    { id: 'npc_wing', name: 'Wing (Local Rival)', classId: 'strategist', baseXp: 320, dailyRate: 52 },
    { id: 'npc_leo', name: 'Leo (Local Rival)', classId: 'vanguard', baseXp: 540, dailyRate: 64 },
    { id: 'npc_chloe', name: 'Chloe (Local Rival)', classId: 'creator', baseXp: 920, dailyRate: 78 },
    { id: 'npc_atlas', name: 'Atlas (Local Rival)', classId: 'scholar', baseXp: 1480, dailyRate: 92 }
  ];

  const SEASON_REWARDS = [
    { id: 'sr_1', minXp: 200, titleZh: '青銅補給包', titleEn: 'Bronze Supply', rewardXp: 40 },
    { id: 'sr_2', minXp: 600, titleZh: '白銀破曉徽章', titleEn: 'Silver Dawn Crest', rewardXp: 75 },
    { id: 'sr_3', minXp: 1200, titleZh: '黃金自律印記', titleEn: 'Gold Discipline Seal', rewardXp: 120 },
    { id: 'sr_4', minXp: 2200, titleZh: '烈焰賽季榮耀', titleEn: 'Ember Season Glory', rewardXp: 200 }
  ];

  const EXERCISES = [
    { id: 'ex_pushup', nameZh: '標準掌上壓 Push-up', nameEn: 'Push-up', muscle: 'chest', equipmentFree: true, sets: 3, reps: 12, weight: 0, cueZh: '核心收緊，胸口貼近地面再推起。' },
    { id: 'ex_incline_pushup', nameZh: '上斜掌上壓 Incline Push-up', nameEn: 'Incline Push-up', muscle: 'chest', equipmentFree: true, sets: 3, reps: 15, weight: 0, cueZh: '雙手撐穩高處，肩胛下沉。' },
    { id: 'ex_dips', nameZh: '椅邊臂屈伸 Bench Dips', nameEn: 'Bench Dips', muscle: 'arms', equipmentFree: true, sets: 3, reps: 12, weight: 0, cueZh: '手肘向後收，感受三頭肌發力。' },
    { id: 'ex_squat', nameZh: '徒手深蹲 Bodyweight Squat', nameEn: 'Bodyweight Squat', muscle: 'legs', equipmentFree: true, sets: 4, reps: 15, weight: 0, cueZh: '膝蓋對齊腳尖，臀部向後坐。' },
    { id: 'ex_lunge', nameZh: '弓箭步蹲 Reverse Lunge', nameEn: 'Reverse Lunge', muscle: 'legs', equipmentFree: true, sets: 3, reps: 12, weight: 0, cueZh: '軀幹直立，後膝輕觸近地面。' },
    { id: 'ex_calf', nameZh: '站姿提踵 Calf Raise', nameEn: 'Calf Raise', muscle: 'legs', equipmentFree: true, sets: 3, reps: 20, weight: 0, cueZh: '頂峰停頓 1 秒再慢落。' },
    { id: 'ex_plank', nameZh: '平板支撐 Plank (秒)', nameEn: 'Plank (sec)', muscle: 'core', equipmentFree: true, sets: 3, reps: 45, weight: 0, cueZh: '骨盆微後傾，避免塌腰。' },
    { id: 'ex_hollow', nameZh: '死蟲式 Dead Bug', nameEn: 'Dead Bug', muscle: 'core', equipmentFree: true, sets: 3, reps: 14, weight: 0, cueZh: '下背全程貼實地板。' },
    { id: 'ex_crunch', nameZh: '單車捲腹 Bicycle Crunch', nameEn: 'Bicycle Crunch', muscle: 'core', equipmentFree: true, sets: 3, reps: 20, weight: 0, cueZh: '慢速控制轉體，不要拉扯頸部。' },
    { id: 'ex_superman', nameZh: '超人背伸展 Superman Hold', nameEn: 'Superman Hold', muscle: 'back', equipmentFree: true, sets: 3, reps: 15, weight: 0, cueZh: '夾緊肩胛與臀部，強化下背。' },
    { id: 'ex_pullup', nameZh: '引體上升 Pull-up', nameEn: 'Pull-up', muscle: 'back', equipmentFree: false, sets: 3, reps: 6, weight: 0, cueZh: '胸口拉向單槓，控制下放。' },
    { id: 'ex_row_db', nameZh: '單臂啞鈴划船 Dumbbell Row', nameEn: 'Dumbbell Row', muscle: 'back', equipmentFree: false, sets: 3, reps: 12, weight: 12, cueZh: '手肘貼近身體拉向髖部。' },
    { id: 'ex_bench_db', nameZh: '啞鈴臥推 Dumbbell Press', nameEn: 'Dumbbell Press', muscle: 'chest', equipmentFree: false, sets: 4, reps: 10, weight: 14, cueZh: '肩胛穩定，下放呈 45 度夾角。' },
    { id: 'ex_ohp_db', nameZh: '啞鈴肩推 Overhead Press', nameEn: 'Overhead Press', muscle: 'shoulders', equipmentFree: false, sets: 3, reps: 10, weight: 10, cueZh: '肋骨內收，垂直向上推舉。' },
    { id: 'ex_pike', nameZh: '派克俯臥撐 Pike Push-up', nameEn: 'Pike Push-up', muscle: 'shoulders', equipmentFree: true, sets: 3, reps: 10, weight: 0, cueZh: '臀部抬高呈倒 V，鍛鍊三角肌。' },
    { id: 'ex_lat_raise', nameZh: '側平舉 Lateral Raise', nameEn: 'Lateral Raise', muscle: 'shoulders', equipmentFree: false, sets: 3, reps: 14, weight: 6, cueZh: '手肘微曲，向兩側延伸抬起。' },
    { id: 'ex_curl_db', nameZh: '啞鈴二頭彎舉 Bicep Curl', nameEn: 'Bicep Curl', muscle: 'arms', equipmentFree: false, sets: 3, reps: 12, weight: 8, cueZh: '大臂固定，避免借力晃動。' },
    { id: 'ex_goblet', nameZh: '高腳杯深蹲 Goblet Squat', nameEn: 'Goblet Squat', muscle: 'legs', equipmentFree: false, sets: 4, reps: 12, weight: 14, cueZh: '雙手托住啞鈴於胸前，挺胸下蹲。' },
    { id: 'ex_rdl', nameZh: '羅馬尼亞硬舉 Dumbbell RDL', nameEn: 'Dumbbell RDL', muscle: 'legs', equipmentFree: false, sets: 3, reps: 12, weight: 16, cueZh: '髖關節摺疊向後推，感受膕繩肌拉伸。' },
    { id: 'ex_burpee', nameZh: '波比跳 Burpee', nameEn: 'Burpee', muscle: 'cardio', equipmentFree: true, sets: 3, reps: 12, weight: 0, cueZh: '保持呼吸節奏，落地輕盈。' },
    { id: 'ex_jj', nameZh: '開合跳 Jumping Jacks', nameEn: 'Jumping Jacks', muscle: 'cardio', equipmentFree: true, sets: 3, reps: 35, weight: 0, cueZh: '快速熱身提升心率。' },
    { id: 'ex_mtn', nameZh: '登山跑 Mountain Climbers', nameEn: 'Mountain Climbers', muscle: 'cardio', equipmentFree: true, sets: 3, reps: 30, weight: 0, cueZh: '雙手撐實，膝蓋交替快速提向胸口。' },
    { id: 'ex_glute', nameZh: '臀橋 Glute Bridge', nameEn: 'Glute Bridge', muscle: 'legs', equipmentFree: true, sets: 3, reps: 16, weight: 0, cueZh: '腳跟發力推起骨盆，頂峰夾緊臀部。' },
    { id: 'ex_w_push', nameZh: '鑽石掌上壓 Diamond Push-up', nameEn: 'Diamond Push-up', muscle: 'arms', equipmentFree: true, sets: 3, reps: 10, weight: 0, cueZh: '雙手食指拇指相觸，強化三頭與內胸。' }
  ];

  const WORKOUT_TEMPLATES = [
    { id: 'wt_zero', nameZh: '零器材全身喚醒 (20 分鐘)', nameEn: 'Zero-Gear Full Body (20m)', items: ['ex_jj', 'ex_pushup', 'ex_squat', 'ex_superman', 'ex_plank'] },
    { id: 'wt_upper', nameZh: '上肢力量推動與拉背', nameEn: 'Upper Push & Pull', items: ['ex_bench_db', 'ex_row_db', 'ex_ohp_db', 'ex_curl_db', 'ex_dips'] },
    { id: 'wt_lower', nameZh: '下肢與核心穩定', nameEn: 'Lower & Core Power', items: ['ex_goblet', 'ex_rdl', 'ex_lunge', 'ex_glute', 'ex_hollow'] },
    { id: 'wt_hiit', nameZh: '高強度燃脂 HIIT', nameEn: 'Bodyweight HIIT Burn', items: ['ex_burpee', 'ex_mtn', 'ex_squat', 'ex_crunch', 'ex_jj'] },
    { id: 'wt_quick', nameZh: '早安 10 分鐘啟動', nameEn: '10-Min Morning Ignition', items: ['ex_incline_pushup', 'ex_squat', 'ex_pike', 'ex_plank'] }
  ];

  const FOOD_DB = [
    { id: 'f_egg', nameZh: '烚雞蛋 (1隻)', nameEn: 'Boiled Egg (1)', kcal: 78, p: 6, c: 1, f: 5 },
    { id: 'f_oats', nameZh: '燕麥片 (50g 乾重)', nameEn: 'Rolled Oats (50g)', kcal: 190, p: 7, c: 33, f: 3 },
    { id: 'f_toast', nameZh: '多士配花生醬 (1份)', nameEn: 'Peanut Butter Toast', kcal: 245, p: 8, c: 26, f: 12 },
    { id: 'f_rice', nameZh: '白飯 (1碗 200g)', nameEn: 'Steamed Rice (1 bowl)', kcal: 260, p: 5, c: 57, f: 0 },
    { id: 'f_brownrice', nameZh: '糙米飯 (1碗 200g)', nameEn: 'Brown Rice (1 bowl)', kcal: 230, p: 5, c: 48, f: 2 },
    { id: 'f_chicken', nameZh: '烤雞胸肉 (150g)', nameEn: 'Grilled Chicken Breast (150g)', kcal: 245, p: 46, c: 0, f: 5 },
    { id: 'f_salmon', nameZh: '香煎三文魚 (150g)', nameEn: 'Pan-Seared Salmon (150g)', kcal: 310, p: 31, c: 0, f: 20 },
    { id: 'f_beef', nameZh: '瘦牛肉片 (150g)', nameEn: 'Lean Beef (150g)', kcal: 270, p: 36, c: 0, f: 13 },
    { id: 'f_tofu', nameZh: '蒸硬豆腐 (200g)', nameEn: 'Steamed Firm Tofu (200g)', kcal: 160, p: 17, c: 4, f: 9 },
    { id: 'f_broccoli', nameZh: '灼西蘭花 (150g)', nameEn: 'Steamed Broccoli (150g)', kcal: 52, p: 4, c: 10, f: 0 },
    { id: 'f_charsiu', nameZh: '叉燒飯 (走汁少飯)', nameEn: 'BBQ Pork Rice (light)', kcal: 560, p: 28, c: 68, f: 18 },
    { id: 'f_wanton', nameZh: '鮮蝦雲吞麵 (1碗)', nameEn: 'Wonton Noodle Soup', kcal: 420, p: 22, c: 54, f: 12 },
    { id: 'f_hainanese', nameZh: '去皮海南雞飯', nameEn: 'Hainanese Chicken Rice (skinless)', kcal: 590, p: 34, c: 66, f: 19 },
    { id: 'f_satay_beef', nameZh: '沙爹牛肉麵 (1碗)', nameEn: 'Satay Beef Noodles', kcal: 520, p: 24, c: 60, f: 20 },
    { id: 'f_soymilk', nameZh: '低糖豆漿 (250ml)', nameEn: 'Low-Sugar Soy Milk', kcal: 95, p: 7, c: 9, f: 3 },
    { id: 'f_milk', nameZh: '高鈣低脂奶 (250ml)', nameEn: 'Low-Fat Milk (250ml)', kcal: 115, p: 9, c: 12, f: 3 },
    { id: 'f_whey', nameZh: '乳清蛋白粉 (1勺)', nameEn: 'Whey Protein (1 scoop)', kcal: 120, p: 24, c: 3, f: 2 },
    { id: 'f_banana', nameZh: '香蕉 (1條)', nameEn: 'Banana (1 medium)', kcal: 105, p: 1, c: 27, f: 0 },
    { id: 'f_apple', nameZh: '蘋果 (1個)', nameEn: 'Apple (1 medium)', kcal: 95, p: 0, c: 25, f: 0 },
    { id: 'f_avocado', nameZh: '牛油果 (半個)', nameEn: 'Avocado (half)', kcal: 120, p: 2, c: 6, f: 11 },
    { id: 'f_almonds', nameZh: '原味杏仁 (25g)', nameEn: 'Raw Almonds (25g)', kcal: 145, p: 5, c: 5, f: 13 },
    { id: 'f_yogurt', nameZh: '無糖希臘乳酪 (150g)', nameEn: 'Plain Greek Yogurt (150g)', kcal: 105, p: 15, c: 6, f: 2 },
    { id: 'f_sweetpotato', nameZh: '烤番薯 (1條 150g)', nameEn: 'Baked Sweet Potato (150g)', kcal: 135, p: 2, c: 31, f: 0 },
    { id: 'f_poke', nameZh: '三文魚牛油果沙律碗', nameEn: 'Salmon Avocado Bowl', kcal: 480, p: 29, c: 44, f: 20 },
    { id: 'f_americano', nameZh: '黑咖啡 (無糖)', nameEn: 'Black Coffee', kcal: 5, p: 0, c: 1, f: 0 },
    { id: 'f_latte', nameZh: '鮮奶咖啡 Latte (中杯)', nameEn: 'Cafe Latte (Medium)', kcal: 140, p: 8, c: 12, f: 7 },
    { id: 'f_milktea', nameZh: '港式奶茶 (走糖/少甜)', nameEn: 'HK Milk Tea (less sweet)', kcal: 165, p: 4, c: 18, f: 8 },
    { id: 'f_lemon_tea', nameZh: '凍檸茶 (少甜)', nameEn: 'Iced Lemon Tea (less sweet)', kcal: 95, p: 0, c: 24, f: 0 },
    { id: 'f_dimsum', nameZh: '蝦餃燒賣拼盤 (4粒)', nameEn: 'Dim Sum Har Gow & Siu Mai (4pc)', kcal: 260, p: 13, c: 24, f: 12 },
    { id: 'f_pasta', nameZh: '蕃茄雞肉意粉 (1碟)', nameEn: 'Tomato Chicken Pasta', kcal: 540, p: 32, c: 72, f: 12 },
    { id: 'f_bento', nameZh: '健身雞胸西蘭花飯盒', nameEn: 'Chicken Broccoli Meal Box', kcal: 440, p: 42, c: 52, f: 7 }
  ];

  const BOOKS = [
    {
      id: 'bk_1',
      titleZh: '微習慣複合效應 (原創精要)',
      titleEn: 'Compounding Micro-Habits',
      themeZh: '行為設計',
      themeEn: 'Behavior Design',
      summaryZh: '改變人生唔靠單日爆發，而係將好習慣縮細到「唔可能失敗」嘅門檻，配合環境提示與身份認同（「我係一個每日會運動嘅人」），令 1% 嘅累積喺 66 日後產生複利。',
      summaryEn: 'Lasting change relies on shrinking habits below the friction threshold, pairing cues with identity shifts so 1% daily gains compound over 66 days.',
      actionZh: '為今日最難嘅一個任務設計「兩分鐘啟動版本」。',
      actionEn: 'Define a 2-minute starter version for your hardest quest today.'
    },
    {
      id: 'bk_2',
      titleZh: '深度工作心流法則 (原創精要)',
      titleEn: 'Deep Work Architecture',
      themeZh: '專注力',
      themeEn: 'Deep Focus',
      summaryZh: '頻繁切換手機同訊息會留低「注意力殘留」，令大腦效率暴跌。設定固定無通知時段、明確產出目標，以及每日關機儀式，先至可以搶回思考深度。',
      summaryEn: 'Context-switching leaves attention residue. Protect distraction-free blocks, define concrete outputs, and build a clear daily shutdown ritual.',
      actionZh: '開一次 25 分鐘 Focus Lock，期間唔睇任何社交訊息。',
      actionEn: 'Run one 25-min Focus Lock block without checking feeds.'
    },
    {
      id: 'bk_3',
      titleZh: '多巴胺平衡指南 (原創精要)',
      titleEn: 'Dopamine Balance Protocol',
      themeZh: '自律與神經科學',
      themeEn: 'Neuroscience',
      summaryZh: '高刺激短片同無止境刷屏會拉高大腦獎賞基線，令閱讀、運動變得無聊。刻意容許適度悶氣，先做困難任務再享樂，可以重建對真實努力嘅滿足感。',
      summaryEn: 'High-stimulation feeds spike your reward baseline and make real effort feel dull. Embrace boredom and earn leisure after hard work.',
      actionZh: '朝早頭 30 分鐘唔睇短片，先完成第一個核心任務。',
      actionEn: 'Avoid short-form video for your first 30 waking minutes.'
    },
    {
      id: 'bk_4',
      titleZh: '清晨睡眠重設術 (原創精要)',
      titleEn: 'Circadian Reset Playbook',
      themeZh: '恢復與能量',
      themeEn: 'Recovery',
      summaryZh: '穩定嘅起床時間比補眠更重要。朝早接觸自然光、下午控制咖啡因、夜晚調暗螢幕亮度，能直接提升日間専注力同運動表現。',
      summaryEn: 'A fixed wake time anchors your body clock better than sleeping in. Morning daylight and evening dim light sharply lift daytime energy.',
      actionZh: '記錄今日實際睡眠時數，並預定今晚放低手機時間。',
      actionEn: 'Log last night’s sleep and set tonight’s screen curfew.'
    },
    {
      id: 'bk_5',
      titleZh: '斯多葛抗逆思維 (原創精要)',
      titleEn: 'Stoic Field Manual',
      themeZh: '心態與抗壓',
      themeEn: 'Mindset',
      summaryZh: '將精力集中喺「控制二分法」：自己嘅選擇、態度同今日行動屬於可控；他人評價同突發天氣屬於不可控。唔好為咗可控之外嘅事內耗。',
      summaryEn: 'Split reality into what you control—your choices, effort, and response—and what you do not. Stop burning energy on noise.',
      actionZh: '喺日記寫低一件你今日決定放手唔再糾結嘅事。',
      actionEn: 'Journal one worry you choose to release today.'
    },
    {
      id: 'bk_6',
      titleZh: '運動員復原原則 (原創精要)',
      titleEn: 'Consistency Over Ego',
      themeZh: '體能訓練',
      themeEn: 'Training',
      summaryZh: '新手最常犯錯係頭幾日練到傷而中斷。漸進超負荷講求「做完仲有餘力下次再嚟」，穩定紀錄組數重量，勝過偶爾一次力竭。',
      summaryEn: 'Sustainable strength beats ego lifting. Leave one rep in reserve, log your sets honestly, and prioritize showing up next session.',
      actionZh: '打開訓練分頁完成一組基礎動作並記錄重量或次數。',
      actionEn: 'Log a controlled workout session with honest reps.'
    },
    {
      id: 'bk_7',
      titleZh: '刻意練習飛輪 (原創精要)',
      titleEn: 'Deliberate Skill Loop',
      themeZh: '學習方法',
      themeEn: 'Learning',
      summaryZh: '單純重複唔會變強；真正進步嚟自「清晰弱點目標＋即時反饋＋走出舒適圈 10%」。每次練習後花兩分鐘檢討，效率倍增。',
      summaryEn: 'Mindless repetition plateaus quickly. Improvement requires targeting a specific edge, getting feedback, and adjusting fast.',
      actionZh: '寫低你呢個星期最想改善嘅一個具體小技能。',
      actionEn: 'Note one specific skill bottleneck to target this week.'
    },
    {
      id: 'bk_8',
      titleZh: '信心建立實戰法 (原創精要)',
      titleEn: 'Evidence-Based Confidence',
      themeZh: '自我效能',
      themeEn: 'Confidence',
      summaryZh: '真正嘅自信唔係對鏡叫口號，而係「向自己承諾過、而且有證據做到咗」嘅紀錄疊加。每完成一個任務，你都在為自己投票。',
      summaryEn: 'Real confidence is built from undeniable receipts of kept promises to yourself. Every completed quest is a vote for who you are.',
      actionZh: '重溫自己過去幾日完成過嘅紀錄，認可自己嘅投入。',
      actionEn: 'Review your recent completed quests and own the proof.'
    }
  ];

  const CARDS = [
    { id: 'c_w1', stat: 'wisdom', rarity: 'common', titleZh: '問題比答案更值錢', titleEn: 'Better Questions', quoteZh: '聰明人急住講答案，智者先問清楚邊件事先真正重要。', quoteEn: 'Ask what truly matters before rushing to act.' },
    { id: 'c_w2', stat: 'wisdom', rarity: 'common', titleZh: '每日十頁複利', titleEn: 'Ten Pages a Day', quoteZh: '一日讀少少好似無感，一年後你就多咗十幾本書嘅視野。', quoteEn: 'Small daily reading silently rewires how you see the world.' },
    { id: 'c_w3', stat: 'wisdom', rarity: 'rare', titleZh: '覆盤即加速', titleEn: 'Reflection Multiplies', quoteZh: '經驗唔會自動變智慧，反思過嘅經驗先會。', quoteEn: 'Experience teaches little until you reflect on it.' },
    { id: 'c_w4', stat: 'wisdom', rarity: 'rare', titleZh: '控制二分法', titleEn: 'Control Filter', quoteZh: '將九成精力放返喺自己雙手控制到嘅選擇之上。', quoteEn: 'Pour energy strictly into what rests within your hands.' },
    { id: 'c_w5', stat: 'wisdom', rarity: 'epic', titleZh: '長期主義視角', titleEn: 'Long Horizon', quoteZh: '用六十六日同五年嘅尺度做決定，今日嘅誘惑會自動縮小。', quoteEn: 'Measure today against Day 66 and trivial distractions shrink.' },

    { id: 'c_c1', stat: 'confidence', rarity: 'common', titleZh: '兌現小承諾', titleEn: 'Kept Promises', quoteZh: '每次你講到做到，自信就厚實一分。', quoteEn: 'Every kept promise to yourself builds quiet certainty.' },
    { id: 'c_c2', stat: 'confidence', rarity: 'common', titleZh: '先做再完美', titleEn: 'Action Before Polish', quoteZh: '粗糙地開始，永遠贏過喺腦入面完美地拖延。', quoteEn: 'An imperfect start beats a flawless plan never launched.' },
    { id: 'c_c3', stat: 'confidence', rarity: 'rare', titleZh: '證據勝過口號', titleEn: 'Proof Over Hype', quoteZh: '你唔需要說服自己好勁，你只需要睇返自己做過嘅紀錄。', quoteEn: 'You do not need hype when you have logged receipts.' },
    { id: 'c_c4', stat: 'confidence', rarity: 'rare', titleZh: '直視難題', titleEn: 'Face the Friction', quoteZh: '你一直避開嗰件事，通常就係最能令你升級嗰件事。', quoteEn: 'The task you avoid most often hides your next level.' },
    { id: 'c_c5', stat: 'confidence', rarity: 'epic', titleZh: '破曉姿態', titleEn: 'Sunrise Posture', quoteZh: '抬頭行前一步，今日嘅你已經超越尋日猶豫嘅自己。', quoteEn: 'Step forward tall; today outgrows yesterday’s hesitation.' },

    { id: 'c_s1', stat: 'strength', rarity: 'common', titleZh: '重力唔會講大話', titleEn: 'Honest Gravity', quoteZh: '每次掌上壓同深蹲，都係對身體最誠實嘅投資。', quoteEn: 'Reps never lie; every set compounds into resilience.' },
    { id: 'c_s2', stat: 'strength', rarity: 'common', titleZh: '十分鐘熱身法則', titleEn: 'Just Start Moving', quoteZh: '唔想郁嗰日，只要換好衫做 5 分鐘，狀態自然會跟上。', quoteEn: 'On low-energy days, commit to 5 minutes and momentum follows.' },
    { id: 'c_s3', stat: 'strength', rarity: 'rare', titleZh: '呼吸與核心', titleEn: 'Brace & Breathe', quoteZh: '穩住呼吸同核心，唔只撐起重量，仲撐起成日精神。', quoteEn: 'A braced core and steady breath carry you through heavy days.' },
    { id: 'c_s4', stat: 'strength', rarity: 'rare', titleZh: '休養亦是訓練', titleEn: 'Recover to Grow', quoteZh: '充足睡眠同蛋白質，係令努力真正轉化成肌肉嘅關鍵。', quoteEn: 'Sleep and fuel turn effort into real strength.' },
    { id: 'c_s5', stat: 'strength', rarity: 'epic', titleZh: '鋼鐵耐力', titleEn: 'Iron Endurance', quoteZh: '當你想停低數到三，再多做一下標準動作。', quoteEn: 'When fatigue speaks, answer with one more clean rep.' },

    { id: 'c_d1', stat: 'discipline', rarity: 'common', titleZh: '心情唔係老闆', titleEn: 'Mood Is Not Boss', quoteZh: '等有動力先做只係業餘；跟清單如期行動先係專業。', quoteEn: 'Amateurs wait for motivation; professionals follow the checklist.' },
    { id: 'c_d2', stat: 'discipline', rarity: 'common', titleZh: '兩次法則', titleEn: 'Never Miss Twice', quoteZh: '偶爾失手唔緊要，絕唔俾自己連續兩日放棄。', quoteEn: 'Slip once if human, never twice in a row.' },
    { id: 'c_d3', stat: 'discipline', rarity: 'rare', titleZh: '清晨第一勝', titleEn: 'Win the Morning', quoteZh: '贏咗朝早頭一個鐘，成日嘅節奏就掌握喺你手。', quoteEn: 'Win the first waking hour and the day bends your way.' },
    { id: 'c_d4', stat: 'discipline', rarity: 'rare', titleZh: '環境設計', titleEn: 'Design Friction', quoteZh: '把手機放遠一米，把水樽放喺面前，自律會輕鬆十倍。', quoteEn: 'Put friction on distractions and ease on good habits.' },
    { id: 'c_d5', stat: 'discipline', rarity: 'epic', titleZh: '硬核誓約', titleEn: 'Iron Oath', quoteZh: '真正自由唔係想做咩就做咩，而係有能力叫停唔想做嘅壞習慣。', quoteEn: 'Discipline is the freedom to say no to short-term impulses.' },

    { id: 'c_f1', stat: 'focus', rarity: 'common', titleZh: '單任務力量', titleEn: 'One Tab, One Task', quoteZh: '同時開十個分頁，不如專心做完眼前一件事。', quoteEn: 'One clear target beats ten half-started tabs.' },
    { id: 'c_f2', stat: 'focus', rarity: 'common', titleZh: '廿五分鐘結界', titleEn: '25-Minute Shield', quoteZh: '只要頂住頭 5 分鐘抗拒，個腦就會入到心流狀態。', quoteEn: 'Survive the first 5 minutes of resistance and flow arrives.' },
    { id: 'c_f3', stat: 'focus', rarity: 'rare', titleZh: '靜音即是超能力', titleEn: 'Silence Is Power', quoteZh: '關掉紅點通知，就等於每日多返兩個鐘完整時間。', quoteEn: 'Mute the pings to reclaim hours of unbroken clarity.' },
    { id: 'c_f4', stat: 'focus', rarity: 'rare', titleZh: '完成先過完美', titleEn: 'Finish the Block', quoteZh: '喺計時器響之前，唔好轉換方向。', quoteEn: 'Stay on the single track until the timer rings.' },
    { id: 'c_f5', stat: 'focus', rarity: 'epic', titleZh: '雷射心流', titleEn: 'Laser Flow State', quoteZh: '所有雜音退場，只剩低你同眼前最關鍵嘅目標。', quoteEn: 'Noise fades away; only you and the craft remain.' }
  ];

  const BREATH_PATTERNS = [
    { id: 'box', nameZh: '箱式呼吸 4-4-4-4', nameEn: 'Box Breathing 4-4-4-4', phases: [['inhale', 4, '吸氣 Inhale'], ['hold', 4, '屏息 Hold'], ['exhale', 4, '呼氣 Exhale'], ['hold', 4, '屏息 Hold']] },
    { id: '478', nameZh: '4-7-8 放鬆呼吸', nameEn: '4-7-8 Relax Breath', phases: [['inhale', 4, '吸氣 Inhale'], ['hold', 7, '屏息 Hold'], ['exhale', 8, '慢呼 Exhale']] },
    { id: 'coherent', nameZh: '平衡呼吸 5-5', nameEn: 'Coherent 5-5', phases: [['inhale', 5, '吸氣 Inhale'], ['exhale', 5, '呼氣 Exhale']] }
  ];

  /* =========================================================================
   * 3. DATE, FORMAT & MEDIA HELPERS (LOCAL DATES ONLY)
   * ========================================================================= */
  function formatLocalDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseLocalDate(str) {
    const [y, m, d] = (str || '').split('-').map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d, 12, 0, 0, 0);
  }

  function todayStr() {
    return formatLocalDate(new Date());
  }

  function addDays(dateStr, delta) {
    const d = parseLocalDate(dateStr);
    d.setDate(d.getDate() + delta);
    return formatLocalDate(d);
  }

  function diffDays(startStr, endStr) {
    const a = parseLocalDate(startStr);
    const b = parseLocalDate(endStr);
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSeconds(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function encodeBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeBase64Utf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function compressImageFile(file, maxDim = 640, quality = 0.68) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Invalid image file'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read failed'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Decode failed'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h / w) * maxDim);
              w = maxDim;
            } else {
              w = Math.round((w / h) * maxDim);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          let out = canvas.toDataURL('image/jpeg', quality);
          if (out.length > MAX_PHOTO_CHARS) {
            out = canvas.toDataURL('image/jpeg', 0.45);
          }
          if (out.length > MAX_PHOTO_CHARS) {
            reject(new Error('Image still too large after compression'));
            return;
          }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  /* =========================================================================
   * 4. STATE MODEL, PERSISTENCE & HARD MODE EVALUATOR
   * ========================================================================= */
  function createEmptyState() {
    const today = todayStr();
    return {
      version: 1,
      onboarded: false,
      profile: {
        name: 'Challenger',
        classId: 'strategist',
        avatar: 'male',
        wakeTime: '07:00',
        intensity: 'balanced',
        goals: ['focus', 'discipline'],
        onboardingAnswers: {
          sleepHours: 7,
          screenHours: 4,
          exercisePerWeek: 2,
          readingMinutes: 10,
          focusLevel: 3,
          confidenceLevel: 3,
          disciplineLevel: 3,
          lifestyle: 'student',
          sleepQuality: 'fair',
          exerciseStyle: 'light',
          biggestBlocker: 'phone'
        },
        healthBaseline: {
          steps: 5500,
          sleepHours: 7,
          workoutsPerWeek: 2,
          source: 'manual',
          importedAt: null,
          dataDateRange: ''
        }
      },
      paywallUnlocked: false,
      subscription: {
        plan: 'annual',
        unlockedAt: null,
        mode: 'personal-free'
      },
      programStartDate: today,
      selectedDate: today,
      lastActiveDate: today,
      totalXp: 0,
      statXp: { wisdom: 0, confidence: 0, strength: 0, discipline: 0, focus: 0 },
      baselineStats: { wisdom: 32, confidence: 30, strength: 28, discipline: 30, focus: 29 },
      projectedStats: { wisdom: 74, confidence: 72, strength: 70, discipline: 76, focus: 75 },
      quests: [],
      dayLogs: {}, // { [dateStr]: { completedIds: [], skippedIds: [], perfectDayAwarded: false, xpNet: 0 } }
      checkIns: {}, // { [dateStr]: { energy, mood, note } }
      bosses: {
        defeatedIds: [],
        damageDealt: {}
      },
      gear: {
        equipped: {} // { slot: gearId }
      },
      season: {
        claimedRewards: [],
        friends: [] // { id, name, classId, xp, streak, level, addedAt }
      },
      workouts: {
        customTemplates: [],
        history: [] // { id, date, name, durationSec, totalSets, totalVolume, xpEarned }
      },
      tools: {
        calorieTarget: 2100,
        calorieEntries: [], // { id, date, name, kcal, p, c, f, photoDataUrl, source }
        bookNotes: {}, // { [bookId]: string }
        booksRead: [],
        customBooks: [],
        focusSessions: 0,
        meditationSessions: 0,
        counterLogs: [], // { id, date, exercise, reps }
        focusLockLogs: [],
        focusLockLastXpAt: 0
      },
      journal: [], // { id, date, title, mood, text, photoDataUrl, createdAt }
      cards: {
        collectedIds: [],
        lastDrawDate: null,
        pinnedCardId: null
      },
      settings: {
        lang: 'zh-Hant',
        hardMode: false,
        reminderEnabled: false,
        reminderTime: '21:00',
        lastReminderSentDate: null,
        soundEnabled: true,
        hapticsEnabled: true
      },
      hardMode: {
        skipDaysUsed: 0,
        lastSkipDate: null,
        resets: 0,
        pendingNotice: null
      }
    };
  }

  let state = createEmptyState();

  // Ephemeral UI + Timer state (not stored in localStorage)
  const ui = {
    tab: 'home', // home | rating | journal | season | tools | workout
    subView: 'main', // rating: main|insight|character|achievements; season: main|profile; workout: templates|exercises|builder|history; tools: main|calories|pomodoro|books|meditation|focuslock|counter|cards|settings
    homeFilter: 'todo', // todo | done | skipped
    ratingMode: 'current', // current | day1 | day66
    questMenuId: null,
    journalMood: 'steady',
    qeStat: 'discipline',
    onboardStep: 0,
    onboardDraft: null,
    editingQuestId: null,
    workoutSearch: '',
    workoutMuscle: 'all',
    workoutEquipFree: false,
    builderName: '',
    builderItems: ['ex_pushup', 'ex_squat', 'ex_plank'],
    foodSearch: '',
    caloriePhotoPreview: '',
    journalSearch: '',
    journalMoodFilter: 'all',
    journalPhotoPreview: '',
    editingJournalId: null,
    cardFilter: 'all',
    cardFlipping: false,
    selectedBookId: null,
    friendCodeInput: '',
    exportedInviteCode: '',
    showPaywall: false,
    paywallPlan: 'annual',
    calorieDraft: { name: '', kcal: '', p: '15', c: '30', f: '10', source: 'manual' },
    calorieAiLoading: false,
    calorieAiStatus: '',
    calorieAiError: false,
    healthImportStatus: '',
    healthImportError: false,
    exportedSyncCode: '',
    syncCodeInput: '',
    pendingSyncState: null
  };

  const timers = {
    pomodoro: { running: false, mode: 'work', workMin: 25, breakMin: 5, remainingSec: 1500 },
    meditation: { running: false, patternId: 'box', durationMin: 3, remainingSec: 180, voice: false, phaseIdx: 0, phaseSecLeft: 4 },
    focusLock: { active: false, pledge: '', durationMin: 15, remainingSec: 900, elapsedSec: 0, startedAt: 0, leaveCount: 0, leaveEvents: [], warnBanner: false, exitConfirm: false },
    counter: { exerciseId: 'ex_pushup', count: 0, target: 25 },
    workout: {
      active: false,
      templateName: '',
      startedAt: 0,
      elapsedSec: 0,
      exercises: [], // { exerciseId, nameZh, nameEn, sets: [{ reps, weight, done }] }
      restSec: 0,
      restRunning: false
    }
  };

  function deepMerge(target, src) {
    if (!src || typeof src !== 'object') return target;
    const out = Array.isArray(target) ? target.slice() : Object.assign({}, target);
    Object.keys(src).forEach((k) => {
      if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
        out[k] = deepMerge(target[k], src[k]);
      } else {
        out[k] = src[k];
      }
    });
    return out;
  }

  function getGeminiApiKey() {
    try {
      return String(localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function setGeminiApiKey(key) {
    try {
      const cleaned = String(key || '').trim();
      if (cleaned) localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
      return true;
    } catch (e) {
      return false;
    }
  }

  function sanitizeStateForExport(st, opts = {}) {
    const stripPhotos = Boolean(opts && opts.stripPhotos);
    const clone = JSON.parse(JSON.stringify(st || {}));
    if (clone.settings && 'geminiApiKey' in clone.settings) {
      delete clone.settings.geminiApiKey;
    }
    if (stripPhotos) {
      if (clone.tools && Array.isArray(clone.tools.calorieEntries)) {
        clone.tools.calorieEntries = clone.tools.calorieEntries.map((e) => Object.assign({}, e, { photoDataUrl: '' }));
      }
      if (Array.isArray(clone.journal)) {
        clone.journal = clone.journal.map((j) => Object.assign({}, j, { photoDataUrl: '' }));
      }
    }
    return clone;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      const merged = deepMerge(createEmptyState(), parsed);
      // Backward compatibility: existing onboarded v2 users are already unlocked
      if (merged.onboarded && parsed.paywallUnlocked === undefined) {
        merged.paywallUnlocked = true;
      }
      return merged;
    } catch (e) {
      return createEmptyState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateAppBadge();
      return true;
    } catch (e) {
      showToast(isZh() ? '儲存空間不足，請縮減相片或清理舊紀錄。' : 'Storage quota full. Remove large photos or export backup.');
      return false;
    }
  }

  function updateAppBadge() {
    try {
      if (!('setAppBadge' in navigator)) return;
      if (!state.onboarded) { navigator.clearAppBadge && navigator.clearAppBadge(); return; }
      const log = state.dayLogs[todayStr()] || { completedIds: [], skippedIds: [] };
      const remaining = Math.max(0, (state.quests || []).length - (log.completedIds || []).length - (log.skippedIds || []).length);
      if (remaining > 0) navigator.setAppBadge(remaining); else if (navigator.clearAppBadge) navigator.clearAppBadge();
    } catch (e) { /* badge is best-effort */ }
  }

  let wakeLockSentinel = null;
  async function syncWakeLock() {
    try {
      const needs = timers.pomodoro.running || timers.meditation.running || timers.focusLock.active || timers.workout.active;
      if (needs && !wakeLockSentinel && navigator.wakeLock) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
      } else if (!needs && wakeLockSentinel) {
        await wakeLockSentinel.release(); wakeLockSentinel = null;
      }
    } catch (e) { /* wake lock unsupported or denied */ }
  }

  async function shareText(title, text) {
    try {
      if (navigator.share) { await navigator.share({ title, text }); return true; }
    } catch (e) { if (e && e.name === 'AbortError') return true; }
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  function isZh() {
    return state.settings.lang !== 'en';
  }

  function t(key, ...args) {
    const dict = I18N[state.settings.lang] || I18N['zh-Hant'];
    const val = dict[key];
    return typeof val === 'function' ? val(...args) : (val || key);
  }

  function evaluateHardModeMissedDays() {
    if (!state.onboarded || !state.settings.hardMode) return;
    const today = todayStr();
    if (!state.lastActiveDate || state.lastActiveDate >= today) {
      state.lastActiveDate = today;
      return;
    }

    const missedSpan = diffDays(state.lastActiveDate, today);
    let resetTriggered = false;
    let skipUsedNow = false;

    for (let i = 0; i < missedSpan; i++) {
      const checkDate = addDays(state.lastActiveDate, i);
      if (checkDate < state.programStartDate || checkDate >= today) continue;
      const log = state.dayLogs[checkDate];
      const doneCount = log ? (log.completedIds || []).length : 0;
      if (doneCount < 2) {
        if (state.hardMode.skipDaysUsed < 1 && state.hardMode.lastSkipDate !== checkDate) {
          state.hardMode.skipDaysUsed += 1;
          state.hardMode.lastSkipDate = checkDate;
          skipUsedNow = true;
        } else {
          resetTriggered = true;
          break;
        }
      }
    }

    if (resetTriggered) {
      state.programStartDate = today;
      state.selectedDate = today;
      state.hardMode.skipDaysUsed = 0;
      state.hardMode.lastSkipDate = null;
      state.hardMode.resets = (state.hardMode.resets || 0) + 1;
      state.hardMode.pendingNotice = { type: 'reset', date: today };
    } else if (skipUsedNow) {
      state.hardMode.pendingNotice = { type: 'skipUsed', date: today };
    }

    state.lastActiveDate = today;
    saveState();
  }

  /* =========================================================================
   * 5. RPG ENGINE (LEVELS, STATS, STREAK, QUESTS, BOSS, GEAR, ACHIEVEMENTS)
   * ========================================================================= */
  function xpThresholdForLevel(lv) {
    // Cumulative XP required to reach level `lv` (Lv.1 = 0)
    if (lv <= 1) return 0;
    let sum = 0;
    for (let i = 1; i < lv; i++) {
      sum += 100 + (i - 1) * 45;
    }
    return sum;
  }

  function getLevelInfo(totalXp = state.totalXp) {
    const xp = Math.max(0, Math.floor(totalXp));
    let lv = 1;
    while (xp >= xpThresholdForLevel(lv + 1) && lv < 99) {
      lv += 1;
    }
    const curFloor = xpThresholdForLevel(lv);
    const nextFloor = xpThresholdForLevel(lv + 1);
    const span = Math.max(1, nextFloor - curFloor);
    const into = xp - curFloor;
    return {
      level: lv,
      totalXp: xp,
      intoLevelXp: into,
      needForNextXp: span,
      progressPct: clamp(Math.round((into / span) * 100), 0, 100)
    };
  }

  function getStatRating(statKey) {
    const base = state.baselineStats[statKey] || 28;
    const sxp = state.statXp[statKey] || 0;
    return clamp(Math.round(base + Math.sqrt(sxp) * 2.35), 1, 99);
  }

  function getOverallRating() {
    const sum = STAT_KEYS.reduce((acc, k) => acc + getStatRating(k), 0);
    return Math.round(sum / STAT_KEYS.length);
  }

  function getProgramDay(dateStr = todayStr()) {
    const diff = diffDays(state.programStartDate, dateStr) + 1;
    return clamp(diff, 1, PROGRAM_DAYS);
  }

  function getDayLog(dateStr) {
    if (!state.dayLogs[dateStr]) {
      state.dayLogs[dateStr] = { completedIds: [], skippedIds: [], perfectDayAwarded: false, xpNet: 0 };
    }
    return state.dayLogs[dateStr];
  }

  function isQualifyingDay(dateStr) {
    const log = state.dayLogs[dateStr];
    if (log && (log.completedIds || []).length >= 2) return true;
    if (state.settings.hardMode && state.hardMode.lastSkipDate === dateStr) return true;
    return false;
  }

  function getStreak() {
    const today = todayStr();
    let streak = 0;
    let cursor = isQualifyingDay(today) ? today : addDays(today, -1);
    while (cursor >= state.programStartDate && isQualifyingDay(cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return streak;
  }

  function getQualifyingDaysCount() {
    return Object.keys(state.dayLogs).filter((d) => isQualifyingDay(d)).length;
  }

  function getProgram70Progress() {
    const start = state.programStartDate || todayStr();
    const end = addDays(start, PROGRAM_DAYS - 1);
    const qualifyingDays = Object.keys(state.dayLogs || {}).filter((d) => d >= start && d <= end && isQualifyingDay(d)).length;
    const pct = clamp(Math.round((qualifyingDays / PROGRAM_DAYS) * 100), 0, 100);
    const exactPct = clamp(Math.round((qualifyingDays / PROGRAM_DAYS) * 1000) / 10, 0, 100);
    const daysLeftFor70 = Math.max(0, TARGET_70_DAYS - qualifyingDays);
    const reached70 = qualifyingDays >= TARGET_70_DAYS;
    const progDay = getProgramDay();
    const remainingProgramDays = Math.max(0, PROGRAM_DAYS - progDay);
    return {
      qualifyingDays,
      targetDays: TARGET_70_DAYS,
      pct,
      exactPct,
      daysLeftFor70,
      reached70,
      remainingProgramDays
    };
  }

  function renderSeventyTrackerCard(compact = false) {
    const zh = isZh();
    const p = getProgram70Progress();
    const statusText = p.reached70
      ? (zh ? '已達成 70% 門檻！繼續保持至 Day 66。' : '70% threshold reached! Keep going to Day 66.')
      : (zh ? `距 70% 門檻仲差 ${p.daysLeftFor70} 日（${p.qualifyingDays}/${p.targetDays} 日達標）` : `${p.daysLeftFor70} day(s) left to 70% (${p.qualifyingDays}/${p.targetDays} days)`);

    return `
      <section class="seventy-card">
        <div class="row-between">
          <div class="row-start">
            <span style="color:var(--gold);display:inline-flex;">${icon('trophy', 16)}</span>
            <div>
              <div class="eyebrow eyebrow-gold">${zh ? '70% 達標追蹤 · 66 日挑戰' : '70% CHALLENGE TRACKER'}</div>
              <div style="font-weight:800;font-size:13px;margin-top:2px;">${statusText}</div>
            </div>
          </div>
          <span class="badge-pill ${p.reached70 ? 'badge-success' : 'badge-gold'}">${p.exactPct}%</span>
        </div>
        <div style="padding-top:12px;">
          <div class="seventy-bar-wrap">
            <div class="seventy-bar-fill" style="width:${p.pct}%;"></div>
            <div class="seventy-marker"><span class="seventy-marker-label">70%</span></div>
          </div>
        </div>
        <div class="row-between muted-text" style="font-size:11px;">
          <span>${zh ? `已達標 ${p.qualifyingDays} / 66 日（每日 ≥2 項）` : `${p.qualifyingDays} / 66 qualifying days (≥2 quests/day)`}</span>
          <span>${p.reached70 ? (zh ? '已達標' : 'QUALIFIED') : (zh ? `目標 ${p.targetDays} 日` : `Goal ${p.targetDays}D`)}</span>
        </div>
        ${!compact ? `
          <div class="chip-row" style="margin-top:2px;">
            <span class="badge-pill">${zh ? `已達標 ${p.qualifyingDays} 日` : `${p.qualifyingDays}D Done`}</span>
            <span class="badge-pill badge-gold">${zh ? `距 70% 差 ${p.daysLeftFor70} 日` : `${p.daysLeftFor70}D to 70%`}</span>
            <span class="badge-pill">${zh ? `餘下 ${p.remainingProgramDays} 日` : `${p.remainingProgramDays}D Left`}</span>
            <button type="button" class="btn btn-sm" style="margin-left:auto;min-height:30px;padding:4px 10px;" data-action="open-paywall">${zh ? '查看規則' : 'Rules'}</button>
          </div>
        ` : ''}
      </section>
    `;
  }

  function grantXp(xpDelta, statKey, statDelta) {
    const prevLv = getLevelInfo(state.totalXp).level;
    state.totalXp = Math.max(0, state.totalXp + xpDelta);
    if (statKey && STAT_KEYS.includes(statKey)) {
      state.statXp[statKey] = Math.max(0, (state.statXp[statKey] || 0) + statDelta);
    }
    const log = getDayLog(state.selectedDate || todayStr());
    log.xpNet = (log.xpNet || 0) + xpDelta;
    const newLv = getLevelInfo(state.totalXp).level;
    if (newLv > prevLv) {
      openLevelUpModal(newLv);
    }
  }

  function toggleQuestComplete(dateStr, questId) {
    const today = todayStr();
    if (dateStr > today) {
      showToast(t('futureNotice'));
      return;
    }
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest) return;

    const log = getDayLog(dateStr);
    const doneIdx = log.completedIds.indexOf(questId);
    const skipIdx = log.skippedIds.indexOf(questId);
    const prevLv = getLevelInfo().level;

    if (doneIdx >= 0) {
      // Uncomplete and reverse XP
      log.completedIds.splice(doneIdx, 1);
      state.totalXp = Math.max(0, state.totalXp - quest.xp);
      state.statXp[quest.stat] = Math.max(0, (state.statXp[quest.stat] || 0) - quest.statXp);
      log.xpNet = (log.xpNet || 0) - quest.xp;

      if (log.perfectDayAwarded) {
        log.perfectDayAwarded = false;
        state.totalXp = Math.max(0, state.totalXp - PERFECT_DAY_BONUS);
        log.xpNet = (log.xpNet || 0) - PERFECT_DAY_BONUS;
      }
      saveState();
      render();
      return;
    }

    // Remove skipped marker if user comes back to complete it
    if (skipIdx >= 0) {
      log.skippedIds.splice(skipIdx, 1);
    }

    log.completedIds.push(questId);
    state.totalXp += quest.xp;
    state.statXp[quest.stat] = (state.statXp[quest.stat] || 0) + quest.statXp;
    log.xpNet = (log.xpNet || 0) + quest.xp;

    // Check Perfect Day (all active quests completed on this date)
    let perfectTriggered = false;
    if (state.quests.length > 0 && state.quests.every((q) => log.completedIds.includes(q.id)) && !log.perfectDayAwarded) {
      log.perfectDayAwarded = true;
      state.totalXp += PERFECT_DAY_BONUS;
      log.xpNet += PERFECT_DAY_BONUS;
      perfectTriggered = true;
    }

    const newLv = getLevelInfo().level;
    saveState();
    render();

    if (newLv > prevLv) {
      playSfx('levelup');
      openLevelUpModal(newLv, perfectTriggered);
    } else if (perfectTriggered) {
      playSfx('perfect');
      openPerfectDayModal();
    } else {
      playSfx('quest');
      spawnFloatingXp(quest.xp);
      showToast(`+${quest.xp} XP · ${STAT_META[quest.stat].en} +${quest.statXp}`);
    }
  }

  function skipQuest(dateStr, questId) {
    const today = todayStr();
    if (dateStr > today) {
      showToast(t('futureNotice'));
      return;
    }
    const log = getDayLog(dateStr);
    if (log.completedIds.includes(questId) || log.skippedIds.includes(questId)) return;

    if (state.settings.hardMode) {
      const isNewSkipDate = state.hardMode.lastSkipDate !== dateStr;
      if (isNewSkipDate && state.hardMode.skipDaysUsed >= 1) {
        showToast(isZh() ? '硬核模式只允許 1 日跳過豁免，已用完！' : 'Hard Mode allows only 1 skip day (already used).');
        return;
      }
      if (isNewSkipDate) {
        state.hardMode.skipDaysUsed += 1;
        state.hardMode.lastSkipDate = dateStr;
      }
    }

    const penalty = state.settings.hardMode ? HARD_SKIP_PENALTY : NORMAL_SKIP_PENALTY;
    log.skippedIds.push(questId);
    state.totalXp = Math.max(0, state.totalXp - penalty);
    log.xpNet = (log.xpNet || 0) - penalty;
    saveState();
    playSfx('skip');
    render();
    showToast(isZh() ? `已跳過任務 (-${penalty} XP)` : `Quest skipped (-${penalty} XP)`);
  }

  function strikeBoss(bossId) {
    const boss = BOSSES.find((b) => b.id === bossId);
    if (!boss) return;
    if (state.bosses.defeatedIds.includes(bossId)) return;

    const progDay = getProgramDay();
    const xpGate = Math.ceil(boss.maxHp * 0.25);
    if (progDay < boss.unlockDay && state.totalXp < xpGate) {
      showToast(isZh() ? `需要到達 Day ${boss.unlockDay} 或累積 ${xpGate} XP 先可以挑戰！` : `Reach Day ${boss.unlockDay} or ${xpGate} XP to challenge.`);
      return;
    }

    const power = Math.max(40, Math.round(getOverallRating() * 2.2 + getStreak() * 12 + getLevelInfo().level * 15));
    const currentDmg = state.bosses.damageDealt[bossId] || 0;
    const nextDmg = Math.min(boss.maxHp, currentDmg + power);
    state.bosses.damageDealt[bossId] = nextDmg;

    if (nextDmg >= boss.maxHp) {
      state.bosses.defeatedIds.push(bossId);
      grantXp(boss.rewardXp, 'confidence', 35);
      showToast(isZh() ? `擊敗 ${boss.nameZh}！獲得 +${boss.rewardXp} XP！` : `Defeated ${boss.nameEn}! +${boss.rewardXp} XP!`);
    } else {
      showToast(isZh() ? `造成 ${power} 點傷害！` : `Dealt ${power} DMG!`);
    }
    saveState();
    render();
  }

  function isGearUnlocked(item) {
    const lv = getLevelInfo().level;
    const streak = getStreak();
    if (item.reqType === 'level') return lv >= item.reqVal;
    if (item.reqType === 'streak') return streak >= item.reqVal || getQualifyingDaysCount() >= item.reqVal;
    if (item.reqType === 'xp') return state.totalXp >= item.reqVal;
    if (item.reqType === 'workouts') return state.workouts.history.length >= item.reqVal;
    if (item.reqType === 'journals') return state.journal.length >= item.reqVal;
    if (item.reqType === 'bosses') return state.bosses.defeatedIds.length >= item.reqVal;
    return false;
  }

  function toggleEquipGear(gearId) {
    const item = GEAR_ITEMS.find((g) => g.id === gearId);
    if (!item || !isGearUnlocked(item)) return;
    if (state.gear.equipped[item.slot] === gearId) {
      delete state.gear.equipped[item.slot];
    } else {
      state.gear.equipped[item.slot] = gearId;
    }
    saveState();
    render();
  }

  function evaluateAchievements() {
    const totalCompleted = Object.values(state.dayLogs).reduce((acc, l) => acc + (l.completedIds ? l.completedIds.length : 0), 0);
    const anyPerfect = Object.values(state.dayLogs).some((l) => l.perfectDayAwarded);
    const streak = getStreak();
    const lv = getLevelInfo().level;
    const unlocked = new Set();
    if (totalCompleted >= 1) unlocked.add('ach_first');
    if (streak >= 3 || getQualifyingDaysCount() >= 3) unlocked.add('ach_streak3');
    if (streak >= 7 || getQualifyingDaysCount() >= 7) unlocked.add('ach_streak7');
    if (anyPerfect) unlocked.add('ach_perfect');
    if (lv >= 5) unlocked.add('ach_lv5');
    if (state.workouts.history.length >= 1) unlocked.add('ach_workout');
    if (state.journal.length >= 3) unlocked.add('ach_journal');
    if (state.cards.collectedIds.length >= 5) unlocked.add('ach_cards');
    if (state.tools.focusSessions >= 2) unlocked.add('ach_focus');
    if (state.bosses.defeatedIds.length >= 1) unlocked.add('ach_boss');
    if (state.tools.booksRead.length >= 3) unlocked.add('ach_book');
    if (getQualifyingDaysCount() >= 21) unlocked.add('ach_day21');
    return unlocked;
  }

  function getLeagueInfo(xp = state.totalXp) {
    let current = LEAGUES[0];
    let next = LEAGUES[1];
    for (let i = 0; i < LEAGUES.length; i++) {
      if (xp >= LEAGUES[i].minXp) {
        current = LEAGUES[i];
        next = LEAGUES[i + 1] || null;
      }
    }
    return { current, next, xpToNext: next ? Math.max(0, next.minXp - xp) : 0 };
  }

  function buildLeaderboard() {
    const progDay = getProgramDay();
    const rows = [
      {
        id: 'you',
        name: `${state.profile.name} (${isZh() ? '你' : 'You'})`,
        classId: state.profile.classId,
        xp: state.totalXp,
        streak: getStreak(),
        isYou: true,
        kind: 'you'
      }
    ];
    LOCAL_RIVALS.forEach((npc) => {
      rows.push({
        id: npc.id,
        name: npc.name,
        classId: npc.classId,
        xp: npc.baseXp + progDay * npc.dailyRate,
        streak: Math.max(1, Math.min(progDay, Math.floor(progDay * 0.7))),
        isYou: false,
        kind: 'npc'
      });
    });
    (state.season.friends || []).forEach((f) => {
      rows.push({
        id: f.id,
        name: `${f.name} (${isZh() ? '邀請碼好友' : 'Friend'})`,
        classId: f.classId || 'strategist',
        xp: Number(f.xp) || 0,
        streak: Number(f.streak) || 0,
        isYou: false,
        kind: 'friend'
      });
    });
    rows.sort((a, b) => b.xp - a.xp);
    return rows;
  }

  /* =========================================================================
   * 6. ONBOARDING PROGRAM GENERATOR & DEMO SEEDER
   * ========================================================================= */
  function computeOnboardingAssessment(draft) {
    const ans = draft.answers || {};
    const cls = CLASSES.find((c) => c.id === draft.classId) || CLASSES[0];
    const sq = ans.sleepQuality || 'fair';
    const exStyle = ans.exerciseStyle || 'light';
    const blocker = ans.biggestBlocker || 'phone';

    const sqMod = sq === 'good' ? { d: 4, f: 2 } : (sq === 'poor' ? { d: -3, f: -2 } : { d: 0, f: 0 });
    const exMod = (exStyle === 'gym' || exStyle === 'cardio') ? 4 : (exStyle === 'none' ? -2 : 1);
    const blkMod = blocker === 'phone' ? { f: -2, d: 0 }
      : (blocker === 'procrastination' ? { f: 0, d: -2 }
      : (blocker === 'fatigue' ? { f: -1, d: -2 } : { f: 0, d: 0 }));

    const base = {
      wisdom: clamp(22 + Math.round((ans.readingMinutes || 10) * 0.45) + cls.bonus.wisdom, 18, 55),
      confidence: clamp(20 + (ans.confidenceLevel || 3) * 4 + cls.bonus.confidence, 18, 55),
      strength: clamp(20 + (ans.exercisePerWeek || 2) * 4 + exMod + cls.bonus.strength, 18, 55),
      discipline: clamp(18 + (ans.disciplineLevel || 3) * 4 + ((ans.sleepHours || 7) >= 7 ? 5 : 0) - Math.max(0, (ans.screenHours || 4) - 4) * 2 + sqMod.d + blkMod.d + cls.bonus.discipline, 16, 55),
      focus: clamp(18 + (ans.focusLevel || 3) * 4 - Math.max(0, (ans.screenHours || 4) - 3) * 2 + sqMod.f + blkMod.f + cls.bonus.focus, 16, 55)
    };
    const gain = draft.intensity === 'intense' ? 42 : (draft.intensity === 'balanced' ? 36 : 28);
    const projected = {};
    STAT_KEYS.forEach((k) => {
      const goalBoost = draft.goals.some((gid) => {
        const g = ONBOARDING_GOALS.find((x) => x.id === gid);
        return g && g.stat === k;
      }) ? 6 : 0;
      projected[k] = clamp(base[k] + gain + goalBoost, 50, 98);
    });

    // Build tailored quest list incorporating goals, baseline, sleep/exercise style & blocker
    const count = draft.intensity === 'steady' ? 4 : (draft.intensity === 'balanced' ? 5 : 6);
    const orderedIds = ['q_morning'];
    if (blocker === 'phone') orderedIds.push('q_detox', 'q_focus');
    else if (blocker === 'procrastination') orderedIds.push('q_posture', 'q_focus');
    else if (blocker === 'fatigue') orderedIds.push('q_walk', 'q_detox');
    else orderedIds.push('q_journal', 'q_reading');

    if (sq === 'poor') orderedIds.push('q_detox');
    if (exStyle === 'none') orderedIds.push('q_walk');
    else if (exStyle === 'gym' || exStyle === 'cardio' || draft.goals.includes('fitness') || (ans.exercisePerWeek || 0) < 3) orderedIds.push('q_workout');

    orderedIds.push('q_journal');
    if (draft.goals.includes('focus') || (ans.screenHours || 0) >= 4) orderedIds.push('q_focus');
    if (draft.goals.includes('reading') || (ans.readingMinutes || 0) < 15) orderedIds.push('q_reading');
    if (draft.goals.includes('discipline') || (ans.screenHours || 0) >= 4) orderedIds.push('q_detox');
    if (draft.goals.includes('confidence')) orderedIds.push('q_posture');
    orderedIds.push('q_walk', 'q_workout', 'q_focus', 'q_reading', 'q_detox');

    const uniqueIds = [];
    orderedIds.forEach((id) => {
      if (!uniqueIds.includes(id) && uniqueIds.length < count) uniqueIds.push(id);
    });

    const quests = uniqueIds.map((id) => {
      const bp = QUEST_BLUEPRINTS.find((q) => q.id === id) || QUEST_BLUEPRINTS[0];
      return {
        id: bp.id,
        titleZh: bp.titleZh,
        titleEn: bp.titleEn,
        stat: bp.stat,
        xp: bp.xp,
        statXp: bp.statXp,
        tag: bp.tag
      };
    });

    return { base, projected, quests };
  }

  function finishOnboarding() {
    const d = ui.onboardDraft;
    const { base, projected, quests } = computeOnboardingAssessment(d);
    const today = todayStr();

    state.onboarded = true;
    state.paywallUnlocked = true;
    state.subscription = {
      plan: ui.paywallPlan || 'annual',
      unlockedAt: today,
      mode: 'personal-free'
    };
    ui.showPaywall = false;
    state.profile = {
      name: (d.name || '').trim() || 'Challenger',
      classId: d.classId,
      avatar: d.avatar === 'female' ? 'female' : 'male',
      wakeTime: d.wakeTime,
      intensity: d.intensity,
      goals: d.goals.slice(),
      onboardingAnswers: Object.assign({}, d.answers),
      healthBaseline: {
        steps: Number(d.healthSteps) || 5500,
        sleepHours: Number(d.answers.sleepHours) || 7,
        workoutsPerWeek: Number(d.answers.exercisePerWeek) || 2
      }
    };
    state.programStartDate = today;
    state.selectedDate = today;
    state.lastActiveDate = today;
    state.baselineStats = base;
    state.projectedStats = projected;
    state.quests = quests;
    state.settings.hardMode = Boolean(d.hardMode);
    if (!state.cards.collectedIds.length) {
      state.cards.collectedIds.push(CARDS[0].id);
      state.cards.pinnedCardId = CARDS[0].id;
    }

    saveState();
    playSfx('perfect');
    ui.tab = 'home';
    ui.subView = 'main';
    render();
    showToast(isZh() ? '66日重生計劃已啟動！完成今日頭兩項任務開啟連勝。' : '66-Day Reset launched! Clear 2 quests today to start your streak.');
  }

  function seedDemoState() {
    const today = todayStr();
    const start = addDays(today, -11);
    const s = createEmptyState();
    s.onboarded = true;
    s.paywallUnlocked = true;
    s.subscription = { plan: 'annual', unlockedAt: start, mode: 'personal-free' };
    s.profile = {
      name: 'Leung',
      classId: 'monk',
      avatar: 'male',
      wakeTime: '06:45',
      intensity: 'balanced',
      goals: ['focus', 'fitness', 'discipline'],
      onboardingAnswers: {
        sleepHours: 7,
        screenHours: 4,
        exercisePerWeek: 3,
        readingMinutes: 15,
        focusLevel: 3,
        confidenceLevel: 3,
        disciplineLevel: 4,
        lifestyle: 'student'
      },
      healthBaseline: { steps: 7200, sleepHours: 7.5, workoutsPerWeek: 3 }
    };
    s.programStartDate = start;
    s.selectedDate = today;
    s.lastActiveDate = today;
    s.baselineStats = { wisdom: 30, confidence: 29, strength: 33, discipline: 34, focus: 31 };
    s.projectedStats = { wisdom: 72, confidence: 71, strength: 78, discipline: 80, focus: 77 };
    s.quests = QUEST_BLUEPRINTS.slice(0, 5).map((q) => Object.assign({}, q));

    for (let i = 0; i < 11; i++) {
      const d = addDays(start, i);
      const completed = i % 3 === 0 ? s.quests.map((q) => q.id) : s.quests.slice(0, 4).map((q) => q.id);
      const xpDay = completed.reduce((acc, id) => {
        const q = s.quests.find((x) => x.id === id);
        if (q) {
          s.statXp[q.stat] += q.statXp;
          return acc + q.xp;
        }
        return acc;
      }, 0);
      const perfect = completed.length === s.quests.length;
      const bonus = perfect ? PERFECT_DAY_BONUS : 0;
      s.dayLogs[d] = { completedIds: completed, skippedIds: [], perfectDayAwarded: perfect, xpNet: xpDay + bonus };
      s.totalXp += xpDay + bonus;
    }

    s.bosses.damageDealt = { boss_1: 300, boss_2: 240 };
    s.bosses.defeatedIds = ['boss_1'];
    s.gear.equipped = { Head: 'gear_headband', Wrist: 'gear_wrist' };
    s.cards.collectedIds = ['c_d1', 'c_f1', 'c_s1', 'c_w1', 'c_c1'];
    s.cards.pinnedCardId = 'c_d3';
    s.tools.booksRead = ['bk_1', 'bk_2'];
    s.tools.bookNotes = { bk_1: '把閱讀放到早餐後 10 分鐘，成功率高好多。' };
    s.tools.focusSessions = 3;
    s.tools.meditationSessions = 2;
    s.tools.calorieEntries = [
      { id: uid('cal'), date: today, name: '烚雞蛋 (1隻) + 燕麥片', kcal: 268, p: 13, c: 34, f: 8, photoDataUrl: '', source: 'db' }
    ];
    s.workouts.history = [
      { id: uid('wk'), date: addDays(today, -2), name: '零器材全身喚醒 (20 分鐘)', durationSec: 1240, totalSets: 12, totalVolume: 0, xpEarned: 75 }
    ];
    s.journal = [
      { id: uid('jr'), date: addDays(today, -1), title: 'Day 11 狀態回穩', mood: 'great', text: '連續十幾日早起加上專注番茄鐘，夜晚少咗漫無目的碌手機。', photoDataUrl: '', createdAt: Date.now() - 86400000 }
    ];
    s.season.friends = [
      { id: 'fr_demo', name: 'Marcus', classId: 'vanguard', xp: 1120, streak: 9, level: 6, addedAt: today }
    ];

    state = s;
    saveState();
    playSfx('perfect');
    ui.tab = 'home';
    ui.subView = 'main';
    render();
    showToast(isZh() ? '已載入示範進度（Day 12）。' : 'Demo progress loaded (Day 12).');
  }

  /* =========================================================================
   * 7. RUNTIME TIMERS, SPEECH & NOTIFICATIONS
   * ========================================================================= */
  let tickInterval = null;

  function ensureTicker() {
    if (tickInterval) return;
    tickInterval = setInterval(onSecondTick, 1000);
  }

  let audioCtx = null;

  function unlockAudioContext() {
    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function triggerHaptic(pattern) {
    try {
      if (state.settings && state.settings.hapticsEnabled === false) return;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) { /* ignore vibrate errors */ }
  }

  function playTone(ctx, freq, startOffset, dur, type = 'triangle', gainPeak = 0.08) {
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) { /* ignore tone error */ }
  }

  function playSfx(kind) {
    const hapticMap = {
      quest: [18],
      levelup: [30, 40, 60],
      perfect: [25, 30, 25, 30, 50],
      card: [15, 25, 20],
      skip: [35]
    };
    triggerHaptic(hapticMap[kind] || [16]);

    if (state.settings && state.settings.soundEnabled === false) return;
    const ctx = unlockAudioContext();
    if (!ctx) return;

    if (kind === 'quest') {
      playTone(ctx, 523.25, 0, 0.11, 'triangle', 0.08);
      playTone(ctx, 659.25, 0.07, 0.16, 'triangle', 0.09);
    } else if (kind === 'levelup') {
      playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.08);
      playTone(ctx, 659.25, 0.08, 0.12, 'triangle', 0.09);
      playTone(ctx, 783.99, 0.16, 0.14, 'triangle', 0.09);
      playTone(ctx, 1046.5, 0.25, 0.28, 'sine', 0.1);
    } else if (kind === 'perfect') {
      playTone(ctx, 523.25, 0, 0.1, 'sine', 0.08);
      playTone(ctx, 659.25, 0.06, 0.1, 'sine', 0.08);
      playTone(ctx, 783.99, 0.12, 0.12, 'sine', 0.09);
      playTone(ctx, 987.77, 0.18, 0.14, 'sine', 0.09);
      playTone(ctx, 1174.66, 0.25, 0.26, 'triangle', 0.1);
    } else if (kind === 'card') {
      playTone(ctx, 440, 0, 0.09, 'sine', 0.07);
      playTone(ctx, 659.25, 0.06, 0.11, 'sine', 0.08);
      playTone(ctx, 880, 0.12, 0.18, 'triangle', 0.08);
    } else if (kind === 'skip') {
      playTone(ctx, 329.63, 0, 0.11, 'sine', 0.06);
      playTone(ctx, 246.94, 0.08, 0.16, 'sine', 0.05);
    }
  }

  function speakCue(text) {
    if (!timers.meditation.voice || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = isZh() ? 'zh-HK' : 'en-US';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    } catch (e) { /* ignore speech errors */ }
  }

  function onSecondTick() {
    // 1. Pomodoro
    if (timers.pomodoro.running) {
      timers.pomodoro.remainingSec -= 1;
      if (timers.pomodoro.remainingSec <= 0) {
        timers.pomodoro.running = false;
        if (timers.pomodoro.mode === 'work') {
          state.tools.focusSessions += 1;
          grantXp(35, 'focus', 24);
          saveState();
          showToast(isZh() ? '番茄鐘完成！獲得 +35 XP & Focus +24' : 'Focus session complete! +35 XP');
          timers.pomodoro.mode = 'break';
          timers.pomodoro.remainingSec = timers.pomodoro.breakMin * 60;
        } else {
          showToast(isZh() ? '休息結束，準備下一節專注！' : 'Break finished! Ready for next block.');
          timers.pomodoro.mode = 'work';
          timers.pomodoro.remainingSec = timers.pomodoro.workMin * 60;
        }
        render();
      } else {
        updateLiveText('pomo-time', formatSeconds(timers.pomodoro.remainingSec));
      }
    }

    // 2. Meditation
    if (timers.meditation.running) {
      timers.meditation.remainingSec -= 1;
      timers.meditation.phaseSecLeft -= 1;
      const pat = BREATH_PATTERNS.find((p) => p.id === timers.meditation.patternId) || BREATH_PATTERNS[0];
      if (timers.meditation.phaseSecLeft <= 0) {
        timers.meditation.phaseIdx = (timers.meditation.phaseIdx + 1) % pat.phases.length;
        const nextPhase = pat.phases[timers.meditation.phaseIdx];
        timers.meditation.phaseSecLeft = nextPhase[1];
        speakCue(nextPhase[2]);
        const orb = document.querySelector('[data-live="breath-orb"]');
        if (orb) {
          orb.className = `breath-orb ${nextPhase[0]}`;
        }
        updateLiveText('breath-phase', nextPhase[2]);
      }
      if (timers.meditation.remainingSec <= 0) {
        timers.meditation.running = false;
        state.tools.meditationSessions += 1;
        grantXp(30, 'discipline', 20);
        saveState();
        showToast(isZh() ? '冥想呼吸完成！獲得 +30 XP' : 'Meditation complete! +30 XP');
        render();
      } else {
        updateLiveText('med-time', formatSeconds(timers.meditation.remainingSec));
        updateLiveText('breath-sec', `${timers.meditation.phaseSecLeft}s`);
      }
    }

    // 3. Focus Lock
    if (timers.focusLock.active) {
      timers.focusLock.elapsedSec += 1;
      timers.focusLock.remainingSec -= 1;
      if (timers.focusLock.remainingSec <= 0) {
        finishFocusLockSession(true);
      } else {
        updateLiveText('lock-time', formatSeconds(timers.focusLock.remainingSec));
      }
    }

    // 4. Workout session + rest
    if (timers.workout.active) {
      timers.workout.elapsedSec += 1;
      updateLiveText('wk-elapsed', formatSeconds(timers.workout.elapsedSec));
      if (timers.workout.restRunning && timers.workout.restSec > 0) {
        timers.workout.restSec -= 1;
        updateLiveText('wk-rest', formatSeconds(timers.workout.restSec));
        if (timers.workout.restSec === 0) {
          timers.workout.restRunning = false;
          showToast(isZh() ? '休息時間到！繼續下一組。' : 'Rest complete! Next set.');
          render();
        }
      }
    }

    syncWakeLock();

    // 5. Reminder check (once per minute at :00)
    if (state.settings.reminderEnabled && new Date().getSeconds() === 0) {
      checkScheduledReminder();
    }
  }

  function updateLiveText(key, value) {
    const el = document.querySelector(`[data-live="${key}"]`);
    if (el) el.textContent = value;
  }

  function checkScheduledReminder() {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const today = todayStr();
    if (hhmm === state.settings.reminderTime && state.settings.lastReminderSentDate !== today) {
      state.settings.lastReminderSentDate = today;
      saveState();
      triggerAppNotification(
        'Life Reset — Daily Check-in',
        isZh() ? '仲未完成今日任務？記得趁今晚完成至少 2 項延續連勝！' : 'Keep your streak alive! Clear at least 2 quests today.'
      );
    }
  }

  function triggerAppNotification(title, body) {
    showToast(`${title}: ${body}`);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: './icons/icon-192.png' });
      } catch (e) { /* Safari iOS requires installed PWA context for Notification */ }
    }
  }

  /* =========================================================================
   * 8. MODALS & TOASTS
   * ========================================================================= */
  function showToast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    root.innerHTML = '';
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = msg;
    root.appendChild(node);
    setTimeout(() => {
      node.remove();
    }, 3200);
  }

  function openModal(innerHtml) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true"><div class="modal-card">${innerHtml}</div></div>`;
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function spawnFloatingXp(amount) {
    const node = document.createElement('div');
    node.className = 'xp-float';
    node.textContent = `+${amount} XP`;
    document.body.appendChild(node);
    setTimeout(() => {
      node.remove();
    }, 950);
  }

  function openSheetModal(innerHtml) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true"><div class="modal-sheet">${innerHtml}</div></div>`;
  }

  function openFullscreenModal(innerHtml) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal-backdrop" role="dialog" aria-modal="true"><div class="modal-fullscreen">${innerHtml}</div></div>`;
  }

  function renderParticlesHtml() {
    const dots = [
      [14, 72, 0], [28, 80, 0.4], [46, 68, 0.8], [64, 78, 0.2], [82, 70, 1.1],
      [22, 54, 1.4], [54, 58, 0.6], [76, 52, 1.7], [38, 86, 0.9], [90, 82, 0.3]
    ];
    return `<div class="particle-layer">${dots.map(([l, tPos, d]) => `<span class="particle-dot" style="left:${l}%;top:${tPos}%;animation-delay:${d}s;"></span>`).join('')}</div>`;
  }

  function openPerfectDayModal() {
    const zh = isZh();
    openFullscreenModal(`
      <img class="modal-fs-bg" src="./assets-v2/hero-night-city.jpg" alt="">
      <div class="modal-fs-grad"></div>
      ${renderParticlesHtml()}
      <div class="row-between">
        <span class="img-chip">${icon('sparkles', 13)} PERFECT DAY</span>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <div class="card-stack" style="gap:10px;align-items:center;">
        <div class="eyebrow eyebrow-brand">${zh ? '全數達成' : 'ALL QUESTS CLEARED'}</div>
        <div class="big-num" style="font-size:56px;">+${PERFECT_DAY_BONUS} XP</div>
        <h2 class="screen-title">${t('perfectDayTitle')}</h2>
        <p class="sub-text" style="max-width:300px;margin:0;">${t('perfectDayDesc')}</p>
        <div class="img-chip" style="margin-top:4px;">${icon('flame', 14)} ${t('streakDays', getStreak())}</div>
      </div>
      <button class="cta-primary" data-action="close-modal">${zh ? '繼續破曉之路' : 'Keep Pushing'}</button>
    `);
  }

  function openLevelUpModal(newLevel, alsoPerfect) {
    const zh = isZh();
    openFullscreenModal(`
      <img class="modal-fs-bg" src="${getCharacterImg()}" alt="">
      <div class="modal-fs-grad"></div>
      ${renderParticlesHtml()}
      <div class="row-between">
        <span class="img-chip">${icon('zap', 13)} LEVEL UP</span>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <div class="card-stack" style="gap:10px;align-items:center;">
        <div class="eyebrow eyebrow-brand">${zh ? '境界突破' : 'TIER UNLOCKED'}</div>
        <div class="big-num" style="font-size:64px;color:var(--brand);">LV.${newLevel}</div>
        <h2 class="screen-title">${t('levelUpTitle')}</h2>
        <p class="sub-text" style="max-width:300px;margin:0;">${zh ? '你嘅自律同行動力正式升級！' : 'Your consistency just unlocked a new tier.'}</p>
        ${alsoPerfect ? `<div class="badge-pill badge-success">+ PERFECT DAY +${PERFECT_DAY_BONUS} XP</div>` : ''}
      </div>
      <button class="cta-primary" data-action="close-modal">${zh ? '收下力量' : 'Claim Power'}</button>
    `);
  }

  function openAchievementDetailModal(achId) {
    const ach = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach) return;
    const zh = isZh();
    const unlocked = evaluateAchievements().has(ach.id);
    const rar = getAchievementRarity(ach.id);
    openModal(`
      <div class="row-between">
        <span class="badge-pill ${unlocked ? 'badge-gold' : ''}">${unlocked ? (zh ? '已解鎖' : 'UNLOCKED') : (zh ? '未解鎖' : 'LOCKED')} · ${rar.toUpperCase()}</span>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <div style="position:relative;height:170px;border-radius:12px;overflow:hidden;border:1px solid var(--line);">
        <img src="${getAchievementImage(ach.id)}" alt="" style="width:100%;height:100%;object-fit:cover;${unlocked ? '' : 'filter:grayscale(1) brightness(0.4);'}">
      </div>
      <h3 class="rpg-heading" style="font-size:22px;">${zh ? ach.titleZh : ach.titleEn}</h3>
      <p class="sub-text" style="margin:0;">${zh ? ach.descZh : ach.descEn}</p>
      <button class="cta-primary" data-action="close-modal">${t('close')}</button>
    `);
  }

  function openQuestEditorModal(questId = null) {
    if (state.settings.hardMode) {
      showToast(isZh() ? '硬核模式已鎖定任務修改！' : 'Quest editing is locked in Hard Mode.');
      return;
    }
    const zh = isZh();
    const existing = questId ? state.quests.find((q) => q.id === questId) : null;
    ui.editingQuestId = questId;
    const titleVal = existing ? (zh ? existing.titleZh : existing.titleEn) : '';
    const statVal = existing ? existing.stat : 'discipline';
    ui.qeStat = statVal;
    const xpVal = existing ? existing.xp : 30;

    openSheetModal(`
      <div class="row-between">
        <div>
          <div class="eyebrow eyebrow-brand">${existing ? (zh ? '編輯任務' : 'EDIT QUEST') : (zh ? '新增任務' : 'NEW QUEST')}</div>
          <h3 class="section-title" style="font-size:20px;margin-top:2px;">${existing ? (zh ? '調整每日任務' : 'Edit Daily Quest') : t('addQuest')}</h3>
        </div>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <form id="quest-editor-form" class="card-stack">
        <div class="field">
          <label class="field-label" for="qe-title">${zh ? '任務名稱' : 'Quest Title'}</label>
          <input id="qe-title" class="input" name="title" value="${escapeHtml(titleVal)}" required maxlength="60">
        </div>
        <div class="field">
          <span class="field-label">${zh ? '對應屬性' : 'Mapped Stat'}</span>
          <input id="qe-stat" type="hidden" name="stat" value="${statVal}">
          <div class="chip-row">
            ${STAT_KEYS.map((k) => `
              <button type="button" class="chip ${k === statVal ? 'active' : ''}" data-action="qe-stat" data-stat="${k}">
                ${statIcon(k, 14)} <span>${STAT_META[k].en}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="qe-xp">XP (15 - 60)</label>
          <div class="row-between">
            <button type="button" class="icon-btn" data-action="qe-xp-step" data-delta="-5" aria-label="-5 XP">-5</button>
            <input id="qe-xp" class="input flex-1" type="number" name="xp" min="15" max="60" value="${xpVal}" style="text-align:center;font-weight:900;font-style:italic;" required>
            <button type="button" class="icon-btn" data-action="qe-xp-step" data-delta="5" aria-label="+5 XP">+5</button>
          </div>
        </div>
        <button type="submit" class="cta-primary">${t('save')}</button>
      </form>
    `);
  }

  /* =========================================================================
   * 9. SVG ICON SYSTEM, ASSET HELPERS & CHARTS
   * ========================================================================= */
  function icon(name, size = 18, extraClass = '') {
    if (name === 'flame') {
      return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="${extraClass}" aria-hidden="true"><path d="M12 2c1.2 3.2 4.8 5.2 4.8 9.2A4.8 4.8 0 0 1 12 16a4.8 4.8 0 0 1-4.8-4.8c0-1.6.6-3.1 1.6-4.4-.2 1.4.4 2.5 1.4 3 .2-2.8 1-5.4 1.8-7.8Z" fill="#FF6A00"/><path d="M12 9.5c.9 1.6 2.4 2.7 2.4 4.6a2.4 2.4 0 0 1-4.8 0c0-1.1.5-2.1 1.2-2.9.2.8.6 1.3 1.1 1.6.1-1.2.1-2.2.1-3.3Z" fill="#FFB067"/><path d="M12 22a7 7 0 0 0 7-7c0-4.4-3.8-7.5-6.2-11.5-.4 2.2-1.4 3.9-2.6 5.2-.9-.7-1.4-1.8-1.4-3C6.3 8.1 5 11.2 5 15a7 7 0 0 0 7 7Z" fill="none" stroke="#FF6A00" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    }
    const paths = {
      trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.72 0-1.25.4-1.51 1Z"/>',
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/>',
      chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 5-6"/>',
      book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
      medal: '<circle cx="12" cy="14" r="6"/><path d="M9 2h6l-1.5 6h-3L9 2Z"/>',
      grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      'chevron-left': '<path d="m15 18-6-6 6-6"/>',
      'chevron-right': '<path d="m9 18 6-6-6-6"/>',
      dumbbell: '<path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
      star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
      zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/>',
      utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
      hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      x: '<path d="M18 6 6 18M6 6l12 12"/>',
      pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
      trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
      'skip-forward': '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
      upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
      bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
      user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      swords: '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" y1="14" x2="9" y2="18"/><line x1="7" y1="17" x2="4" y2="20"/>',
      sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
      sunrise: '<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
      footprints: '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/>',
      droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
      wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
      heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      more: '<circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/>',
      mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
      camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
      search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
      volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
      smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
      'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
      activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
      'volume-x': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>',
      'credit-card': '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
      brain: '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M12 5v13"/>',
      'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
      crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7Zm3 16h14"/>',
      'heart-pulse': '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l1.5-2 2 4.5 2-3h5.78"/>'
    };
    const d = paths[name] || paths.star;
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" class="${extraClass}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  }

  function statIcon(statKey, size = 18) {
    const map = {
      wisdom: 'book-open',
      confidence: 'star',
      strength: 'dumbbell',
      discipline: 'shield',
      focus: 'target'
    };
    const color = (STAT_META[statKey] && STAT_META[statKey].color) || '#F7F2EA';
    return `<span style="color:${color};display:inline-flex;align-items:center;">${icon(map[statKey] || 'star', size)}</span>`;
  }

  function getAvatar() {
    return state.profile && state.profile.avatar === 'female' ? 'female' : 'male';
  }

  function getAvatarImg(gender) {
    return `./assets-v2/profile-avatar-${gender === 'female' ? 'female' : 'male'}.jpg`;
  }

  function getCharacterImg(gender) {
    return `./assets-v2/character-${gender === 'female' ? 'female' : 'male'}.jpg`;
  }

  function getQuestImage(q) {
    const text = `${q.id || ''} ${q.tag || ''} ${q.titleEn || ''} ${q.titleZh || ''}`.toLowerCase();
    if (/run|walk|step|cardio|步|跑/.test(text)) return './assets-v2/quest-running.jpg';
    if (/pushup|workout|gym|lift|train|運動|訓練|掌上壓/.test(text)) return './assets-v2/quest-pushup.jpg';
    if (/read|book|study_book|閱讀|書/.test(text)) return './assets-v2/quest-reading.jpg';
    if (/meditat|breath|冥想|呼吸/.test(text)) return './assets-v2/quest-meditation.jpg';
    if (/wake|water|morning|hydrate|detox|scroll|起床|水|手機/.test(text)) return './assets-v2/quest-wake-water.jpg';
    if (/focus|study|screen|專注|讀書/.test(text)) return './assets-v2/quest-focus-study.jpg';
    if (/journal|diary|日記|覆盤/.test(text)) return './assets-v2/hero-night-city.jpg';
    const byStat = {
      strength: './assets-v2/quest-pushup.jpg',
      wisdom: './assets-v2/quest-reading.jpg',
      discipline: './assets-v2/quest-wake-water.jpg',
      focus: './assets-v2/quest-focus-study.jpg',
      confidence: './assets-v2/hero-night-city.jpg'
    };
    return byStat[q.stat] || './assets-v2/hero-night-city.jpg';
  }

  function getAchievementImage(id) {
    const map = {
      ach_first: './assets-v2/hero-night-city.jpg',
      ach_streak3: './assets-v2/achievement-sunrise.jpg',
      ach_streak7: './assets-v2/quest-wake-water.jpg',
      ach_perfect: './assets-v2/achievement-season-trophy.jpg',
      ach_lv5: './assets-v2/character-male.jpg',
      ach_workout: './assets-v2/workout.jpg',
      ach_journal: './assets-v2/quest-reading.jpg',
      ach_cards: './assets-v2/character-female.jpg',
      ach_focus: './assets-v2/quest-focus-study.jpg',
      ach_boss: './assets-v2/achievement-boss-sword.jpg',
      ach_book: './assets-v2/achievement-wisdom-book.jpg',
      ach_day21: './assets-v2/achievement-sunrise.jpg'
    };
    return map[id] || './assets-v2/achievement-sunrise.jpg';
  }

  function getAchievementRarity(id) {
    if (id === 'ach_day21' || id === 'ach_boss') return 'gold';
    if (id === 'ach_lv5' || id === 'ach_streak7' || id === 'ach_perfect') return 'purple';
    if (id === 'ach_workout' || id === 'ach_focus' || id === 'ach_cards') return 'blue';
    return 'gray';
  }

  function getGearImage(gearId) {
    if (gearId === 'gear_crown' || gearId === 'gear_gauntlet') return './assets-v2/achievement-boss-sword.jpg';
    if (gearId === 'gear_tome') return './assets-v2/achievement-wisdom-book.jpg';
    if (gearId === 'gear_sunrise') return './assets-v2/achievement-sunrise.jpg';
    if (gearId === 'gear_boots') return './assets-v2/quest-running.jpg';
    if (gearId === 'gear_cloak') return './assets-v2/quest-focus-study.jpg';
    if (gearId === 'gear_wrist') return './assets-v2/quest-wake-water.jpg';
    return './assets-v2/achievement-season-trophy.jpg';
  }

  function getGearRarity(gearId) {
    if (gearId === 'gear_sunrise' || gearId === 'gear_crown') return 'gold';
    if (gearId === 'gear_gauntlet' || gearId === 'gear_tome') return 'epic';
    if (gearId === 'gear_cloak' || gearId === 'gear_boots') return 'rare';
    return 'common';
  }

  function getLeagueSubTier(xp = state.totalXp) {
    const { current, next } = getLeagueInfo(xp);
    if (!next) return 'I';
    const pct = (xp - current.minXp) / Math.max(1, next.minXp - current.minXp);
    if (pct >= 0.67) return 'I';
    if (pct >= 0.33) return 'II';
    return 'III';
  }

  function renderNavIcon(name) {
    return icon(name, 20);
  }

  function renderRadarChartSvg(day1, current, day66) {
    const cx = 135;
    const cy = 125;
    const maxR = 82;
    const angles = STAT_KEYS.map((_, i) => (-90 + i * 72) * (Math.PI / 180));

    function polyPoints(valuesObj) {
      return STAT_KEYS.map((k, i) => {
        const val = clamp(valuesObj[k] || 0, 0, 100) / 100;
        const r = val * maxR;
        const x = (cx + Math.cos(angles[i]) * r).toFixed(1);
        const y = (cy + Math.sin(angles[i]) * r).toFixed(1);
        return `${x},${y}`;
      }).join(' ');
    }

    const rings = [0.25, 0.5, 0.75, 1].map((f) => {
      const pts = angles.map((a) => `${(cx + Math.cos(a) * maxR * f).toFixed(1)},${(cy + Math.sin(a) * maxR * f).toFixed(1)}`).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>`;
    }).join('');

    const axes = angles.map((a) => `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * maxR).toFixed(1)}" y2="${(cy + Math.sin(a) * maxR).toFixed(1)}" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>`).join('');

    const labels = STAT_KEYS.map((k, i) => {
      const lx = (cx + Math.cos(angles[i]) * (maxR + 22)).toFixed(1);
      const ly = (cy + Math.sin(angles[i]) * (maxR + 18) + 4).toFixed(1);
      return `<text x="${lx}" y="${ly}" text-anchor="middle" fill="${STAT_META[k].color}" font-size="11" font-weight="800">${STAT_META[k].en}</text>`;
    }).join('');

    return `
      <svg viewBox="0 0 270 250" width="240" height="220" role="img" aria-label="Stat projection radar chart">
        ${rings}${axes}
        <polygon points="${polyPoints(day66)}" fill="rgba(94,168,255,0.10)" stroke="#5EA8FF" stroke-width="1.5" stroke-dasharray="4 3"/>
        <polygon points="${polyPoints(day1)}" fill="rgba(255,255,255,0.06)" stroke="#7C776E" stroke-width="1.5"/>
        <polygon points="${polyPoints(current)}" fill="rgba(255,106,0,0.28)" stroke="#FF6A00" stroke-width="2.5"/>
        ${labels}
      </svg>
    `;
  }

  function renderTasksLineChartSvg(daysCount = 14) {
    const today = todayStr();
    const pts = [];
    let maxVal = 5;
    let total = 0;
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const c = (state.dayLogs[d] && state.dayLogs[d].completedIds) ? state.dayLogs[d].completedIds.length : 0;
      total += c;
      if (c > maxVal) maxVal = c;
      pts.push({ label: d.slice(8), val: c });
    }
    const w = 320;
    const h = 112;
    const padX = 14;
    const padTop = 14;
    const plotH = 74;
    const stepX = (w - padX * 2) / Math.max(1, pts.length - 1);
    const coords = pts.map((p, i) => ({
      x: (padX + i * stepX).toFixed(1),
      y: (padTop + plotH - (p.val / maxVal) * plotH).toFixed(1),
      label: p.label
    }));
    const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
    const area = `${coords[0].x},${padTop + plotH} ${poly} ${coords[coords.length - 1].x},${padTop + plotH}`;
    const last = coords[coords.length - 1];
    const gridLines = [0, 0.5, 1].map((f) => {
      const gy = (padTop + plotH * f).toFixed(1);
      return `<line x1="${padX}" y1="${gy}" x2="${w - padX}" y2="${gy}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;
    }).join('');
    const labels = coords.filter((_, idx) => idx % 3 === 0 || idx === coords.length - 1).map((c) =>
      `<text x="${c.x}" y="106" text-anchor="middle" fill="#7C776E" font-size="10" font-weight="700">${c.label}</text>`
    ).join('');

    return {
      total,
      svg: `
        <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Total tasks line chart">
          <defs>
            <linearGradient id="lrLineGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FF6A00" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#FF6A00" stop-opacity="0"/>
            </linearGradient>
          </defs>
          ${gridLines}
          <polygon points="${area}" fill="url(#lrLineGrad)"/>
          <polyline points="${poly}" fill="none" stroke="#FF6A00" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
          <circle cx="${last.x}" cy="${last.y}" r="4.5" fill="#FF6A00" stroke="#F7F2EA" stroke-width="1.5"/>
          ${labels}
        </svg>
      `
    };
  }

  function renderDailyXpBarChart(daysCount = 14) {
    const today = todayStr();
    const bars = [];
    let maxVal = 60;
    let sum = 0;
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const val = Math.max(0, (state.dayLogs[d] && state.dayLogs[d].xpNet) || 0);
      sum += val;
      if (val > maxVal) maxVal = val;
      bars.push({ date: d, label: d.slice(8), val });
    }
    const avg = sum / Math.max(1, bars.length);
    const w = 320;
    const h = 116;
    const colW = w / bars.length;
    const rects = bars.map((b, i) => {
      const barH = Math.max(3, Math.round((b.val / maxVal) * 74));
      const x = (i * colW + colW * 0.22).toFixed(1);
      const bw = (colW * 0.56).toFixed(1);
      const y = 88 - barH;
      const fill = b.date === today ? '#E8B84B' : (b.val > 0 ? 'rgba(232,184,75,0.68)' : 'rgba(255,255,255,0.08)');
      const showLbl = daysCount <= 7 || i % 2 === 0 || i === bars.length - 1;
      return `
        <rect x="${x}" y="${y}" width="${bw}" height="${barH}" rx="2" fill="${fill}"/>
        ${showLbl ? `<text x="${(i * colW + colW / 2).toFixed(1)}" y="106" text-anchor="middle" fill="#7C776E" font-size="9" font-weight="700">${b.label}</text>` : ''}
      `;
    }).join('');
    const avgY = (88 - clamp((avg / maxVal) * 74, 2, 74)).toFixed(1);

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Daily XP Chart">
        ${rects}
        <line x1="4" y1="${avgY}" x2="${w - 4}" y2="${avgY}" stroke="#EF4444" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="${w - 6}" y="${Math.max(11, Number(avgY) - 4)}" text-anchor="end" fill="#EF4444" font-size="9" font-weight="800">AVG ${Math.round(avg)}</text>
      </svg>
    `;
  }

  /* =========================================================================
   * 10. SCREEN RENDERERS
   * ========================================================================= */
  function renderTopBar() {
    const dayNum = getProgramDay();
    const streak = getStreak();
    return `
      <header class="top-bar">
        <button class="top-avatar-btn" data-action="open-profile" aria-label="Profile">
          <img class="top-avatar-img" src="${getAvatarImg()}" alt="${escapeHtml(state.profile.name)}">
          <div style="min-width:0;">
            <div class="top-player-name">${escapeHtml(state.profile.name)}</div>
            <div class="top-sub-day">D${dayNum}/66${state.settings.hardMode ? ' · HARD' : ''}</div>
          </div>
        </button>
        <div class="top-actions">
          <span class="top-chip" title="Streak">${icon('flame', 15)}<span>${streak}</span></span>
          <button class="top-chip" data-action="open-achievements" aria-label="Achievements">${icon('trophy', 15)}</button>
          <span class="top-chip" title="Total XP"><span style="color:var(--brand);display:inline-flex;">${icon('zap', 14)}</span><span>${state.totalXp}</span></span>
          <button class="icon-btn sm" data-action="open-settings" aria-label="${t('settings')}">${icon('gear', 17)}</button>
        </div>
      </header>
    `;
  }

  function renderBottomNav() {
    const items = [
      { id: 'home', label: t('navHome'), icon: 'home' },
      { id: 'rating', label: t('navRating'), icon: 'chart' },
      { id: 'journal', label: t('navJournal'), icon: 'book' },
      { id: 'season', label: t('navSeason'), icon: 'medal' },
      { id: 'tools', label: t('navTools'), icon: 'grid' }
    ];
    const activeTab = ui.tab === 'workout' ? 'tools' : ui.tab;
    return `
      <nav class="bottom-nav" aria-label="Primary navigation">
        ${items.map((it) => `
          <button class="nav-item ${activeTab === it.id ? 'active' : ''}" data-action="switch-tab" data-tab="${it.id}">
            ${renderNavIcon(it.icon)}
            <span class="nav-label">${it.label}</span>
          </button>
        `).join('')}
      </nav>
    `;
  }

  // ---- Screen 1: Onboarding ----
  function renderOnboarding() {
    if (!ui.onboardDraft) {
      ui.onboardDraft = {
        name: '',
        classId: 'strategist',
        avatar: 'male',
        goals: ['focus', 'discipline'],
        wakeTime: '07:00',
        intensity: 'balanced',
        hardMode: false,
        healthSteps: 5500,
        answers: {
          lifestyle: 'student',
          sleepHours: 7,
          screenHours: 4,
          exercisePerWeek: 2,
          readingMinutes: 10,
          focusLevel: 3,
          confidenceLevel: 3,
          disciplineLevel: 3,
          sleepQuality: 'fair',
          exerciseStyle: 'light',
          biggestBlocker: 'phone'
        }
      };
    }
    const d = ui.onboardDraft;
    if (!d.avatar) d.avatar = 'male';
    if (!d.answers.sleepQuality) d.answers.sleepQuality = 'fair';
    if (!d.answers.exerciseStyle) d.answers.exerciseStyle = 'light';
    if (!d.answers.biggestBlocker) d.answers.biggestBlocker = 'phone';
    const step = ui.onboardStep;
    const zh = isZh();

    if (step === 9) {
      return renderPaywallScreen(false);
    }

    if (step === 0) {
      return `
        <main class="main-content ob-full-wrap">
          <div class="ob-hero-full">
            <img class="ob-hero-img" src="./assets-v2/hero-night-city.jpg" alt="Life Reset night city sunrise">
            <div class="ob-hero-grad"></div>
            <div class="ob-hero-top row-between">
              <span class="img-chip">${icon('sunrise', 14)} LIFE RESET</span>
              <button class="img-chip" style="cursor:pointer;" data-action="toggle-lang">${zh ? 'EN' : '繁中'}</button>
            </div>
            <div class="ob-hero-bottom card-stack" style="gap:14px;">
              <div>
                <div class="eyebrow eyebrow-brand">66-DAY PROGRAM</div>
                <h1 class="ob-hero-title">
                  ${zh ? '用 66 日<span class="kw">重塑</span>你嘅行動系統' : 'Rebuild Your <span class="kw">66-Day</span> System'}
                </h1>
                <p class="sub-text" style="margin:0;">
                  ${zh ? '把每日紀律轉化為 XP、五維能力、等級同 Boss 試煉。完全離線本地儲存。' : 'Turn daily discipline into XP, 5 core stats, levels, and boss trials. 100% local & offline.'}
                </p>
              </div>
              <div class="chip-row">
                <span class="img-chip">${icon('shield', 12)} 100% OFFLINE</span>
                <span class="img-chip">${icon('zap', 12)} 5 RPG STATS</span>
                <span class="img-chip">${icon('swords', 12)} BOSS TRIALS</span>
              </div>
              <button class="cta-primary" data-action="ob-next">${zh ? '開始 66 日覺醒' : 'Begin Day 1 Setup'}</button>
              <button class="btn btn-ghost btn-sm" style="margin:0 auto;" data-action="seed-demo">${zh ? '直接試用示範進度 (Day 12)' : 'Preview Demo Progress (Day 12)'}</button>
            </div>
          </div>
        </main>
      `;
    }

    const pct = Math.round((step / 8) * 100);
    let body = '';

    if (step === 1) {
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '角色建立' : 'CHARACTER SETUP'}</div>
          <h2 class="ob-question">${zh ? '你點稱呼自己？揀選角色與職業' : 'Choose your avatar, name & class'}</h2>
        </div>
        <div class="avatar-pick-grid">
          <button type="button" class="avatar-pick-card ${d.avatar === 'male' ? 'selected' : ''}" data-action="ob-avatar" data-avatar="male">
            <img src="./assets-v2/character-male.jpg" alt="Male Hero">
            <div class="avatar-pick-meta">
              <strong style="font-size:13px;">${zh ? '男主角' : 'Male'}</strong>
              ${d.avatar === 'male' ? `<span class="img-chip" style="background:var(--cream);color:#070708;">${icon('check', 12)}</span>` : ''}
            </div>
          </button>
          <button type="button" class="avatar-pick-card ${d.avatar === 'female' ? 'selected' : ''}" data-action="ob-avatar" data-avatar="female">
            <img src="./assets-v2/character-female.jpg" alt="Female Hero">
            <div class="avatar-pick-meta">
              <strong style="font-size:13px;">${zh ? '女主角' : 'Female'}</strong>
              ${d.avatar === 'female' ? `<span class="img-chip" style="background:var(--cream);color:#070708;">${icon('check', 12)}</span>` : ''}
            </div>
          </button>
        </div>
        <div class="field">
          <label class="field-label" for="ob-name">${zh ? '玩家名稱' : 'Player Name'}</label>
          <input id="ob-name" class="input" data-ob-field="name" value="${escapeHtml(d.name)}" maxlength="24" placeholder="Challenger">
        </div>
        <div class="field">
          <span class="field-label">${zh ? '選擇職業' : 'Select Class'}</span>
          <div class="choice-grid">
            ${CLASSES.map((c) => `
              <button type="button" class="choice-card ${d.classId === c.id ? 'selected' : ''}" data-action="ob-class" data-id="${c.id}">
                <div style="min-width:0;">
                  <div style="font-weight:800;">${zh ? c.nameZh : c.nameEn}</div>
                  <div class="muted-text" style="margin-top:2px;">${zh ? c.descZh : c.descEn}</div>
                </div>
                <span style="flex-shrink:0;">${d.classId === c.id ? icon('check', 18) : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (step === 2) {
      body = `
        <div class="ob-strip-img">
          <img src="./assets-v2/hero-night-city.jpg" alt="">
          <div class="ob-strip-text">
            <div class="eyebrow eyebrow-brand">${zh ? '核心目標' : 'CORE PRIORITIES'}</div>
            <div style="font-weight:800;font-size:15px;">${zh ? '揀選 1 至 3 個突破方向' : 'Select 1 to 3 focus areas'}</div>
          </div>
        </div>
        <h2 class="ob-question">${zh ? '未來 66 日最想優先改變咩？' : 'What matters most over 66 days?'}</h2>
        <div class="choice-grid">
          ${ONBOARDING_GOALS.map((g) => {
            const sel = d.goals.includes(g.id);
            return `
              <button type="button" class="choice-card ${sel ? 'selected' : ''}" data-action="ob-goal" data-id="${g.id}">
                <div class="row-start" style="min-width:0;">
                  ${statIcon(g.stat, 18)}
                  <div style="min-width:0;">
                    <div style="font-weight:800;">${zh ? g.zh : g.en}</div>
                    <div class="muted-text" style="text-transform:uppercase;letter-spacing:0.08em;font-size:10px;">${STAT_META[g.stat].en}</div>
                  </div>
                </div>
                <span>${sel ? icon('check', 18) : icon('plus', 16)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (step === 3) {
      const a = d.answers;
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '現況基線' : 'CURRENT BASELINE'}</div>
          <h2 class="ob-question">${zh ? '誠實記錄你目前嘅日常節奏' : 'Map your current daily baseline'}</h2>
        </div>
        <div class="field">
          <label class="field-label" for="ob-life">${zh ? '目前身份 / 作息節奏' : 'Daily Role'}</label>
          <select id="ob-life" class="select" data-ob-ans="lifestyle">
            <option value="student" ${a.lifestyle === 'student' ? 'selected' : ''}>${zh ? '學生 Student' : 'Student'}</option>
            <option value="worker" ${a.lifestyle === 'worker' ? 'selected' : ''}>${zh ? '上班族 Working Pro' : 'Working Professional'}</option>
            <option value="creator" ${a.lifestyle === 'creator' ? 'selected' : ''}>${zh ? '自由工作者 / 創作者' : 'Creator / Freelancer'}</option>
          </select>
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-sleep">${zh ? '平均睡眠時數' : 'Avg Sleep'}</label>
            <span class="ob-slider-val" data-ob-val="sleepHours">${a.sleepHours}h</span>
          </div>
          <input id="ob-sleep" class="range-input" type="range" min="4" max="10" step="0.5" value="${a.sleepHours}" data-ob-range="sleepHours">
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-screen">${zh ? '每日娛樂螢幕時間' : 'Daily Screen Time'}</label>
            <span class="ob-slider-val" data-ob-val="screenHours">${a.screenHours}h</span>
          </div>
          <input id="ob-screen" class="range-input" type="range" min="1" max="10" step="1" value="${a.screenHours}" data-ob-range="screenHours">
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-ex">${zh ? '每週運動次數' : 'Workouts / Week'}</label>
            <span class="ob-slider-val" data-ob-val="exercisePerWeek">${a.exercisePerWeek}x</span>
          </div>
          <input id="ob-ex" class="range-input" type="range" min="0" max="7" step="1" value="${a.exercisePerWeek}" data-ob-range="exercisePerWeek">
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-read">${zh ? '每日閱讀分鐘' : 'Daily Reading'}</label>
            <span class="ob-slider-val" data-ob-val="readingMinutes">${a.readingMinutes}m</span>
          </div>
          <input id="ob-read" class="range-input" type="range" min="0" max="60" step="5" value="${a.readingMinutes}" data-ob-range="readingMinutes">
        </div>
      `;
    } else if (step === 4) {
      const a = d.answers;
      const sleepOpts = [
        { id: 'poor', zh: '經常夜瞓 / 醒後疲倦', en: 'Irregular / wake up tired' },
        { id: 'fair', zh: '大致穩定，偶爾熬夜', en: 'Mostly steady, occasional late nights' },
        { id: 'good', zh: '作息規律、精神充足', en: 'Consistent & restorative' }
      ];
      const exOpts = [
        { id: 'none', zh: '暫無固定運動（由每日散步起步）', en: 'No routine yet (start with daily walks)' },
        { id: 'light', zh: '伸展 / 居家輕量徒手', en: 'Light stretching / home bodyweight' },
        { id: 'cardio', zh: '跑步 / 單車 / 球類心肺', en: 'Running / cycling / sports cardio' },
        { id: 'gym', zh: '系統重訓 / 高強度鍛鍊', en: 'Strength training / high intensity' }
      ];
      const blockerOpts = [
        { id: 'phone', zh: '夜晚或空檔無意識碌手機', en: 'Mindless phone scrolling & feeds' },
        { id: 'procrastination', zh: '成日拖到最後一刻先郁手', en: 'Procrastination before starting' },
        { id: 'fatigue', zh: '放學/放工後精力見底', en: 'Low energy after school or work' },
        { id: 'noplan', zh: '冇清晰優先次序容易三分鐘熱度', en: 'No clear daily plan or structure' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '習慣診斷' : 'HABIT DIAGNOSTIC'}</div>
          <h2 class="ob-question">${zh ? '進一步了解你嘅阻力同習慣類型' : 'Pinpoint your habits & friction'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '1. 目前睡眠質素' : '1. Sleep Quality'}</span>
          <div class="choice-grid">
            ${sleepOpts.map((o) => `
              <button type="button" class="choice-card ${a.sleepQuality === o.id ? 'selected' : ''}" data-action="ob-ans-pick" data-key="sleepQuality" data-val="${o.id}">
                <span style="font-weight:700;font-size:13px;">${zh ? o.zh : o.en}</span>
                <span>${a.sleepQuality === o.id ? icon('check', 16) : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '2. 偏好運動模式' : '2. Preferred Training Style'}</span>
          <div class="choice-grid">
            ${exOpts.map((o) => `
              <button type="button" class="choice-card ${a.exerciseStyle === o.id ? 'selected' : ''}" data-action="ob-ans-pick" data-key="exerciseStyle" data-val="${o.id}">
                <span style="font-weight:700;font-size:13px;">${zh ? o.zh : o.en}</span>
                <span>${a.exerciseStyle === o.id ? icon('check', 16) : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '3. 最大阻礙係咩？' : '3. Biggest Daily Blocker'}</span>
          <div class="choice-grid">
            ${blockerOpts.map((o) => `
              <button type="button" class="choice-card ${a.biggestBlocker === o.id ? 'selected' : ''}" data-action="ob-ans-pick" data-key="biggestBlocker" data-val="${o.id}">
                <span style="font-weight:700;font-size:13px;">${zh ? o.zh : o.en}</span>
                <span>${a.biggestBlocker === o.id ? icon('check', 16) : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (step === 5) {
      const blk = d.answers.biggestBlocker || 'phone';
      const blkMsgZh = {
        phone: '針對「無意識碌手機」，系統會優先安排睡前減幕與 25 分鐘 Focus Lock，用環境隔絕代替硬撐。',
        procrastination: '針對「拖延起步」，系統會把首項任務縮細至 5 分鐘可完成動作，降低啟動摩擦。',
        fatigue: '針對「精力不足」，系統會從早起補水與輕量步行建立能量曲線，再逐步加壓。',
        noplan: '針對「缺乏結構」，系統把每日固定為 4-6 項清晰任務，完成 ≥2 項即可守住連勝。'
      }[blk];
      const blkMsgEn = {
        phone: 'To counter mindless scrolling, your plan prioritizes evening screen limits and 25m Focus Lock blocks.',
        procrastination: 'To beat procrastination, your morning quests shrink startup friction to small immediate wins.',
        fatigue: 'To fix low energy, your baseline pairs hydration and walking cues before heavier workouts.',
        noplan: 'To remove guesswork, your day locks into 4-6 concrete quests where clearing ≥2 keeps your streak.'
      }[blk];

      body = `
        <div class="ob-insight-hero">
          <img src="./assets-v2/quest-meditation.jpg" alt="">
          <div class="ob-insight-hero-txt">
            <div class="eyebrow eyebrow-brand">${zh ? '科學洞察 #1' : 'SCIENCE INSIGHT #1'}</div>
            <h2 class="screen-title" style="font-size:22px;margin-top:2px;">${zh ? '點解需要 66 日？習慣自動化曲線' : 'Why 66 Days? The Habit Curve'}</h2>
          </div>
        </div>

        <div class="ob-curve-card">
          <div class="row-between">
            <span class="eyebrow">${zh ? '行為自動化指數' : 'AUTOMATICITY CURVE'}</span>
            <span class="badge-pill badge-accent">DAY 1 → 66</span>
          </div>
          <svg viewBox="0 0 320 120" width="100%" height="120" aria-label="66 day habit automaticity curve">
            <line x1="20" y1="100" x2="305" y2="100" stroke="#2A2A2F" stroke-width="1"/>
            <line x1="95" y1="14" x2="95" y2="100" stroke="#2A2A2F" stroke-dasharray="3 3"/>
            <line x1="195" y1="14" x2="195" y2="100" stroke="#2A2A2F" stroke-dasharray="3 3"/>
            <line x1="295" y1="14" x2="295" y2="100" stroke="rgba(255,106,0,0.45)" stroke-dasharray="3 3"/>
            <path d="M22,94 C72,88 100,68 155,46 C210,25 255,20 296,18" fill="none" stroke="#FF6A00" stroke-width="3" stroke-linecap="round"/>
            <circle cx="22" cy="94" r="4" fill="#F3EDE2"/>
            <circle cx="95" cy="70" r="4" fill="#FF6A00"/>
            <circle cx="195" cy="34" r="4" fill="#E8B84B"/>
            <circle cx="295" cy="18" r="5" fill="#3DDC74"/>
            <text x="20" y="114" fill="#8C8B94" font-size="9">D1</text>
            <text x="86" y="114" fill="#8C8B94" font-size="9">D21</text>
            <text x="186" y="114" fill="#8C8B94" font-size="9">D42</text>
            <text x="284" y="114" fill="#3DDC74" font-size="9" font-weight="bold">D66</text>
          </svg>
          <p class="sub-text" style="margin:0;font-size:13px;">
            ${zh
              ? '心理學研究顯示，新習慣平均約需 66 日先會由「靠意志力硬撐」轉化為自然反應。頭 21 日阻力最大，但只要每日守住最少 2 項任務，大腦迴路就會喺第 6-9 週逐步穩定。'
              : 'Habit psychology shows new behaviors take around 66 days on average to shift from effortful willpower to automatic routine. Clearing just ≥2 quests daily protects momentum through the Day 21 dip.'}
          </p>
        </div>

        <div class="card card-stack" style="border-color:rgba(255,106,0,0.4);">
          <div class="row-start" style="color:var(--brand);">${icon('brain', 16)}<strong style="font-size:13px;">${zh ? '為你度身訂造嘅突破策略' : 'Your Counter-Friction Strategy'}</strong></div>
          <p class="muted-text" style="margin:0;color:var(--ink-2);line-height:1.45;">${zh ? blkMsgZh : blkMsgEn}</p>
        </div>
      `;
    } else if (step === 6) {
      const a = d.answers;
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '自評與強度' : 'SELF RATING & INTENSITY'}</div>
          <h2 class="ob-question">${zh ? '設定初始屬性同挑戰規則' : 'Set your starting rules'}</h2>
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-foc">${zh ? '專注力 Focus (1-5)' : 'Focus (1-5)'}</label>
            <span class="ob-slider-val" data-ob-val="focusLevel">${a.focusLevel}</span>
          </div>
          <input id="ob-foc" class="range-input" type="range" min="1" max="5" value="${a.focusLevel}" data-ob-range="focusLevel">
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-con">${zh ? '自信心 Confidence (1-5)' : 'Confidence (1-5)'}</label>
            <span class="ob-slider-val" data-ob-val="confidenceLevel">${a.confidenceLevel}</span>
          </div>
          <input id="ob-con" class="range-input" type="range" min="1" max="5" value="${a.confidenceLevel}" data-ob-range="confidenceLevel">
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-dis">${zh ? '自律度 Discipline (1-5)' : 'Discipline (1-5)'}</label>
            <span class="ob-slider-val" data-ob-val="disciplineLevel">${a.disciplineLevel}</span>
          </div>
          <input id="ob-dis" class="range-input" type="range" min="1" max="5" value="${a.disciplineLevel}" data-ob-range="disciplineLevel">
        </div>
        <div class="row-between">
          <div class="field flex-1">
            <label class="field-label" for="ob-wake">${zh ? '起床目標' : 'Wake Time'}</label>
            <input id="ob-wake" class="input" type="time" value="${d.wakeTime}" data-ob-field="wakeTime">
          </div>
          <div class="field flex-1">
            <label class="field-label" for="ob-steps">${zh ? '基線步數' : 'Baseline Steps'}</label>
            <input id="ob-steps" class="input" type="number" min="1000" max="30000" step="500" value="${d.healthSteps}" data-ob-field="healthSteps">
          </div>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '計劃強度' : 'Program Intensity'}</span>
          <div class="segmented">
            <button type="button" class="seg-btn ${d.intensity === 'steady' ? 'active' : ''}" data-action="ob-intensity" data-val="steady">${zh ? '穩健 (4)' : 'Steady (4)'}</button>
            <button type="button" class="seg-btn ${d.intensity === 'balanced' ? 'active' : ''}" data-action="ob-intensity" data-val="balanced">${zh ? '標準 (5)' : 'Balanced (5)'}</button>
            <button type="button" class="seg-btn ${d.intensity === 'intense' ? 'active' : ''}" data-action="ob-intensity" data-val="intense">${zh ? '硬派 (6)' : 'Intense (6)'}</button>
          </div>
        </div>
        <button type="button" class="choice-card ${d.hardMode ? 'selected' : ''}" data-action="ob-hardmode" style="border-color:${d.hardMode ? 'var(--cream)' : 'rgba(239,68,68,0.45)'};">
          <div>
            <div style="font-weight:800;">${zh ? '開啟硬核模式 Hard Mode' : 'Enable Hard Mode'}</div>
            <div class="muted-text">${zh ? '鎖定任務修改、跳過扣雙倍 XP、只得 1 日豁免，斷日會重設 DAY 1（保留總 XP）。' : 'Locks quest edits, 1 skip day only, missed day resets Day to 1 (keeps XP).'}</div>
          </div>
          <span class="badge-pill ${d.hardMode ? 'badge-danger' : ''}">${d.hardMode ? 'ON' : 'OFF'}</span>
        </button>
      `;
    } else if (step === 7) {
      const a = d.answers;
      const { base, projected } = computeOnboardingAssessment(d);
      const day1Avg = Math.round(STAT_KEYS.reduce((s, k) => s + base[k], 0) / 5);
      const day66Avg = Math.round(STAT_KEYS.reduce((s, k) => s + projected[k], 0) / 5);
      const savedHours = Math.max(33, Math.round(Math.max(1, (a.screenHours || 4) - 2) * 0.5 * 66));
      const readPages = Math.max(400, Math.max(15, a.readingMinutes || 10) * 66);
      body = `
        <div class="ob-insight-hero">
          <img src="./assets-v2/insight-rogue-hero.jpg" alt="">
          <div class="ob-insight-hero-txt">
            <div class="eyebrow eyebrow-brand">${zh ? '科學洞察 #2' : 'SCIENCE INSIGHT #2'}</div>
            <h2 class="screen-title" style="font-size:22px;margin-top:2px;">${zh ? '你嘅 66 日複利預測' : 'Your 66-Day Compounding Forecast'}</h2>
          </div>
        </div>

        <div class="stat-2x2">
          <div class="ob-stat-callout">
            <div class="eyebrow eyebrow-brand">${zh ? '綜合能力躍升' : 'RATING LIFT'}</div>
            <div class="big-num" style="font-size:30px;">+${day66Avg - day1Avg}</div>
            <div class="muted-text">${day1Avg} → ${day66Avg}</div>
          </div>
          <div class="ob-stat-callout">
            <div class="eyebrow eyebrow-up">${zh ? '奪回專注時數' : 'RECLAIMED FOCUS'}</div>
            <div class="big-num" style="font-size:30px;color:var(--up);">${savedHours}h</div>
            <div class="muted-text">${zh ? '減少無意識滑手機' : 'From trimmed screen drift'}</div>
          </div>
          <div class="ob-stat-callout">
            <div class="eyebrow eyebrow-gold">${zh ? '70% 達標門檻' : '70% MILESTONE'}</div>
            <div class="big-num" style="font-size:30px;color:var(--gold);">47D</div>
            <div class="muted-text">${zh ? '每日 ≥2 項任務即達標' : '≥2 quests/day qualifies'}</div>
          </div>
          <div class="ob-stat-callout">
            <div class="eyebrow">${zh ? '累積知識量' : 'READING VOLUME'}</div>
            <div class="big-num" style="font-size:30px;">${readPages}m</div>
            <div class="muted-text">${zh ? '66 日持續輸入累積' : 'Total focused learning'}</div>
          </div>
        </div>

        <div class="card card-stack">
          <div class="row-start" style="color:var(--brand);">${icon('trending-up', 16)}<strong style="font-size:13px;">${zh ? '80/20 微小複利原則' : 'The Compounding Consistency Rule'}</strong></div>
          <p class="muted-text" style="margin:0;color:var(--ink-2);line-height:1.45;">
            ${zh
              ? '唔需要每日 100% 完美。只要維持 70%（47/66 日）以上執行率，五維能力、睡眠穩定度同體能表現都會顯著拉開差距。下一頁將生成你嘅專屬能力藍圖。'
              : 'You do not need 100% perfection. Sustaining ≥70% consistency (47 of 66 days) creates measurable gains across stats, sleep rhythm, and workouts.'}
          </p>
        </div>
      `;
    } else {
      const { base, projected, quests } = computeOnboardingAssessment(d);
      const day1Avg = Math.round(STAT_KEYS.reduce((s, k) => s + base[k], 0) / 5);
      const day66Avg = Math.round(STAT_KEYS.reduce((s, k) => s + projected[k], 0) / 5);
      const sortedStats = STAT_KEYS.slice().sort((a, b) => base[b] - base[a]);
      const topStat = sortedStats[0];
      const lowStat = sortedStats[sortedStats.length - 1];
      const cls = CLASSES.find((c) => c.id === d.classId) || CLASSES[0];

      body = `
        <div class="ob-blueprint-hero">
          <img src="${getCharacterImg(d.avatar)}" alt="">
          <div class="ob-blueprint-overlay">
            <div class="eyebrow eyebrow-brand">YOUR RATING</div>
            <div class="row-between" style="align-items:flex-end;margin-top:4px;">
              <div>
                <h2 class="screen-title" style="font-size:28px;">${escapeHtml(d.name || 'Challenger')}</h2>
                <div class="muted-text">${zh ? cls.nameZh : cls.nameEn}</div>
              </div>
              <div style="text-align:right;">
                <div class="eyebrow">${zh ? 'DAY 1 → DAY 66' : 'DAY 1 → DAY 66'}</div>
                <div class="big-num" style="font-size:38px;">${day1Avg}<span style="color:var(--brand);margin:0 4px;">→</span>${day66Avg}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="rating-stat-list">
          ${STAT_KEYS.map((k) => `
            <div class="rating-stat-row">
              <div class="row-start">${statIcon(k, 18)}<span class="eyebrow" style="color:var(--ink);">${STAT_META[k].en}</span></div>
              <div class="row-start">
                <span class="muted-text" style="font-weight:800;">${base[k]}</span>
                <span class="eyebrow eyebrow-brand">→</span>
                <span class="rating-stat-num" style="font-size:28px;">${projected[k]}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="stat-2x2">
          <div class="card">
            <div class="eyebrow eyebrow-up">${zh ? '最強天賦' : 'STRENGTH'}</div>
            <div class="row-start" style="margin-top:6px;">${statIcon(topStat, 16)}<strong>${STAT_META[topStat].en}</strong></div>
            <div class="muted-text" style="margin-top:2px;">${zh ? `起點 ${base[topStat]}` : `Starts at ${base[topStat]}`}</div>
          </div>
          <div class="card">
            <div class="eyebrow eyebrow-danger">${zh ? '優先突破盲點' : 'BLINDSPOT'}</div>
            <div class="row-start" style="margin-top:6px;">${statIcon(lowStat, 16)}<strong>${STAT_META[lowStat].en}</strong></div>
            <div class="muted-text" style="margin-top:2px;">${zh ? `目標 +${projected[lowStat] - base[lowStat]}` : `Gain +${projected[lowStat] - base[lowStat]}`}</div>
          </div>
        </div>

        ${d.hardMode ? `
          <div class="card" style="border-color:rgba(239,68,68,0.5);background:var(--danger-dim);">
            <div class="row-start">
              <span style="color:var(--danger);display:inline-flex;">${icon('alert-triangle', 18)}</span>
              <div>
                <div style="font-weight:800;">${zh ? 'HARD MODE 已啟用' : 'HARD MODE ARMED'}</div>
                <div class="muted-text">${zh ? '任務會鎖定修改，漏日超過 1 次將重設至 Day 1。' : 'Quests lock on start. Missing >1 day resets Day counter.'}</div>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="card-stack">
          <div class="eyebrow">${zh ? `每日專屬任務 (${quests.length})` : `DAILY QUESTS (${quests.length})`}</div>
          ${quests.map((q) => `
            <div class="quest-img-card" style="height:82px;">
              <img class="quest-img-bg" src="${getQuestImage(q)}" alt="">
              <div class="quest-grad"></div>
              <div class="quest-card-inner">
                <div class="quest-top-row">
                  <span class="img-chip">${statIcon(q.stat, 12)} ${STAT_META[q.stat].en}</span>
                  <span class="img-chip">+${q.xp} XP</span>
                </div>
                <div class="quest-img-title" style="font-size:15px;">${escapeHtml(zh ? q.titleZh : q.titleEn)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    return `
      <main class="main-content ob-full-wrap">
        <div class="ob-step-wrap">
          <div class="row-between">
            ${step > 0
              ? `<button class="icon-btn sm" data-action="ob-prev" aria-label="${t('back')}">${icon('chevron-left', 18)}</button>`
              : `<span style="width:36px;"></span>`}
            <span class="eyebrow">STEP ${step} / 8</span>
            <button class="icon-btn sm" data-action="toggle-lang" aria-label="Language" style="font-size:11px;">${zh ? 'EN' : '繁'}</button>
          </div>
          <div class="ob-bar-track"><div class="ob-bar-fill" style="width:${pct}%"></div></div>
          <div class="card-stack" style="gap:12px;">${body}</div>
          <div class="ob-sticky-cta">
            ${step < 8
              ? `<button class="cta-primary" data-action="ob-next">${zh ? '繼續下一步' : 'Continue'}</button>`
              : `<button class="cta-primary" data-action="ob-to-paywall">${zh ? '查看解鎖方案並啟動 DAY 1' : 'Unlock Plan & Start Day 1'}</button>`}
          </div>
        </div>
      </main>
    `;
  }

  function renderPaywallScreen(revisitMode = false) {
    const zh = isZh();
    const plan = ui.paywallPlan === 'monthly' ? 'monthly' : 'annual';
    const features = [
      { zh: '每日任務系統、XP 升級與五維能力雷達圖', en: 'Daily quests, XP progression & 5-stat radar' },
      { zh: '7 大專注與健康工具（AI 卡路里、Focus Lock、番茄鐘、書摘、冥想）', en: '7 focus & health tools (AI Calorie, Focus Lock, Pomodoro, Books)' },
      { zh: 'Hard Mode 鐵血模式與 6 位階段 Boss 試煉', en: 'Hard Mode discipline rules & 6 Boss trials' },
      { zh: '25 張勵志收藏卡牌與裝備圖鑑系統', en: '25 collectible cards & unlockable gear' },
      { zh: '本地賽季聯賽、好友邀請碼與跨裝置同步碼', en: 'Season League, friend codes & device sync codes' },
      { zh: 'Apple Health 匯入基線與 70% 達標追蹤卡', en: 'Apple Health baseline import & 70% challenge tracker' }
    ];

    return `
      <main class="main-content no-nav paywall-wrap">
        <div class="paywall-hero">
          <img src="./assets-v2/hero-night-city.jpg" alt="Life Reset Pro">
          <div class="paywall-hero-grad"></div>
          <div class="paywall-hero-top">
            <button class="icon-btn sm" data-action="close-paywall" aria-label="${t('back')}">${icon('chevron-left', 18)}</button>
            <span class="img-chip">${icon('crown', 13)} LIFE RESET PRO</span>
            <button class="icon-btn sm" data-action="toggle-lang" aria-label="Language" style="font-size:11px;">${zh ? 'EN' : '繁'}</button>
          </div>
          <div class="paywall-hero-bottom">
            <div class="eyebrow eyebrow-brand">${zh ? '66 日個人成長通行證' : '66-DAY FULL ACCESS'}</div>
            <h1 class="screen-title" style="font-size:28px;margin-top:4px;">
              ${zh ? '解鎖完整 Life Reset 系統' : 'Unlock Full Life Reset System'}
            </h1>
            <p class="sub-text" style="margin:4px 0 0;font-size:13px;">
              ${zh ? '個人版免費解鎖全部功能，完成 Day 1 設定即刻啟程。' : 'Personal edition unlocks every feature free. Start Day 1 right away.'}
            </p>
          </div>
        </div>

        <div class="paywall-body">
          <div class="paywall-feature-list">
            <div class="eyebrow eyebrow-brand">${zh ? '包含全部核心功能' : 'EVERYTHING INCLUDED'}</div>
            ${features.map((f) => `
              <div class="paywall-feature-item">
                <span class="paywall-check-dot">${icon('check', 13)}</span>
                <span>${zh ? f.zh : f.en}</span>
              </div>
            `).join('')}
          </div>

          <div class="card-stack" style="gap:8px;">
            <div class="eyebrow">${zh ? '方案參考（個人版無需付費）' : 'PLANS (PERSONAL EDITION FREE)'}</div>
            <div class="paywall-plan-grid">
              <button type="button" class="paywall-plan-card ${plan === 'annual' ? 'selected' : ''}" data-action="paywall-plan" data-plan="annual">
                <span class="paywall-badge-trial">${zh ? '7 日免費試用' : '7-DAY TRIAL'}</span>
                <div class="eyebrow" style="margin-top:4px;">${zh ? '年費方案' : 'ANNUAL'}</div>
                <div class="big-num" style="font-size:24px;">HK$288<span class="muted-text" style="font-size:11px;font-style:normal;"> / ${zh ? '年' : 'yr'}</span></div>
                <div class="muted-text">${zh ? '約 HK$24 / 月 · 最熱門' : '~HK$24/mo · Best Value'}</div>
              </button>
              <button type="button" class="paywall-plan-card ${plan === 'monthly' ? 'selected' : ''}" data-action="paywall-plan" data-plan="monthly">
                <div class="eyebrow" style="margin-top:4px;">${zh ? '月費方案' : 'MONTHLY'}</div>
                <div class="big-num" style="font-size:24px;">HK$88<span class="muted-text" style="font-size:11px;font-style:normal;"> / ${zh ? '月' : 'mo'}</span></div>
                <div class="muted-text">${zh ? '彈性按月紀錄進度' : 'Flexible monthly pass'}</div>
              </button>
            </div>
          </div>

          <div class="paywall-refund-card">
            <div class="row-between">
              <div class="row-start" style="color:var(--gold);">
                ${icon('trophy', 17)}
                <strong style="font-size:14px;">${zh ? '完成 70% 退款挑戰計劃說明' : '70% Completion Refund Challenge'}</strong>
              </div>
              <span class="badge-pill badge-gold">47 / 66 ${zh ? '日' : 'DAYS'}</span>
            </div>
            <p class="muted-text" style="margin:0;color:var(--ink-2);line-height:1.45;">
              ${zh
                ? '喺 66 日計劃內只要累積至少 47 日（≥70%）每日完成 ≥2 項任務，即代表達成「自律回本挑戰」資格。本個人版已免費為你解鎖全部功能，唔會進行任何真實扣款。'
                : 'Complete ≥2 quests on at least 47 of 66 days (≥70%) to qualify for the discipline commitment challenge. This personal edition unlocks all features free with zero real charge.'}
            </p>
          </div>

          ${revisitMode ? `
            <button class="cta-primary" data-action="close-paywall">${icon('check', 17)} ${zh ? '個人版已免費解鎖 · 返回' : 'Personal Edition Unlocked · Back'}</button>
          ` : `
            <button class="cta-primary" data-action="paywall-unlock">${icon('sparkles', 17)} ${zh ? '免費解鎖全部功能（個人版）· 開始 Day 1' : 'Unlock All Features Free (Personal) · Start Day 1'}</button>
          `}
          <div class="muted-text" style="text-align:center;">
            ${zh ? '個人本地版：唔會收取任何費用，亦唔會綁定信用卡或自動續費。' : 'Personal local edition: zero charges, no payment info, 100% offline-first.'}
          </div>
        </div>
      </main>
    `;
  }

  // ---- Screen 2: Home ----
  function renderHome() {
    const zh = isZh();
    const today = todayStr();
    const sel = state.selectedDate || today;
    const streak = getStreak();
    const progDay = getProgramDay(sel);
    const log = getDayLog(sel);
    const isFuture = sel > today;
    const isPast = sel < today;
    const selDateObj = parseLocalDate(sel);
    const wkFull = zh
      ? ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
      : ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    const stripDates = [];
    for (let offset = -3; offset <= 1; offset++) {
      stripDates.push(addDays(sel, offset));
    }

    const pinned = CARDS.find((c) => c.id === state.cards.pinnedCardId) || CARDS[0];
    const totalQuests = state.quests.length;
    const doneCount = state.quests.filter((q) => log.completedIds.includes(q.id)).length;
    const skippedCount = state.quests.filter((q) => log.skippedIds.includes(q.id)).length;
    const todoCount = Math.max(0, totalQuests - doneCount - skippedCount);
    const compPct = totalQuests ? Math.round((doneCount / totalQuests) * 100) : 0;

    const filter = ui.homeFilter || 'todo';
    const visibleQuests = state.quests.filter((q) => {
      const isDone = log.completedIds.includes(q.id);
      const isSkipped = log.skippedIds.includes(q.id);
      if (filter === 'done') return isDone;
      if (filter === 'skipped') return isSkipped;
      return !isDone && !isSkipped;
    });

    return `
      <main class="main-content">
        ${state.hardMode.pendingNotice ? `
          <div class="card" style="border-color:rgba(239,68,68,0.5);background:var(--danger-dim);padding:12px;">
            <div class="row-between">
              <div class="row-start">
                <span style="color:var(--danger);display:inline-flex;">${icon('alert-triangle', 16)}</span>
                <strong style="font-size:13px;">${state.hardMode.pendingNotice.type === 'reset' ? (zh ? '硬核模式重設通知' : 'Hard Mode Reset') : (zh ? '已消耗豁免日' : 'Skip Day Used')}</strong>
              </div>
              <button class="btn btn-sm" data-action="dismiss-hm-notice">${t('close')}</button>
            </div>
            <p class="muted-text" style="margin:6px 0 0;color:var(--ink-2);">
              ${state.hardMode.pendingNotice.type === 'reset'
                ? (zh ? '前一日未達 2 項任務且無豁免，天數重設至 DAY 1/66（XP 已保留）。' : 'Missed 2-quest minimum with no skip left. Counter reset to DAY 1 (XP kept).')
                : (zh ? '前一日未達 2 項任務，已消耗唯一 1 次硬核豁免日。' : 'Prior day fell short; your single Hard Mode skip day was used.')}
            </p>
          </div>
        ` : ''}

        <!-- Huge DAY Display & Date Nav -->
        <section class="day-hero">
          <div class="day-num-row">
            <div>
              <div class="eyebrow eyebrow-brand">DAY · ${sel} · ${wkFull[selDateObj.getDay()]}</div>
              <div style="display:flex;align-items:baseline;margin-top:4px;">
                <span class="day-num-big">${progDay}</span>
                <span class="day-denom">/66</span>
              </div>
            </div>
            <div class="row-start" style="gap:6px;">
              <button class="icon-btn" data-action="shift-date" data-delta="-1" aria-label="Previous day">${icon('chevron-left', 18)}</button>
              <button class="icon-btn" data-action="shift-date" data-delta="1" aria-label="Next day">${icon('chevron-right', 18)}</button>
            </div>
          </div>

          <div class="row-between" style="font-size:12px;">
            <span class="muted-text">${zh ? `今日進度 ${doneCount}/${totalQuests}（連勝需 ≥2 項）` : `Progress ${doneCount}/${totalQuests} (Streak ≥2)`}</span>
            <strong style="color:var(--brand-2);font-variant-numeric:tabular-nums;">${compPct}%</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${compPct}%"></div></div>

        </section>

        ${renderSeventyTrackerCard(true)}

        ${isFuture ? `<div class="badge-pill badge-warn" style="justify-content:center;">${t('futureNotice')}</div>` : ''}
        ${isPast ? `<div class="row-between"><span class="badge-pill badge-accent">${t('backfillNotice')}</span><button class="btn btn-sm" data-action="select-date" data-date="${today}">${zh ? '返今日' : 'Today'}</button></div>` : ''}

        <!-- Slim Motivational Strip -->
        <button class="quote-strip" data-action="open-tool" data-tool="cards">
          <img src="./assets-v2/hero-night-city.jpg" alt="">
          <div class="quote-strip-inner">
            <div style="min-width:0;flex:1;">
              <div class="eyebrow" style="color:${STAT_META[pinned.stat].color};">${STAT_META[pinned.stat].en} · ${zh ? '每日卡牌' : 'DAILY CARD'}</div>
              <div style="font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px;">${escapeHtml(zh ? pinned.quoteZh : pinned.quoteEn)}</div>
            </div>
            <span style="color:var(--ink-2);flex-shrink:0;">${icon('chevron-right', 16)}</span>
          </div>
        </button>

        <!-- Quest Filter Tabs + Add Square -->
        <div class="filter-toolbar">
          <div class="segmented flex-1">
            <button class="seg-btn ${filter === 'todo' ? 'active' : ''}" data-action="home-filter" data-filter="todo">To-dos ${todoCount}</button>
            <button class="seg-btn ${filter === 'done' ? 'active' : ''}" data-action="home-filter" data-filter="done">Done ${doneCount}</button>
            <button class="seg-btn ${filter === 'skipped' ? 'active' : ''}" data-action="home-filter" data-filter="skipped">Skipped ${skippedCount}</button>
          </div>
          ${state.settings.hardMode
            ? `<button class="add-sq-btn locked" data-action="open-add-quest" aria-label="Hard Mode Locked">${icon('lock', 18)}</button>`
            : `<button class="add-sq-btn" data-action="open-add-quest" aria-label="${t('addQuest')}">${icon('plus', 20)}</button>`}
        </div>

        <!-- Full-Bleed Image Quest Cards -->
        <div class="card-stack">
          ${visibleQuests.map((q) => {
            const done = log.completedIds.includes(q.id);
            const skipped = log.skippedIds.includes(q.id);
            const menuOpen = ui.questMenuId === q.id;
            return `
              <div class="quest-card-wrap ${done ? 'is-done' : ''} ${skipped ? 'is-skipped' : ''}">
                <div class="quest-img-card">
                  <img class="quest-img-bg" src="${getQuestImage(q)}" alt="">
                  <div class="quest-grad"></div>
                  <div class="quest-card-inner">
                    <div class="quest-top-row">
                      ${skipped
                        ? `<span class="img-chip" style="color:#FCA5A5;border-color:rgba(239,68,68,0.5);">SKIPPED</span>`
                        : `<span class="img-chip">${streak > 0 ? icon('flame', 13) : statIcon(q.stat, 13)} ${streak > 0 ? `${streak}D` : STAT_META[q.stat].short}</span>`}
                      <button class="quest-more-btn" data-action="quest-menu" data-id="${q.id}" aria-label="Quest actions">${icon('more', 16)}</button>
                    </div>
                    <div class="quest-bottom-row">
                      <div style="min-width:0;flex:1;">
                        <div class="quest-img-title">${escapeHtml(zh ? q.titleZh : q.titleEn)}</div>
                        <div class="quest-img-meta">${zh ? '每日' : 'Daily'} · <span style="color:${STAT_META[q.stat].color};">${STAT_META[q.stat].en}</span> · +${q.xp} XP</div>
                      </div>
                      <button class="quest-check-sq ${done ? 'done' : ''}" data-action="toggle-quest" data-id="${q.id}" ${isFuture ? 'disabled' : ''} aria-label="${done ? t('undo') : t('complete')} ${escapeHtml(zh ? q.titleZh : q.titleEn)}">
                        ${done ? icon('check', 20) : `<span class="check-ghost">${icon('check', 20)}</span>`}
                      </button>
                    </div>
                  </div>
                </div>
                ${menuOpen ? `
                  <div class="quest-menu-bar">
                    ${!done && !skipped && !isFuture ? `<button class="btn btn-sm" data-action="skip-quest" data-id="${q.id}">${icon('skip-forward', 14)} ${t('skip')}</button>` : ''}
                    ${!state.settings.hardMode ? `
                      <button class="btn btn-sm" data-action="edit-quest" data-id="${q.id}">${icon('pencil', 14)} ${t('edit')}</button>
                      <button class="btn btn-sm btn-danger" data-action="delete-quest" data-id="${q.id}">${icon('trash', 14)} ${t('delete')}</button>
                    ` : `<span class="muted-text" style="padding:0 6px;">${icon('lock', 12)} Hard Mode</span>`}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('') || `
            <div class="card" style="text-align:center;padding:24px 16px;">
              <div style="display:inline-flex;color:var(--brand);margin-bottom:6px;">${icon(filter === 'todo' ? 'check' : 'layers', 24)}</div>
              <div style="font-weight:800;">
                ${filter === 'todo'
                  ? (zh ? '今日待辦已經全部清零！' : 'All to-dos cleared for this day!')
                  : (filter === 'done' ? (zh ? '尚未完成任務' : 'No completed quests yet') : (zh ? '無跳過任務' : 'No skipped quests'))}
              </div>
              <div class="muted-text" style="margin-top:4px;">${zh ? '切換上方分頁查看全部進度' : 'Switch tabs above to inspect other quests'}</div>
            </div>
          `}
        </div>

        <!-- Workout Shortcut Strip -->
        <button class="workout-strip" data-action="open-workout">
          <img src="./assets-v2/workout-hero.jpg" alt="">
          <div class="quote-strip-inner">
            <div class="row-start">
              <span class="tool-icon-box">${icon('dumbbell', 18)}</span>
              <div>
                <div class="eyebrow eyebrow-brand">${zh ? '體能訓練中心' : 'WORKOUT HUB'}</div>
                <div style="font-weight:800;font-size:14px;">${zh ? '開啟訓練課表與組數計時' : 'Start training & log sets'}</div>
              </div>
            </div>
            <span style="color:var(--ink-2);">${icon('chevron-right', 18)}</span>
          </div>
        </button>
      </main>
    `;
  }

  // ---- Screen 3, 4, 5, 8: Rating / Insight / Character / Achievements ----
  function renderRatingTab() {
    const zh = isZh();
    const sub = ['main', 'insight', 'character', 'achievements'].includes(ui.subView) ? ui.subView : 'main';
    return `
      <main class="main-content">
        <div class="row-between" style="gap:8px;">
          <div class="segmented flex-1">
            <button class="seg-btn ${sub === 'main' ? 'active' : ''}" data-action="set-subview" data-sub="main">${zh ? '評級' : 'Rating'}</button>
            <button class="seg-btn ${sub === 'insight' ? 'active' : ''}" data-action="set-subview" data-sub="insight">${zh ? '洞察' : 'Insight'}</button>
            <button class="seg-btn ${sub === 'character' ? 'active' : ''}" data-action="set-subview" data-sub="character">${zh ? '角色' : 'Character'}</button>
          </div>
          <button class="icon-btn ${sub === 'achievements' ? 'btn-cream' : ''}" data-action="open-achievements" aria-label="Achievements">${icon('trophy', 18)}</button>
        </div>
        ${sub === 'insight' ? renderInsightView() : (sub === 'character' ? renderCharacterView() : (sub === 'achievements' ? renderAchievementsView() : renderRatingMain()))}
      </main>
    `;
  }

  function renderRatingMain() {
    const zh = isZh();
    const lv = getLevelInfo();
    const mode = ui.ratingMode || 'current';
    const overallNow = getOverallRating();
    const overallDay1 = Math.round(STAT_KEYS.reduce((a, k) => a + (state.baselineStats[k] || 28), 0) / 5);
    const overallDay66 = Math.round(STAT_KEYS.reduce((a, k) => a + (state.projectedStats[k] || 75), 0) / 5);
    const filledSegs = clamp(Math.round(lv.progressPct / 10), 1, 10);

    const getVal = (k) => {
      if (mode === 'day1') return state.baselineStats[k] || 28;
      if (mode === 'day66') return state.projectedStats[k] || 75;
      return getStatRating(k);
    };
    const activeOverall = mode === 'day1' ? overallDay1 : (mode === 'day66' ? overallDay66 : overallNow);

    return `
      <div class="row-between">
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '角色能力系統' : 'PLAYER SYSTEM'}</div>
          <h1 class="screen-title" style="font-size:34px;">Your Rating</h1>
        </div>
        <div style="text-align:right;">
          <div class="eyebrow">OVERALL</div>
          <div class="big-num" style="font-size:40px;color:var(--brand);">${activeOverall}</div>
        </div>
      </div>

      <div class="segmented">
        <button class="seg-btn ${mode === 'current' ? 'active' : ''}" data-action="rating-mode" data-mode="current">${zh ? '目前 Current' : 'Current'}</button>
        <button class="seg-btn ${mode === 'day1' ? 'active' : ''}" data-action="rating-mode" data-mode="day1">Day 1</button>
        <button class="seg-btn ${mode === 'day66' ? 'active' : ''}" data-action="rating-mode" data-mode="day66">Day 66</button>
      </div>

      <section class="rating-hero-card">
        <img class="rating-side-bg" src="./assets-v2/rating-side-character.jpg" alt="">
        <div class="rating-hero-body">
          <div class="lv-cut-block">
            <span class="eyebrow" style="color:#070708;">LV</span>
            <span class="lv-cut-num">${lv.level}</span>
          </div>
          <div class="flex-1" style="text-align:right;">
            <div class="eyebrow">TOTAL XP</div>
            <div class="big-num" style="font-size:40px;">${lv.totalXp}</div>
            <div class="muted-text" style="margin-top:4px;">${lv.intoLevelXp} / ${lv.needForNextXp} XP</div>
          </div>
        </div>
        <div class="seg-progress">
          ${Array.from({ length: 10 }, (_, i) => `<span class="seg-bar-item ${i < filledSegs ? 'filled' : ''}"></span>`).join('')}
        </div>
      </section>

      <div class="rating-stat-list">
        ${STAT_KEYS.map((k) => {
          const val = getVal(k);
          const base = state.baselineStats[k] || 28;
          const delta = val - base;
          return `
            <div class="rating-stat-row">
              <div class="row-start">
                ${statIcon(k, 18)}
                <span class="eyebrow" style="color:var(--ink);font-size:12px;">${STAT_META[k].en}</span>
              </div>
              <div class="row-start" style="gap:10px;">
                ${delta > 0 ? `<span class="delta-up">▲ +${delta}</span>` : `<span class="muted-text">—</span>`}
                <span class="rating-stat-num">${val}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="row-between">
        <button class="btn flex-1" data-action="set-subview" data-sub="insight">${icon('chart', 16)} ${zh ? '深度洞察' : 'Insight'}</button>
        <button class="btn flex-1" data-action="set-subview" data-sub="character">${icon('swords', 16)} ${zh ? '角色/Boss' : 'Character'}</button>
        <button class="btn flex-1" data-action="open-achievements">${icon('trophy', 16)} ${zh ? '成就' : 'Trophies'}</button>
      </div>
    `;
  }

  function renderInsightView() {
    const zh = isZh();
    const overall = getOverallRating();
    const cls = CLASSES.find((c) => c.id === state.profile.classId) || CLASSES[0];
    const currentStats = {};
    STAT_KEYS.forEach((k) => { currentStats[k] = getStatRating(k); });

    const today = todayStr();
    const check = state.checkIns[today] || { energy: 3, mood: 'steady', note: '' };
    const unlockedAch = evaluateAchievements();
    const lineChart = renderTasksLineChartSvg(14);

    const weakest = STAT_KEYS.slice().sort((a, b) => currentStats[a] - currentStats[b])[0];
    const suggestions = {
      wisdom: { q: { id: 'q_reading', stat: 'wisdom' }, text: zh ? 'Wisdom 暫時偏低：建議新增閱讀任務或到書摘工具精讀 1 篇摘要 (+30 XP)。' : 'Wisdom is trailing: add a daily reading quest or finish 1 Book Summary.' },
      confidence: { q: { id: 'q_journal', stat: 'confidence' }, text: zh ? 'Confidence 有上升空間：寫一篇覆盤日記或挑戰心魔 Boss！' : 'Confidence needs fuel: write a Journal reflection or strike a Boss.' },
      strength: { q: { id: 'q_workout', stat: 'strength' }, text: zh ? 'Strength 偏弱：去訓練分頁開始一節 20 分鐘零器材訓練。' : 'Strength is trailing: launch a 20-min Zero-Gear workout.' },
      discipline: { q: { id: 'q_morning', stat: 'discipline' }, text: zh ? 'Discipline 急需鞏固：完成早安飲水或開啟 15 分鐘 Focus Lock。' : 'Discipline can climb: complete morning hydration or a Focus Lock block.' },
      focus: { q: { id: 'q_focus', stat: 'focus' }, text: zh ? 'Focus 最低：開一節 25 分鐘番茄鐘，徹底遠離短片。' : 'Focus is lowest: run one 25-min Pomodoro block.' }
    };
    const sug = suggestions[weakest];

    return `
      <section class="insight-hero">
        <img src="./assets-v2/insight-rogue-hero.jpg" alt="">
        <div class="insight-hero-top row-between">
          <div>
            <div class="eyebrow eyebrow-brand">${zh ? '職業覺醒洞察' : 'CLASS INSIGHT'}</div>
            <h2 class="big-num" style="font-size:34px;margin-top:2px;">${escapeHtml(cls.nameEn.toUpperCase())}</h2>
          </div>
          <span class="img-chip">${overall} OVR</span>
        </div>
        <div class="insight-hero-bottom">
          ${STAT_KEYS.map((k) => `
            <div class="stat-mini-tile">
              ${statIcon(k, 14)}
              <span style="font-size:17px;font-weight:900;font-style:italic;">${currentStats[k]}</span>
              <span class="eyebrow" style="font-size:9px;color:var(--ink-2);">${STAT_META[k].short}</span>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="card card-stack">
        <div class="row-between">
          <span class="eyebrow">${zh ? '綜合分析指數' : 'DEEP ANALYSIS INDEX'}</span>
          <strong style="color:var(--brand-2);font-variant-numeric:tabular-nums;">${overall}%</strong>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${overall}%"></div></div>
      </section>

      <section class="card card-stack">
        <div class="row-between">
          <div>
            <div class="eyebrow">${zh ? '近 14 日完成任務數' : 'TOTAL TASKS (14D)'}</div>
            <div class="big-num" style="font-size:34px;margin-top:2px;">${lineChart.total}</div>
          </div>
          <span class="badge-pill badge-accent">${zh ? '趨勢曲線' : 'TREND'}</span>
        </div>
        ${lineChart.svg}
      </section>

      <section class="card card-stack">
        <div class="eyebrow eyebrow-brand">${zh ? '弱項突破建議' : 'TASK SUGGESTION'} · ${STAT_META[weakest].en}</div>
        <div class="row-start" style="align-items:flex-start;">
          <img src="${getQuestImage(sug.q)}" alt="" style="width:68px;height:68px;border-radius:10px;object-fit:cover;border:1px solid var(--line);flex-shrink:0;">
          <div class="flex-1">
            <p class="sub-text" style="margin:0;color:var(--ink);">${sug.text}</p>
            ${!state.settings.hardMode ? `<button class="btn btn-sm btn-cream" style="margin-top:8px;" data-action="open-add-quest">${icon('plus', 14)} ${t('addQuest')}</button>` : ''}
          </div>
        </div>
      </section>

      <section class="card card-stack">
        <div class="eyebrow">${zh ? 'DAY 1 VS 目前對比' : 'BEFORE & AFTER'}</div>
        <div class="stat-2x2">
          <div class="card-2">
            <div class="eyebrow">DAY 1 BASE</div>
            <div class="card-stack" style="gap:5px;margin-top:8px;">
              ${STAT_KEYS.map((k) => `<div class="row-between" style="font-size:12px;"><span class="muted-text">${STAT_META[k].short}</span><strong>${state.baselineStats[k]}</strong></div>`).join('')}
            </div>
          </div>
          <div class="card-2" style="border-color:rgba(255,106,0,0.4);">
            <div class="eyebrow eyebrow-brand">${zh ? '目前 CURRENT' : 'CURRENT'}</div>
            <div class="card-stack" style="gap:5px;margin-top:8px;">
              ${STAT_KEYS.map((k) => `<div class="row-between" style="font-size:12px;"><span style="color:${STAT_META[k].color};font-weight:800;">${STAT_META[k].short}</span><strong style="color:var(--up);">${currentStats[k]}</strong></div>`).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="card card-stack">
        <div class="eyebrow">${zh ? '今日狀態 Check-in' : 'DAILY CHECK-IN'}</div>
        <form id="checkin-form" class="card-stack">
          <div class="field">
            <div class="row-between">
              <label class="field-label" for="ci-energy">${zh ? '今日精力 Energy (1-5)' : 'Energy (1-5)'}</label>
              <strong data-ci-energy style="font-size:20px;font-style:italic;">${check.energy}</strong>
            </div>
            <input id="ci-energy" class="range-input" type="range" min="1" max="5" name="energy" value="${check.energy}">
          </div>
          <div class="field">
            <label class="field-label" for="ci-mood">${zh ? '心情狀態' : 'Mood'}</label>
            <select id="ci-mood" class="select" name="mood">
              <option value="fired" ${check.mood === 'fired' ? 'selected' : ''}>${zh ? '充滿幹勁 Fired Up' : 'Fired Up'}</option>
              <option value="steady" ${check.mood === 'steady' ? 'selected' : ''}>${zh ? '平穩專注 Steady' : 'Steady'}</option>
              <option value="tired" ${check.mood === 'tired' ? 'selected' : ''}>${zh ? '偏攰但頂住 Tired' : 'Tired'}</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="ci-note">${zh ? '一句自我備忘' : 'Quick Note'}</label>
            <input id="ci-note" class="input" name="note" value="${escapeHtml(check.note || '')}" maxlength="80">
          </div>
          <button type="submit" class="cta-primary">${zh ? '儲存 Check-in (+10 XP)' : 'Save Check-in (+10 XP)'}</button>
        </form>
      </section>

      <button class="card row-between" style="cursor:pointer;width:100%;text-align:left;" data-action="open-achievements">
        <div class="row-start">
          <span class="tool-icon-box" style="color:var(--gold);">${icon('trophy', 18)}</span>
          <div>
            <div style="font-weight:800;">${zh ? '成就圖鑑' : 'Achievements'}</div>
            <div class="muted-text">${zh ? `已解鎖 ${unlockedAch.size} / 50 個里程碑` : `${unlockedAch.size} / 50 unlocked`}</div>
          </div>
        </div>
        <span style="color:var(--ink-2);">${icon('chevron-right', 18)}</span>
      </button>
    `;
  }

  function renderCharacterView() {
    const zh = isZh();
    const cls = CLASSES.find((c) => c.id === state.profile.classId) || CLASSES[0];
    const lv = getLevelInfo();
    const progDay = getProgramDay();
    const hr = new Date().getHours();
    const statusText = hr < 10
      ? (zh ? '清晨喚醒中 · Morning Run' : 'Morning Awakening · Running')
      : (hr < 18 ? (zh ? '高強度訓練中 · Training' : 'Peak Focus · Training') : (hr < 22 ? (zh ? '冥想覆盤中 · Meditating' : 'Evening Reset · Meditating') : (zh ? '休養恢復中 · Resting' : 'Night Recovery · Resting')));

    return `
      <section class="char-hero">
        <img src="${getCharacterImg()}" alt="${escapeHtml(state.profile.name)}">
        <div class="char-hero-bottom">
          <div class="row-start" style="gap:6px;margin-bottom:4px;">
            <span class="img-chip" style="background:var(--brand);color:#070708;border:none;">LV.${lv.level}</span>
            <span class="img-chip">${zh ? cls.nameZh : cls.nameEn}</span>
          </div>
          <h2 class="screen-title" style="font-size:28px;">${escapeHtml(state.profile.name)}</h2>
          <div class="muted-text" style="color:var(--ink-2);margin-top:2px;">${statusText}</div>
        </div>
      </section>

      <div class="chip-row" style="justify-content:space-between;">
        ${STAT_KEYS.map((k) => `
          <span class="badge-pill" style="flex:1;justify-content:center;padding:6px 4px;">
            ${statIcon(k, 14)} <strong>${getStatRating(k)}</strong>
          </span>
        `).join('')}
      </div>

      <div class="section-header">
        <div>
          <div class="eyebrow eyebrow-danger">BOSS TRIALS</div>
          <h3 class="section-title">${zh ? '心魔 Boss 試煉' : 'Shadow Bosses'}</h3>
        </div>
        <span class="badge-pill">${state.bosses.defeatedIds.length}/${BOSSES.length}</span>
      </div>

      <div class="card-stack">
        ${BOSSES.map((b) => {
          const dmg = state.bosses.damageDealt[b.id] || 0;
          const defeated = state.bosses.defeatedIds.includes(b.id);
          const hpLeft = Math.max(0, b.maxHp - dmg);
          const hpPct = Math.round((hpLeft / b.maxHp) * 100);
          const xpGate = Math.ceil(b.maxHp * 0.25);
          const ready = progDay >= b.unlockDay || state.totalXp >= xpGate;
          return `
            <div class="boss-card ${defeated ? 'defeated' : (!ready ? 'locked' : '')}">
              <img class="boss-bg" src="./assets-v2/boss.jpg" alt="">
              <div class="boss-inner">
                <div class="row-between">
                  <span class="img-chip">DAY ${b.unlockDay}</span>
                  ${defeated
                    ? `<span class="badge-pill badge-success">${icon('check', 12)} CLEARED</span>`
                    : (!ready ? `<span class="img-chip">${icon('lock', 12)} LOCKED</span>` : `<span class="img-chip">+${b.rewardXp} XP</span>`)}
                </div>
                <div class="card-stack" style="gap:6px;">
                  <div class="row-between" style="align-items:flex-end;">
                    <div style="min-width:0;">
                      <div style="font-weight:900;font-size:17px;">${zh ? b.nameZh : b.nameEn}</div>
                      <div class="muted-text" style="color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${zh ? b.loreZh : b.loreEn}</div>
                    </div>
                    ${!defeated
                      ? `<button class="btn btn-sm ${ready ? 'btn-primary' : ''}" style="min-height:36px;" data-action="strike-boss" data-id="${b.id}">${icon('swords', 14)} ${zh ? '攻擊' : 'Strike'}</button>`
                      : ''}
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${hpPct}%;background:${defeated ? 'var(--up)' : 'var(--danger)'};"></div></div>
                  <div class="row-between" style="font-size:10px;font-weight:800;letter-spacing:0.08em;color:var(--ink-2);">
                    <span>HP ${hpLeft} / ${b.maxHp}</span>
                    <span>${hpPct}%</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="section-header">
        <div>
          <div class="eyebrow">ARMORY</div>
          <h3 class="section-title">${zh ? '進度裝備庫' : 'Progress Gear'}</h3>
        </div>
      </div>

      <div class="gear-grid-4">
        ${GEAR_ITEMS.map((g) => {
          const unlocked = isGearUnlocked(g);
          const equipped = state.gear.equipped[g.slot] === g.id;
          const rar = getGearRarity(g.id);
          return `
            <div class="gear-sq-wrap">
              <button type="button" class="gear-sq rar-${rar} ${unlocked ? '' : 'locked'}" data-action="toggle-gear" data-id="${g.id}" ${unlocked ? '' : 'disabled'} title="${escapeHtml(zh ? g.nameZh : g.nameEn)}">
                <img src="${getGearImage(g.id)}" alt="">
                ${equipped ? `<span class="gear-eq-stamp">${icon('check', 12)}</span>` : ''}
                ${!unlocked ? `<span style="position:relative;z-index:2;color:var(--ink-2);">${icon('lock', 18)}</span>` : ''}
              </button>
              <div style="font-size:10px;font-weight:800;line-height:1.15;text-align:center;color:${unlocked ? 'var(--ink)' : 'var(--ink-3)'};">${zh ? g.nameZh : g.nameEn}</div>
              <div style="font-size:9px;text-align:center;color:var(--ink-3);">${unlocked ? g.bonus : (zh ? g.reqDescZh : g.reqDescEn)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderAchievementsView() {
    const zh = isZh();
    const unlockedSet = evaluateAchievements();
    const cells = [];
    for (let i = 0; i < 50; i++) {
      const ach = ACHIEVEMENTS[i] || null;
      if (ach) {
        const ok = unlockedSet.has(ach.id);
        const rar = getAchievementRarity(ach.id);
        cells.push(`
          <button type="button" class="ach-cell ${ok ? `unlocked rar-${rar}` : 'locked'}" data-action="ach-detail" data-id="${ach.id}" aria-label="${escapeHtml(zh ? ach.titleZh : ach.titleEn)}">
            ${ok ? `<img src="${getAchievementImage(ach.id)}" alt="">` : '<span>?</span>'}
          </button>
        `);
      } else {
        cells.push('<div class="ach-cell locked placeholder" aria-hidden="true">?</div>');
      }
    }

    return `
      <div class="row-between">
        <div>
          <div class="eyebrow eyebrow-gold">MILESTONES</div>
          <h1 class="screen-title">${zh ? '成就圖鑑' : 'Achievements'}</h1>
        </div>
        <div class="big-num" style="font-size:36px;color:var(--gold);">${unlockedSet.size}<span style="color:var(--ink-3);font-size:22px;"> / 50</span></div>
      </div>

      <div class="progress-track"><div class="progress-fill gold" style="width:${Math.round((unlockedSet.size / 50) * 100)}%"></div></div>

      <div class="ach-grid-4">
        ${cells.join('')}
      </div>

      <p class="muted-text" style="text-align:center;margin:4px 0;">
        ${zh ? '目前 12 項核心里程碑已上線（點擊格子查看詳情），其餘 38 個進階里程碑持續擴充中。' : '12 live milestones active (tap any tile for details); 38 future milestones reserved.'}
      </p>
    `;
  }

  // ---- Screen 5 & 9: Season (Local League + Profile/Friends) ----
  function renderSeasonTab() {
    if (ui.subView === 'profile') {
      return `<main class="main-content">${renderProfileView()}</main>`;
    }

    const zh = isZh();
    const { current, next, xpToNext } = getLeagueInfo();
    const subTier = getLeagueSubTier();
    const board = buildLeaderboard();
    const yourRank = board.findIndex((r) => r.isYou) + 1;
    const progDay = getProgramDay();
    const daysLeft = Math.max(0, PROGRAM_DAYS - progDay);
    const pct = next ? clamp(Math.round(((state.totalXp - current.minXp) / Math.max(1, next.minXp - current.minXp)) * 100), 4, 100) : 100;

    return `
      <main class="main-content">
        <div class="row-between">
          <div>
            <div class="eyebrow eyebrow-gold">${t('localLeagueBadge')}</div>
            <h1 class="screen-title">${zh ? '賽季聯賽' : 'Season'}</h1>
          </div>
          <button class="btn btn-sm" data-action="open-profile">${icon('user', 15)} ${zh ? '個人檔案' : 'Profile'}</button>
        </div>

        <section class="season-hero">
          <img class="season-badge-img" src="./assets-v2/season-badge.jpg" alt="Season division crest">
          <div class="eyebrow eyebrow-gold">RANK #${yourRank} OF ${board.length}</div>
          <h2 class="big-num" style="font-size:38px;color:var(--gold);">${current.nameEn.toUpperCase()} ${subTier}</h2>
          <div class="sub-text">${zh ? current.nameZh : current.nameEn} · ${state.totalXp} XP</div>
          <div style="width:100%;margin-top:6px;">
            <div class="progress-track"><div class="progress-fill gold" style="width:${pct}%"></div></div>
            <div class="row-between muted-text" style="margin-top:6px;font-size:11px;">
              <span>${next ? (zh ? `距離 ${next.nameZh} 還欠 ${xpToNext} XP` : `${xpToNext} XP to ${next.nameEn}`) : (zh ? '已達傳奇頂峰' : 'Max Legend Tier')}</span>
              <span>${daysLeft}d left</span>
            </div>
          </div>
        </section>

        <section class="card card-stack">
          <div class="row-between">
            <div class="eyebrow eyebrow-gold">${zh ? '14 日 XP 累積' : '14-DAY XP'}</div>
            <span class="muted-text">${zh ? '紅線為日均線' : 'Red = Daily Avg'}</span>
          </div>
          ${renderDailyXpBarChart(14)}
        </section>

        <section class="card-stack">
          <div class="eyebrow eyebrow-gold">${zh ? '賽季里程碑獎勵' : 'SEASON REWARDS'}</div>
          <div class="season-reward-grid">
            ${SEASON_REWARDS.map((sr, i) => {
              const claimed = state.season.claimedRewards.includes(sr.id);
              const eligible = state.totalXp >= sr.minXp;
              const art = i % 2 === 0 ? './assets-v2/season-badge.jpg' : './assets-v2/achievement-season-trophy.jpg';
              return `
                <div class="season-reward-card ${eligible ? '' : 'locked'}">
                  <div class="season-reward-art">
                    <img src="${art}" alt="">
                    ${!eligible ? `<span class="img-chip" style="position:absolute;top:6px;right:6px;">${icon('lock', 12)}</span>` : ''}
                  </div>
                  <div class="card-stack" style="padding:10px;gap:6px;">
                    <div style="font-weight:800;font-size:13px;">${zh ? sr.titleZh : sr.titleEn}</div>
                    <div class="muted-text">${sr.minXp} XP · +${sr.rewardXp} XP</div>
                    ${claimed
                      ? `<span class="badge-pill badge-success" style="justify-content:center;">${icon('check', 12)} ${zh ? '已領取' : 'Claimed'}</span>`
                      : `<button class="btn btn-sm ${eligible ? 'btn-gold' : ''}" ${eligible ? '' : 'disabled'} data-action="claim-season-reward" data-id="${sr.id}">${zh ? '領取' : 'Claim'}</button>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card-stack">
          <div class="row-between">
            <div class="eyebrow">${zh ? '本地排行榜' : 'LEADERBOARD'}</div>
            <span class="muted-text">${zh ? '離線對手 + 邀請碼好友' : 'Local Rivals + Friends'}</span>
          </div>
          ${board.map((row, idx) => {
            const avGender = row.isYou ? getAvatar() : (idx % 2 === 0 ? 'male' : 'female');
            const delta = Math.round(row.xp * 0.08);
            return `
              <div class="lb-row ${row.isYou ? 'lb-row-you' : ''}">
                <div class="row-start" style="min-width:0;flex:1;">
                  <strong style="width:24px;text-align:center;color:var(--up);font-variant-numeric:tabular-nums;">${idx + 1}</strong>
                  <img class="lb-avatar" src="${getAvatarImg(avGender)}" alt="">
                  <div style="min-width:0;">
                    <div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(row.name)}</div>
                    <div class="row-start muted-text" style="gap:4px;font-size:11px;">${icon('flame', 12)}<span>${row.streak}d</span></div>
                  </div>
                </div>
                <div class="row-start" style="gap:8px;">
                  <div style="text-align:right;">
                    <div style="font-weight:900;font-variant-numeric:tabular-nums;">${row.xp} XP</div>
                    <div class="delta-up">+${delta}</div>
                  </div>
                  ${row.kind === 'friend' ? `<button class="icon-btn sm" data-action="remove-friend" data-id="${row.id}" aria-label="${t('delete')}">${icon('x', 14)}</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </section>

        <section class="card card-stack">
          <div class="eyebrow">${zh ? '離線好友邀請碼' : 'OFFLINE INVITE CODE'}</div>
          <p class="muted-text" style="margin:0;">${zh ? '匯出你嘅 LR1 邀請碼俾朋友，或貼上朋友邀請碼加入本地排行榜。' : 'Export your LR1 code to share, or import a friend code locally.'}</p>
          <div class="row-between">
            <button class="btn btn-primary flex-1" style="min-height:44px;" data-action="gen-invite-code">${zh ? '產生邀請碼' : 'My Code'}</button>
            <button class="btn flex-1" data-action="gen-sample-friend">${zh ? '示範好友碼' : 'Sample'}</button>
          </div>
          ${ui.exportedInviteCode ? `
            <div class="mono-box">${escapeHtml(ui.exportedInviteCode)}</div>
            <div class="row-between">
              <button class="btn btn-sm flex-1" data-action="share-progress">${icon('share', 14)} ${zh ? '分享進度' : 'Share'}</button>
              <button class="btn btn-sm flex-1" data-action="copy-invite-code">${icon('download', 14)} ${zh ? '複製邀請碼' : 'Copy Code'}</button>
            </div>
          ` : ''}
          <form id="import-friend-form" class="card-stack">
            <label class="field-label" for="friend-code-in">${zh ? '貼上好友邀請碼 (LR1-...)' : 'Paste Friend Code (LR1-...)'}</label>
            <input id="friend-code-in" class="input" name="code" value="${escapeHtml(ui.friendCodeInput)}">
            <button type="submit" class="cta-primary">${zh ? '匯入好友' : 'Import Friend'}</button>
          </form>
        </section>
      </main>
    `;
  }

  function renderProfileView() {
    const zh = isZh();
    const lv = getLevelInfo();
    const streak = getStreak();
    const progDay = getProgramDay();
    const { current } = getLeagueInfo();
    const subTier = getLeagueSubTier();
    const gender = getAvatar();
    const friends = state.season.friends || [];

    const logKeys = Object.keys(state.dayLogs);
    const totalDone = logKeys.reduce((a, d) => a + ((state.dayLogs[d].completedIds || []).length), 0);
    const totalPossible = Math.max(1, logKeys.length * Math.max(1, state.quests.length));
    const compRate = clamp(Math.round((totalDone / totalPossible) * 100), 0, 100);

    const recentActivity = [];
    (state.workouts.history || []).slice(-3).reverse().forEach((w) => {
      recentActivity.push({ date: w.date, kind: 'WORKOUT', label: w.name, xp: `+${w.xpEarned} XP`, iconName: 'dumbbell' });
    });
    (state.journal || []).slice(-3).reverse().forEach((j) => {
      recentActivity.push({ date: j.date, kind: 'JOURNAL', label: j.title, xp: 'REFLECT', iconName: 'book' });
    });
    logKeys.slice(-3).reverse().forEach((d) => {
      const cnt = (state.dayLogs[d].completedIds || []).length;
      if (cnt > 0) recentActivity.push({ date: d, kind: 'QUESTS', label: `${cnt} ${zh ? '項每日任務' : 'quests cleared'}`, xp: `+${state.dayLogs[d].xpNet || 0} XP`, iconName: 'check' });
    });
    recentActivity.sort((a, b) => (a.date < b.date ? 1 : -1));

    return `
      <div class="row-between">
        <button class="btn btn-sm" data-action="set-subview" data-sub="main">${icon('chevron-left', 16)} ${t('back')}</button>
        <span class="eyebrow">${zh ? '玩家檔案' : 'PLAYER PROFILE'}</span>
        <button class="icon-btn sm" data-action="open-settings" aria-label="${t('settings')}">${icon('gear', 17)}</button>
      </div>

      <section class="card card-stack" style="text-align:center;padding:20px 16px;">
        <img class="profile-avatar-lg" src="${getAvatarImg()}" alt="${escapeHtml(state.profile.name)}">
        <h2 class="screen-title" style="font-size:24px;margin-top:4px;">${escapeHtml(state.profile.name)}</h2>
        <div class="chip-row" style="justify-content:center;">
          <span class="badge-pill badge-gold">${current.nameEn.toUpperCase()} ${subTier}</span>
          <span class="badge-pill badge-accent">DAY ${progDay}/66</span>
        </div>
        <div class="muted-text">${zh ? `目標起床 ${state.profile.wakeTime || '07:00'} · 強度 ${{steady:'穩健',balanced:'標準',intense:'硬派'}[state.profile.intensity] || state.profile.intensity}` : `Wake ${state.profile.wakeTime || '07:00'} · ${state.profile.intensity}`}</div>
        <div class="segmented" style="margin-top:6px;">
          <button class="seg-btn ${gender === 'male' ? 'active' : ''}" data-action="toggle-avatar" data-avatar="male">${zh ? '男主角形象' : 'Male Avatar'}</button>
          <button class="seg-btn ${gender === 'female' ? 'active' : ''}" data-action="toggle-avatar" data-avatar="female">${zh ? '女主角形象' : 'Female Avatar'}</button>
        </div>
      </section>

      <section class="card row-between">
        <div class="row-start">
          <div class="avatar-stack">
            <img src="${getAvatarImg('male')}" alt="">
            <img src="${getAvatarImg('female')}" alt="">
          </div>
          <div>
            <div class="eyebrow eyebrow-brand">${zh ? '好友連勝圈' : 'FRIEND STREAK'}</div>
            <div class="row-start" style="gap:5px;margin-top:2px;">${icon('flame', 15)}<strong>${streak} ${zh ? '日連勝' : 'Days'}</strong> · <span class="muted-text">${friends.length} ${zh ? '位好友' : 'friends'}</span></div>
          </div>
        </div>
        <button class="btn btn-sm btn-cream" data-action="share-progress">${icon('share', 14)} ${zh ? '分享' : 'Nudge'}</button>
      </section>

      <div class="stat-2x2">
        <div class="card">
          <div class="eyebrow">LEVEL</div>
          <div class="big-num" style="font-size:34px;margin-top:4px;">${lv.level}</div>
        </div>
        <div class="card">
          <div class="eyebrow eyebrow-brand">TOTAL XP</div>
          <div class="big-num" style="font-size:34px;margin-top:4px;">${lv.totalXp}</div>
        </div>
        <div class="card">
          <div class="eyebrow eyebrow-gold">STREAK</div>
          <div class="big-num" style="font-size:34px;margin-top:4px;">${streak}D</div>
        </div>
        <div class="card">
          <div class="eyebrow eyebrow-up">COMPLETION</div>
          <div class="big-num" style="font-size:34px;margin-top:4px;">${compRate}%</div>
        </div>
      </div>

      ${renderSeventyTrackerCard(false)}

      <section class="card card-stack">
        <div class="eyebrow">${zh ? '最近動態' : 'RECENT ACTIVITY'}</div>
        ${recentActivity.slice(0, 6).map((act) => `
          <div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--line);">
            <div class="row-start" style="min-width:0;">
              <span class="tool-icon-box">${icon(act.iconName, 15)}</span>
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(act.label)}</div>
                <div class="muted-text">${act.date} · ${act.kind}</div>
              </div>
            </div>
            <span class="badge-pill">${act.xp}</span>
          </div>
        `).join('') || `<span class="muted-text">${t('noData')}</span>`}
      </section>

      <div class="row-between">
        <button class="btn flex-1" data-action="set-subview" data-sub="main">${icon('medal', 16)} ${t('navSeason')}</button>
        <button class="btn flex-1" data-action="open-settings">${icon('gear', 16)} ${t('settings')}</button>
      </div>
    `;
  }

  // ---- Screen 6: Workout ----
  function renderWorkoutTab() {
    const zh = isZh();
    const sub = ['templates', 'exercises', 'builder', 'history'].includes(ui.subView) ? ui.subView : 'templates';
    const featured = WORKOUT_TEMPLATES[0];
    const totalSets = featured.items.reduce((acc, eid) => {
      const ex = EXERCISES.find((e) => e.id === eid);
      return acc + (ex ? ex.sets : 3);
    }, 0);

    return `
      <main class="main-content">
        ${timers.workout.active ? renderActiveWorkoutPanel() : `
          <section class="wk-hero">
            <img class="wk-hero-bg" src="./assets-v2/workout-hero.jpg" alt="">
            <div class="wk-hero-inner">
              <div class="row-start" style="flex-wrap:wrap;gap:6px;">
                <span class="img-chip">${icon('clock', 12)} 20 MIN</span>
                <span class="img-chip">${icon('dumbbell', 12)} ${featured.items.length} MOVES</span>
                <span class="img-chip">${icon('layers', 12)} ${totalSets} SETS</span>
              </div>
              <div class="card-stack" style="gap:10px;">
                <div>
                  <div class="eyebrow eyebrow-brand">${zh ? '今日推薦課表' : 'FEATURED SESSION'}</div>
                  <h1 class="big-num" style="font-size:28px;margin-top:2px;">${escapeHtml(zh ? featured.nameZh : featured.nameEn)}</h1>
                </div>
                <div class="wk-stat-boxes">
                  <div class="wk-stat-box"><div class="eyebrow">SESSIONS</div><strong style="font-size:18px;">${state.workouts.history.length}</strong></div>
                  <div class="wk-stat-box"><div class="eyebrow">MOVES</div><strong style="font-size:18px;">${EXERCISES.length}</strong></div>
                  <div class="wk-stat-box"><div class="eyebrow">REWARD</div><strong style="font-size:18px;color:var(--brand-2);">+45 XP</strong></div>
                </div>
                <button class="cta-primary" data-action="wk-start-template" data-id="${featured.id}">${icon('zap', 17)} ${zh ? '立即開始訓練' : 'Start Featured Session'}</button>
              </div>
            </div>
          </section>

          <div class="h-scroll-chips">
            ${EXERCISES.slice(0, 8).map((ex) => `
              <button class="chip" data-action="wk-add-quick" data-id="${ex.id}">${icon('plus', 12)} ${escapeHtml(zh ? ex.nameZh.split(' ')[0] : ex.nameEn)}</button>
            `).join('')}
          </div>

          <div class="wk-quick-grid">
            <button class="wk-qtile c-orange" data-action="wk-start-template" data-id="wt_upper">
              <div class="eyebrow eyebrow-brand">PUSH / PULL</div>
              <div style="font-weight:800;font-size:14px;">${zh ? '上肢力量' : 'Upper Push/Pull'}</div>
            </button>
            <button class="wk-qtile c-blue" data-action="wk-start-template" data-id="wt_lower">
              <div class="eyebrow" style="color:var(--stat-wisdom);">LEGS & CORE</div>
              <div style="font-weight:800;font-size:14px;">${zh ? '下肢與核心' : 'Lower & Core'}</div>
            </button>
            <button class="wk-qtile c-red" data-action="wk-start-template" data-id="wt_hiit">
              <div class="eyebrow" style="color:var(--stat-strength);">HIIT BURN</div>
              <div style="font-weight:800;font-size:14px;">${zh ? '高強度燃脂' : 'Bodyweight HIIT'}</div>
            </button>
            <button class="wk-qtile c-green" data-action="wk-start-template" data-id="wt_quick">
              <div class="eyebrow eyebrow-up">MORNING</div>
              <div style="font-weight:800;font-size:14px;">${zh ? '早安 10 分鐘' : 'Morning Ignition'}</div>
            </button>
          </div>

          <button class="workout-strip" data-action="set-subview" data-sub="builder">
            <img src="./assets-v2/workout.jpg" alt="">
            <div class="quote-strip-inner">
              <div class="row-start">
                <span class="tool-icon-box">${icon('layers', 17)}</span>
                <div>
                  <div class="eyebrow eyebrow-brand">${zh ? '自訂課表生成器' : 'CUSTOM SESSION BUILDER'}</div>
                  <div style="font-weight:800;font-size:14px;">${zh ? '組合專屬動作建立新課表' : 'Build your own custom session'}</div>
                </div>
              </div>
              <span style="color:var(--ink-2);">${icon('chevron-right', 18)}</span>
            </div>
          </button>
        `}

        <div class="segmented">
          <button class="seg-btn ${sub === 'templates' ? 'active' : ''}" data-action="set-subview" data-sub="templates">${zh ? '課表' : 'Plans'}</button>
          <button class="seg-btn ${sub === 'exercises' ? 'active' : ''}" data-action="set-subview" data-sub="exercises">${zh ? '動作庫' : 'Moves'}</button>
          <button class="seg-btn ${sub === 'builder' ? 'active' : ''}" data-action="set-subview" data-sub="builder">${zh ? '自訂' : 'Builder'}</button>
          <button class="seg-btn ${sub === 'history' ? 'active' : ''}" data-action="set-subview" data-sub="history">${zh ? '紀錄' : 'History'}</button>
        </div>

        ${sub === 'templates' ? renderWorkoutTemplates() : ''}
        ${sub === 'exercises' ? renderWorkoutExercises() : ''}
        ${sub === 'builder' ? renderWorkoutBuilder() : ''}
        ${sub === 'history' ? renderWorkoutHistory() : ''}
      </main>
    `;
  }

  function renderActiveWorkoutPanel() {
    const zh = isZh();
    const wk = timers.workout;
    return `
      <section class="card card-hero card-stack">
        <div class="row-between">
          <div>
            <span class="badge-pill badge-accent">ACTIVE SESSION</span>
            <h3 class="section-title" style="margin-top:6px;">${escapeHtml(wk.templateName)}</h3>
          </div>
          <div style="text-align:right;">
            <div data-live="wk-elapsed" class="big-num" style="font-size:28px;">${formatSeconds(wk.elapsedSec)}</div>
            <div class="eyebrow">${zh ? '訓練計時' : 'ELAPSED'}</div>
          </div>
        </div>

        ${wk.exercises.map((ex, eIdx) => `
          <div class="card-2 card-stack" style="padding:12px;">
            <div class="row-between">
              <strong style="font-size:14px;">${escapeHtml(zh ? ex.nameZh : ex.nameEn)}</strong>
              <button class="btn btn-sm" data-action="wk-add-set" data-eidx="${eIdx}">+ ${zh ? '加組' : 'Set'}</button>
            </div>
            <div class="row-between muted-text" style="font-size:11px;padding:0 4px;">
              <span>SET</span><span>${zh ? '次數/秒' : 'REPS'}</span><span>KG</span><span>DONE</span>
            </div>
            ${ex.sets.map((s, sIdx) => `
              <div class="set-row">
                <span class="badge-pill" style="justify-content:center;">${sIdx + 1}</span>
                <input class="input" type="number" min="1" max="200" value="${s.reps}" data-wk-input="reps" data-eidx="${eIdx}" data-sidx="${sIdx}" aria-label="Reps">
                <input class="input" type="number" min="0" max="400" step="0.5" value="${s.weight}" data-wk-input="weight" data-eidx="${eIdx}" data-sidx="${sIdx}" aria-label="Weight kg">
                <button class="quest-check-sq ${s.done ? 'done' : ''}" style="width:44px;height:44px;" data-action="wk-toggle-set" data-eidx="${eIdx}" data-sidx="${sIdx}" aria-label="Toggle set">
                  ${s.done ? icon('check', 18) : `<span class="check-ghost">${icon('check', 18)}</span>`}
                </button>
              </div>
            `).join('')}
          </div>
        `).join('')}

        <div class="sticky-rest-bar">
          <div class="row-between">
            <div>
              <div class="eyebrow eyebrow-brand">${zh ? '組間休息 REST' : 'REST TIMER'}</div>
              <strong data-live="wk-rest" style="font-size:24px;font-style:italic;font-variant-numeric:tabular-nums;">${formatSeconds(wk.restSec)}</strong>
            </div>
            <div class="row-start">
              <button class="btn btn-sm" data-action="wk-start-rest" data-sec="45">45s</button>
              <button class="btn btn-sm" data-action="wk-start-rest" data-sec="60">60s</button>
              <button class="btn btn-sm" data-action="wk-start-rest" data-sec="90">90s</button>
            </div>
          </div>
        </div>

        <div class="row-between">
          <button class="btn btn-danger flex-1" data-action="wk-cancel">${zh ? '放棄' : 'Discard'}</button>
          <button class="cta-primary flex-1" data-action="wk-finish">${zh ? '完成訓練領 XP' : 'Finish Workout'}</button>
        </div>
      </section>
    `;
  }

  function renderWorkoutTemplates() {
    const zh = isZh();
    const all = [...WORKOUT_TEMPLATES, ...(state.workouts.customTemplates || [])];
    return `
      <div class="card-stack">
        ${all.map((tpl) => `
          <div class="card card-stack">
            <div class="row-between">
              <div>
                <div style="font-weight:800;">${escapeHtml(zh ? tpl.nameZh : (tpl.nameEn || tpl.nameZh))}</div>
                <div class="muted-text">${tpl.items.length} ${zh ? '個動作' : 'exercises'}</div>
              </div>
              <button class="btn btn-primary btn-sm" style="min-height:38px;" data-action="wk-start-template" data-id="${tpl.id}">${zh ? '開始' : 'Start'}</button>
            </div>
            <div class="chip-row">
              ${tpl.items.map((eid) => {
                const ex = EXERCISES.find((x) => x.id === eid);
                return ex ? `<span class="badge-pill">${zh ? ex.nameZh.split(' ')[0] : ex.nameEn}</span>` : '';
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderWorkoutExercises() {
    const zh = isZh();
    const q = ui.workoutSearch.trim().toLowerCase();
    const filtered = EXERCISES.filter((ex) => {
      if (ui.workoutMuscle !== 'all' && ex.muscle !== ui.workoutMuscle) return false;
      if (ui.workoutEquipFree && !ex.equipmentFree) return false;
      if (q && !ex.nameZh.toLowerCase().includes(q) && !ex.nameEn.toLowerCase().includes(q)) return false;
      return true;
    });

    const muscles = [
      ['all', zh ? '全部' : 'All'],
      ['chest', zh ? '胸' : 'Chest'],
      ['back', zh ? '背' : 'Back'],
      ['legs', zh ? '腿' : 'Legs'],
      ['shoulders', zh ? '肩' : 'Shoulders'],
      ['arms', zh ? '手臂' : 'Arms'],
      ['core', zh ? '核心' : 'Core'],
      ['cardio', zh ? '心肺' : 'Cardio']
    ];

    return `
      <div class="card card-stack">
        <div class="field">
          <label class="field-label" for="wk-search">${t('search')}</label>
          <input id="wk-search" class="input" data-ui-input="workoutSearch" value="${escapeHtml(ui.workoutSearch)}">
        </div>
        <div class="chip-row">
          ${muscles.map(([id, label]) => `<button class="chip ${ui.workoutMuscle === id ? 'active' : ''}" data-action="wk-filter-muscle" data-muscle="${id}">${label}</button>`).join('')}
          <button class="chip ${ui.workoutEquipFree ? 'active' : ''}" data-action="wk-toggle-equipfree">${zh ? '只睇零器材' : 'Equipment-Free'}</button>
        </div>
      </div>
      <div class="card-stack">
        ${filtered.map((ex) => `
          <div class="card row-between">
            <div class="flex-1">
              <div style="font-weight:800;">${zh ? ex.nameZh : ex.nameEn}</div>
              <div class="muted-text">${ex.sets}x${ex.reps} · ${ex.equipmentFree ? (zh ? '徒手零器材' : 'No Gear') : (zh ? '啞鈴/器械' : 'Gear')}</div>
              <div class="muted-text" style="font-size:12px;">${ex.cueZh}</div>
            </div>
            <button class="btn btn-sm" data-action="wk-add-quick" data-id="${ex.id}">${timers.workout.active ? (zh ? '+加入訓練' : '+Add') : (zh ? '單項開練' : 'Train')}</button>
          </div>
        `).join('') || `<div class="card muted-text">${t('noData')}</div>`}
      </div>
    `;
  }

  function renderWorkoutBuilder() {
    const zh = isZh();
    return `
      <div class="card card-stack">
        <h3 class="section-title">${zh ? '自訂訓練課表' : 'Custom Workout Builder'}</h3>
        <div class="field">
          <label class="field-label" for="bld-name">${zh ? '課表名稱' : 'Template Name'}</label>
          <input id="bld-name" class="input" data-ui-input="builderName" value="${escapeHtml(ui.builderName)}">
        </div>
        <div class="field">
          <span class="field-label">${zh ? `已選動作 (${ui.builderItems.length})` : `Selected (${ui.builderItems.length})`}</span>
          <div class="chip-row">
            ${EXERCISES.map((ex) => {
              const sel = ui.builderItems.includes(ex.id);
              return `<button type="button" class="chip ${sel ? 'active' : ''}" data-action="bld-toggle-ex" data-id="${ex.id}">${zh ? ex.nameZh.split(' ')[0] : ex.nameEn}</button>`;
            }).join('')}
          </div>
        </div>
        <button class="cta-primary" data-action="bld-save">${zh ? '儲存並加入課表' : 'Save Template'}</button>
      </div>
    `;
  }

  function renderWorkoutHistory() {
    const list = state.workouts.history || [];
    if (!list.length) {
      return `<div class="card muted-text">${t('noData')}</div>`;
    }
    return `
      <div class="card-stack">
        ${list.slice().reverse().map((h) => `
          <div class="card row-between">
            <div>
              <div style="font-weight:800;">${escapeHtml(h.name)}</div>
              <div class="muted-text">${h.date} · ${formatSeconds(h.durationSec)} · ${h.totalSets} sets · ${h.totalVolume} kg</div>
            </div>
            <span class="badge-pill badge-accent">+${h.xpEarned} XP</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ---- Screen 10, 11, 12, 13: Tools Hub + Subtools + Journal + Cards + Settings ----
  function renderToolsTab() {
    const sub = ui.subView;
    if (sub === 'calories') return `<main class="main-content">${renderCalorieTool()}</main>`;
    if (sub === 'pomodoro') return `<main class="main-content">${renderPomodoroTool()}</main>`;
    if (sub === 'books') return `<main class="main-content">${renderBooksTool()}</main>`;
    if (sub === 'meditation') return `<main class="main-content">${renderMeditationTool()}</main>`;
    if (sub === 'focuslock') return `<main class="main-content">${renderFocusLockTool()}</main>`;
    if (sub === 'counter') return `<main class="main-content">${renderCounterTool()}</main>`;
    if (sub === 'journal') return `<main class="main-content">${renderJournalScreen(true)}</main>`;
    if (sub === 'cards') return `<main class="main-content">${renderCardsScreen()}</main>`;
    if (sub === 'settings') return `<main class="main-content">${renderSettingsScreen()}</main>`;

    const zh = isZh();
    const tiles = [
      { id: 'workout', icon: 'dumbbell', img: './assets-v2/workout-hero.jpg', titleZh: '體能訓練中心', titleEn: 'Workout Hub', descZh: '課表、組數計時與紀錄', descEn: 'Plans, sets & history' },
      { id: 'calories', icon: 'utensils', img: './assets-v2/quest-wake-water.jpg', titleZh: '卡路里與食物庫', titleEn: 'Calorie Tracker', descZh: '本地食物估算＋餐食相片', descEn: 'Local DB + meal photo' },
      { id: 'pomodoro', icon: 'clock', img: './assets-v2/quest-focus-study.jpg', titleZh: '專注番茄鐘', titleEn: 'Focus Pomodoro', descZh: '圓形倒數＋Focus XP', descEn: 'Deep work timer + XP' },
      { id: 'books', icon: 'book-open', img: './assets-v2/quest-reading.jpg', titleZh: '精選書摘與筆記', titleEn: 'Book Summaries', descZh: '8 篇原創精要＋個人筆記', descEn: 'Original summaries + notes' },
      { id: 'meditation', icon: 'wind', img: './assets-v2/meditation.jpg', titleZh: '呼吸引導冥想', titleEn: 'Meditation', descZh: '4-7-8 / 箱式＋語音提示', descEn: 'Guided breath + voice' },
      { id: 'focuslock', icon: 'shield', img: './assets-v2/insight-rogue-hero.jpg', titleZh: '專注鎖定 Focus Lock', titleEn: 'Focus Lock', descZh: '全螢幕專注誓約鎖定', descEn: 'Fullscreen pledge lock' },
      { id: 'counter', icon: 'hash', img: './assets-v2/quest-pushup.jpg', titleZh: '運動次數計數器', titleEn: 'Rep Counter', descZh: '大按鈕快速計次＋入帳', descEn: 'Tap counter + Strength XP' },
      { id: 'journal', icon: 'book', img: './assets-v2/hero-night-city.jpg', titleZh: '覆盤日記 Journal', titleEn: 'Daily Journal', descZh: '相片、心情、完成任務', descEn: 'Mood, photo, quest log' },
      { id: 'cards', icon: 'layers', img: './assets-v2/character-female.jpg', titleZh: '勵志卡牌圖鑑', titleEn: 'Motivational Cards', descZh: '抽取並收藏 25 張卡牌', descEn: 'Draw & collect 25 cards' }
    ];

    return `
      <main class="main-content">
        <div class="row-between">
          <div>
            <div class="eyebrow eyebrow-brand">UTILITIES</div>
            <h1 class="screen-title" style="font-size:34px;">${t('toolsTitle')}</h1>
          </div>
          <button class="btn btn-sm" data-action="open-settings">${icon('gear', 15)} ${t('settings')}</button>
        </div>
        <div class="tools-img-grid">
          ${tiles.map((tl) => `
            <button class="tool-img-tile" data-action="open-tool" data-tool="${tl.id}">
              <img src="${tl.img}" alt="">
              <div class="tool-img-inner">
                <div class="tool-icon-box">${icon(tl.icon, 16)}</div>
                <div>
                  <div style="font-weight:800;font-size:14px;line-height:1.2;">${zh ? tl.titleZh : tl.titleEn}</div>
                  <div class="muted-text" style="font-size:11px;color:var(--ink-2);margin-top:2px;">${zh ? tl.descZh : tl.descEn}</div>
                </div>
              </div>
            </button>
          `).join('')}
        </div>
      </main>
    `;
  }

  function renderToolHeader(title, showBack = true) {
    if (!showBack) {
      return `
        <div class="row-between">
          <div>
            <div class="eyebrow eyebrow-brand">DAILY LOG</div>
            <h1 class="screen-title">${title}</h1>
          </div>
          <button class="icon-btn sm" data-action="open-settings" aria-label="${t('settings')}">${icon('gear', 17)}</button>
        </div>
      `;
    }
    return `
      <div class="row-between">
        <button class="btn btn-sm" data-action="set-subview" data-sub="main">${icon('chevron-left', 16)} ${t('back')}</button>
        <h2 class="section-title">${title}</h2>
        <span style="width:44px;"></span>
      </div>
    `;
  }

  // Tool: Calorie Tracker
  async function analyzeMealPhotoWithGemini(dataUrl) {
    const zh = isZh();
    if (!dataUrl) return;
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      ui.calorieAiLoading = false;
      ui.calorieAiError = false;
      ui.calorieAiStatus = zh
        ? '未設定 Gemini API Key，已改用本地食物庫／手動填寫模式（可於設定填入 API Key 啟用相片辨識）。'
        : 'No Gemini API key set. Using Local Food DB / manual log fallback (add a key in Settings to enable photo AI).';
      render();
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      ui.calorieAiLoading = false;
      ui.calorieAiError = true;
      ui.calorieAiStatus = zh
        ? '目前離線狀態，無法連線 Gemini AI；已切換至本地食物庫／手動估算。'
        : 'Currently offline. Fell back to Local Food DB / manual estimation.';
      render();
      return;
    }

    const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      ui.calorieAiLoading = false;
      ui.calorieAiError = true;
      ui.calorieAiStatus = zh ? '相片格式無法讀取，請手動輸入或從本地食物庫選擇。' : 'Could not read image data; please log manually or pick from Local DB.';
      render();
      return;
    }

    const mimeType = match[1];
    const base64Data = match[2];
    ui.calorieAiLoading = true;
    ui.calorieAiError = false;
    ui.calorieAiStatus = zh ? 'Gemini Flash Vision 正在分析餐食營養…' : 'Analyzing meal photo with Gemini Flash Vision…';
    render();

    const prompt = zh
      ? '請分析呢張食物相片入面嘅主要餐食，估算總熱量同三大營養素，並只回傳純 JSON 物件（唔好加任何額外文字），格式必須係 {"name":"繁體中文食物名稱","kcal":數字,"protein":數字,"carbs":數字,"fat":數字}。'
      : 'Analyze the meal in this photo and estimate total nutrition. Reply with a single JSON object only: {"name":"short meal name","kcal":number,"protein":number,"carbs":number,"fat":number}.';

    const callModel = async (modelId) => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 16000) : null;
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller ? controller.signal : undefined,
          body: JSON.stringify({
            contents: [{
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: base64Data } }
              ]
            }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2
            }
          })
        });
        return res;
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    try {
      let res = await callModel('gemini-2.5-flash');
      if (res.status === 404) {
        res = await callModel('gemini-2.0-flash');
      }
      if (!res.ok) {
        let friendly = zh ? `Gemini API 錯誤 (${res.status})，已切換至本地食物庫／手動模式。` : `Gemini API error (${res.status}). Fell back to Local DB / manual entry.`;
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          friendly = zh ? 'API Key 無效或未授權，請喺設定檢查 Key；目前可繼續用本地食物庫或手動填寫。' : 'Invalid or unauthorized API key. Check Settings; Local DB & manual entry remain available.';
        } else if (res.status === 429) {
          friendly = zh ? 'Gemini API 配額已達上限，請稍後再試或改用本地食物庫估算。' : 'Gemini API quota reached. Try later or use Local Food DB.';
        }
        ui.calorieAiLoading = false;
        ui.calorieAiError = true;
        ui.calorieAiStatus = friendly;
        render();
        return;
      }

      const data = await res.json();
      const rawText = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts || [])
        .map((p) => p.text || '')
        .join('\n')
        .trim();
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned);

      const estName = String(parsed.name || '').trim();
      const estKcal = Number(parsed.kcal);
      if (!estName || !Number.isFinite(estKcal) || estKcal <= 0) {
        throw new Error('Incomplete nutrition estimate');
      }

      ui.calorieDraft = {
        name: estName.slice(0, 60),
        kcal: String(clamp(Math.round(estKcal), 1, 5000)),
        p: String(clamp(Math.round(Number(parsed.protein) || 0), 0, 500)),
        c: String(clamp(Math.round(Number(parsed.carbs) || 0), 0, 800)),
        f: String(clamp(Math.round(Number(parsed.fat) || 0), 0, 400)),
        source: 'gemini-ai'
      };
      ui.calorieAiLoading = false;
      ui.calorieAiError = false;
      ui.calorieAiStatus = zh
        ? 'AI 辨識完成！數值已預填於下方表單，請確認或微調後再按「確認加入今日紀錄」。'
        : 'AI estimate ready! Review the pre-filled values below, then tap confirm to log.';
      render();
      showToast(zh ? `AI 估算：${ui.calorieDraft.name} (${ui.calorieDraft.kcal} kcal)` : `AI estimated: ${ui.calorieDraft.name}`);
    } catch (err) {
      const isAbort = err && err.name === 'AbortError';
      ui.calorieAiLoading = false;
      ui.calorieAiError = true;
      ui.calorieAiStatus = isAbort
        ? (zh ? 'AI 分析連線逾時，已自動保留本地手動／食物庫模式。' : 'AI request timed out. Switched to Local DB / manual entry.')
        : (zh ? '未能從相片解析營養數據，請改用本地食物庫或手動填寫。' : 'Could not parse meal nutrition from photo. Please use Local DB or manual entry.');
      render();
    }
  }

  function renderCalorieTool() {
    const zh = isZh();
    const today = todayStr();
    const hasAiKey = Boolean(getGeminiApiKey());
    const draft = ui.calorieDraft || { name: '', kcal: '', p: '15', c: '30', f: '10', source: 'manual' };
    const entries = (state.tools.calorieEntries || []).filter((e) => e.date === today);
    const sums = entries.reduce((a, e) => ({
      kcal: a.kcal + e.kcal, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f
    }), { kcal: 0, p: 0, c: 0, f: 0 });
    const target = state.tools.calorieTarget || 2100;
    const pct = clamp(Math.round((sums.kcal / target) * 100), 0, 100);
    const pPct = clamp(Math.round((sums.p / 140) * 100), 0, 100);
    const cPct = clamp(Math.round((sums.c / 240) * 100), 0, 100);
    const fPct = clamp(Math.round((sums.f / 70) * 100), 0, 100);

    const q = ui.foodSearch.trim().toLowerCase();
    const foods = FOOD_DB.filter((f) => !q || f.nameZh.toLowerCase().includes(q) || f.nameEn.toLowerCase().includes(q)).slice(0, 8);

    return `
      ${renderToolHeader(zh ? '卡路里追蹤' : 'Calorie Tracker')}
      <div class="card card-hero card-stack">
        <div class="row-between">
          <div>
            <div class="eyebrow eyebrow-brand">${zh ? '今日攝取' : 'TODAY INTAKE'}</div>
            <div class="big-num" style="font-size:44px;margin-top:4px;">${sums.kcal} <span class="muted-text" style="font-size:14px;font-style:normal;">/ ${target} kcal</span></div>
          </div>
          <span class="badge-pill badge-accent">${pct}%</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="card-stack" style="gap:6px;margin-top:4px;">
          <div class="row-between" style="font-size:11px;"><span class="eyebrow">PROTEIN</span><strong>${sums.p}g</strong></div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill up" style="width:${pPct}%"></div></div>
          <div class="row-between" style="font-size:11px;"><span class="eyebrow">CARBS</span><strong>${sums.c}g</strong></div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill" style="width:${cPct}%;background:var(--stat-wisdom);"></div></div>
          <div class="row-between" style="font-size:11px;"><span class="eyebrow">FAT</span><strong>${sums.f}g</strong></div>
          <div class="progress-track" style="height:4px;"><div class="progress-fill gold" style="width:${fPct}%"></div></div>
        </div>
      </div>

      <div class="card card-stack">
        <div class="row-between">
          <span class="badge-pill ${hasAiKey ? 'badge-success' : ''}">${icon(hasAiKey ? 'sparkles' : 'utensils', 12)} ${hasAiKey ? (zh ? 'Gemini Vision AI 已啟用' : 'Gemini Vision AI Active') : (zh ? '本地食物庫估算（Fallback）' : 'Local Food DB (Offline Fallback)')}</span>
          <button class="btn btn-sm" data-action="open-settings">${icon('key', 13)} ${hasAiKey ? (zh ? '管理 Key' : 'API Key') : (zh ? '設定 API Key' : 'Add Key')}</button>
        </div>
        <div class="field">
          <label class="field-label" for="food-search-in">${zh ? '搜尋本地食物庫' : 'Search Local Food DB'}</label>
          <input id="food-search-in" class="input" data-ui-input="foodSearch" value="${escapeHtml(ui.foodSearch)}">
        </div>
        ${foods.map((f) => `
          <div class="row-between" style="padding:7px 0;border-bottom:1px solid var(--line);">
            <div>
              <div style="font-weight:700;font-size:14px;">${zh ? f.nameZh : f.nameEn}</div>
              <div class="muted-text">${f.kcal} kcal · P${f.p} C${f.c} F${f.f}</div>
            </div>
            <button class="btn btn-sm btn-cream" data-action="cal-add-db" data-id="${f.id}">${icon('plus', 14)}</button>
          </div>
        `).join('')}
      </div>

      <form id="calorie-manual-form" class="card card-stack">
        <div class="row-between">
          <h3 class="section-title">${zh ? '相片 AI 辨識／手動紀錄' : 'Photo AI / Manual Meal Log'}</h3>
          ${draft.source === 'gemini-ai' ? `<span class="badge-pill badge-accent">${icon('sparkles', 11)} AI PRE-FILL</span>` : ''}
        </div>
        <label class="upload-drop" for="cal-photo">
          ${icon('camera', 20)}
          <span>${hasAiKey ? (zh ? '拍照或選擇餐食相片 → Gemini AI 自動估算' : 'Snap or pick meal photo → Gemini AI estimate') : (zh ? '選擇餐食相片（未設 Key 會切回本地手動模式）' : 'Attach meal photo (local manual fallback without key)')}</span>
          <input id="cal-photo" class="sr-only-input" type="file" accept="image/*" capture="environment" data-photo-target="calorie">
        </label>
        ${ui.caloriePhotoPreview ? `
          <img class="photo-preview" src="${ui.caloriePhotoPreview}" alt="Meal preview">
          <button type="button" class="btn btn-sm" data-action="cal-ai-analyze" ${ui.calorieAiLoading ? 'disabled' : ''}>
            ${icon('sparkles', 14)} ${ui.calorieAiLoading ? (zh ? 'AI 分析中…' : 'Analyzing…') : (zh ? '用 Gemini Vision 重新辨識' : 'Analyze with Gemini Vision')}
          </button>
        ` : ''}
        ${ui.calorieAiStatus ? `<div class="ai-status-box ${ui.calorieAiError ? 'warn' : 'ok'}">${escapeHtml(ui.calorieAiStatus)}</div>` : ''}
        <div class="field">
          <label class="field-label" for="cal-name">${zh ? '食物名稱' : 'Food Name'}</label>
          <input id="cal-name" class="input" name="name" data-cal-draft="name" value="${escapeHtml(draft.name)}" required>
        </div>
        <div class="row-between">
          <div class="field flex-1"><label class="field-label" for="cal-kcal">kcal</label><input id="cal-kcal" class="input" type="number" name="kcal" data-cal-draft="kcal" value="${escapeHtml(draft.kcal)}" min="1" max="5000" required></div>
          <div class="field flex-1"><label class="field-label" for="cal-p">P (g)</label><input id="cal-p" class="input" type="number" name="p" data-cal-draft="p" value="${escapeHtml(draft.p)}"></div>
          <div class="field flex-1"><label class="field-label" for="cal-c">C (g)</label><input id="cal-c" class="input" type="number" name="c" data-cal-draft="c" value="${escapeHtml(draft.c)}"></div>
          <div class="field flex-1"><label class="field-label" for="cal-f">F (g)</label><input id="cal-f" class="input" type="number" name="f" data-cal-draft="f" value="${escapeHtml(draft.f)}"></div>
        </div>
        <button type="submit" class="cta-primary">${draft.source === 'gemini-ai' ? (zh ? '確認並加入今日紀錄' : 'Confirm AI Result & Log') : (zh ? '新增今日紀錄' : 'Log Meal')}</button>
      </form>

      <div class="card card-stack">
        <h3 class="section-title">${zh ? '今日紀錄' : 'Today Entries'} (${entries.length})</h3>
        ${entries.map((e) => `
          <div class="card-stack" style="padding:8px 0;border-bottom:1px solid var(--line);">
            <div class="row-between">
              <div>
                <div class="row-start" style="gap:6px;">
                  <span style="font-weight:700;">${escapeHtml(e.name)}</span>
                  ${e.source === 'gemini-ai' ? `<span class="badge-pill badge-accent" style="padding:1px 6px;font-size:9px;">AI</span>` : ''}
                </div>
                <div class="muted-text">${e.kcal} kcal · P${e.p} C${e.c} F${e.f}</div>
              </div>
              <button class="icon-btn sm" data-action="cal-delete" data-id="${e.id}" aria-label="${t('delete')}">${icon('trash', 15)}</button>
            </div>
            ${e.photoDataUrl ? `<img class="photo-preview" src="${e.photoDataUrl}" alt="Meal photo">` : ''}
          </div>
        `).join('') || `<span class="muted-text">${t('noData')}</span>`}
      </div>
    `;
  }

  // Tool: Pomodoro
  function renderPomodoroTool() {
    const zh = isZh();
    const p = timers.pomodoro;
    const total = (p.mode === 'work' ? p.workMin : p.breakMin) * 60;
    const r = 82;
    const circ = 2 * Math.PI * r;
    const pct = clamp(p.remainingSec / Math.max(1, total), 0, 1);
    const off = circ * (1 - pct);

    return `
      ${renderToolHeader(zh ? '專注番茄鐘' : 'Focus Pomodoro')}
      <div class="tool-hero-strip"><img src="./assets-v2/quest-focus-study.jpg" alt=""><div class="ths-label">${zh ? '入定 · 一次只做一件事' : 'One task. Full focus.'}</div></div>
      <div class="card card-hero card-stack" style="text-align:center;padding:22px 16px;">
        <div><span class="badge-pill badge-accent">${p.mode === 'work' ? (zh ? '深度工作 WORK' : 'FOCUS WORK') : (zh ? '短暫休息 BREAK' : 'BREAK')}</span></div>
        <div class="timer-ring-wrap">
          <svg viewBox="0 0 190 190" width="190" height="190" style="transform:rotate(-90deg);">
            <circle cx="95" cy="95" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="9"/>
            <circle cx="95" cy="95" r="${r}" fill="none" stroke="var(--brand)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
          </svg>
          <div class="timer-digits">
            <div class="timer-big" data-live="pomo-time">${formatSeconds(p.remainingSec)}</div>
            <div class="muted-text" style="margin-top:4px;">${zh ? `已完成 ${state.tools.focusSessions} 節` : `${state.tools.focusSessions} sessions`}</div>
          </div>
        </div>
        <div class="chip-row" style="justify-content:center;">
          <button class="chip ${p.workMin === 15 ? 'active' : ''}" data-action="pomo-preset" data-w="15" data-b="3">15 / 3</button>
          <button class="chip ${p.workMin === 25 ? 'active' : ''}" data-action="pomo-preset" data-w="25" data-b="5">25 / 5</button>
          <button class="chip ${p.workMin === 50 ? 'active' : ''}" data-action="pomo-preset" data-w="50" data-b="10">50 / 10</button>
        </div>
        <button class="cta-primary" data-action="pomo-toggle">${p.running ? (zh ? '暫停專注' : 'Pause') : (zh ? '開始專注' : 'Start Focus')}</button>
        <div class="row-between">
          <button class="btn flex-1" data-action="pomo-reset">${zh ? '重設' : 'Reset'}</button>
          <button class="btn flex-1" data-action="pomo-complete-now">${zh ? '立即結算 (+35 XP)' : 'Complete (+35 XP)'}</button>
        </div>
      </div>
    `;
  }

  // Tool: Books
  function renderBooksTool() {
    const zh = isZh();
    const allBooks = [...BOOKS, ...(state.tools.customBooks || [])];
    const activeBook = allBooks.find((b) => b.id === ui.selectedBookId) || allBooks[0];
    const note = state.tools.bookNotes[activeBook.id] || '';
    const isRead = state.tools.booksRead.includes(activeBook.id);

    return `
      ${renderToolHeader(zh ? '精選書摘與筆記' : 'Book Summaries')}
      <div class="row-between">
        <span class="badge-pill badge-accent">${zh ? `已讀 ${state.tools.booksRead.length}/${allBooks.length}` : `${state.tools.booksRead.length}/${allBooks.length} READ`}</span>
        <button class="btn btn-sm" data-action="open-add-book">${icon('plus', 14)} ${zh ? '新增書摘' : 'Add Book'}</button>
      </div>

      <div class="h-scroll-chips">
        ${allBooks.map((b) => {
          const read = state.tools.booksRead.includes(b.id);
          return `
            <button class="chip ${b.id === activeBook.id ? 'active' : ''}" data-action="book-select" data-id="${b.id}">
              ${read ? icon('check', 13) : icon('book-open', 13)}
              <span>${escapeHtml(zh ? b.titleZh.split(' (')[0] : b.titleEn)}</span>
            </button>
          `;
        }).join('')}
      </div>

      <article class="card card-stack" style="padding:0;overflow:hidden;">
        <div style="position:relative;height:126px;">
          <img src="./assets-v2/quest-reading.jpg" alt="" style="width:100%;height:100%;object-fit:cover;opacity:0.6;">
          <div style="position:absolute;inset:0;background:linear-gradient(to top,var(--card) 5%,rgba(7,7,8,0.35));"></div>
          <div style="position:absolute;left:14px;right:14px;bottom:10px;" class="row-between">
            <span class="img-chip">${escapeHtml(zh ? activeBook.themeZh : (activeBook.themeEn || activeBook.themeZh))}</span>
            <button class="btn btn-sm ${isRead ? 'btn-cream' : 'btn-primary'}" style="min-height:36px;" data-action="book-toggle-read" data-id="${activeBook.id}">
              ${isRead ? `${icon('check', 14)} ${zh ? '已讀' : 'Read'}` : (zh ? '標記已讀 (+30 XP)' : 'Mark Read (+30 XP)')}
            </button>
          </div>
        </div>
        <div class="card-stack" style="padding:14px;">
          <h3 style="margin:0;font-size:20px;font-weight:900;">${escapeHtml(zh ? activeBook.titleZh : activeBook.titleEn)}</h3>
          <p style="margin:0;line-height:1.6;color:var(--ink-2);">${escapeHtml(zh ? activeBook.summaryZh : activeBook.summaryEn)}</p>
          <div class="card-2">
            <div class="eyebrow eyebrow-brand">${zh ? '今日實踐行動' : 'ACTION PROMPT'}</div>
            <div style="font-weight:700;margin-top:4px;">${escapeHtml(zh ? activeBook.actionZh : activeBook.actionEn)}</div>
          </div>
        </div>
      </article>

      <form id="book-note-form" class="card card-stack" data-book-id="${activeBook.id}">
        <label class="field-label" for="book-note-ta">${zh ? '個人讀書筆記' : 'Personal Notes'}</label>
        <textarea id="book-note-ta" class="textarea" name="note">${escapeHtml(note)}</textarea>
        <button type="submit" class="cta-primary">${t('save')}</button>
      </form>
    `;
  }

  // Tool: Meditation
  function renderMeditationTool() {
    const zh = isZh();
    const m = timers.meditation;
    const pat = BREATH_PATTERNS.find((p) => p.id === m.patternId) || BREATH_PATTERNS[0];
    const curPhase = pat.phases[m.phaseIdx] || pat.phases[0];
    const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

    return `
      ${renderToolHeader(zh ? '呼吸引導冥想' : 'Meditation & Breath')}
      <div class="med-hero-card">
        <img class="med-hero-bg" src="./assets-v2/meditation.jpg" alt="">
        <div class="med-hero-inner">
          <div class="timer-big" data-live="med-time">${formatSeconds(m.remainingSec)}</div>
          <div class="breath-stage">
            <div class="breath-orb ${m.running ? curPhase[0] : ''}" data-live="breath-orb">
              <div>
                <div data-live="breath-phase" style="font-weight:800;font-size:15px;">${curPhase[2]}</div>
                <div data-live="breath-sec" class="muted-text" style="font-size:18px;font-weight:900;">${m.phaseSecLeft}s</div>
              </div>
            </div>
          </div>
          <div class="chip-row" style="justify-content:center;">
            ${BREATH_PATTERNS.map((p) => `<button class="chip ${m.patternId === p.id ? 'active' : ''}" data-action="med-pattern" data-id="${p.id}">${zh ? p.nameZh : p.nameEn}</button>`).join('')}
          </div>
          <div class="chip-row" style="justify-content:center;">
            ${[1, 3, 5, 10].map((min) => `<button class="chip ${m.durationMin === min ? 'active' : ''}" data-action="med-dur" data-min="${min}">${min}m</button>`).join('')}
            ${speechSupported ? `<button class="chip ${m.voice ? 'active' : ''}" data-action="med-voice">${icon('volume', 14)} ${zh ? '語音引導' : 'Voice'}</button>` : ''}
          </div>
          <button class="cta-primary" data-action="med-toggle">${m.running ? (zh ? '暫停呼吸' : 'Pause') : (zh ? '開始冥想呼吸' : 'Start Breathing')}</button>
          <div class="row-between">
            <button class="btn flex-1" data-action="med-reset">${zh ? '重設' : 'Reset'}</button>
            <button class="btn flex-1" data-action="med-complete-now">${zh ? '完成冥想 (+30 XP)' : 'Complete (+30 XP)'}</button>
          </div>
        </div>
      </div>
    `;
  }

  function enterFullscreenSafe() {
    try {
      const el = document.documentElement;
      if (el && el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen().catch(() => {});
      }
    } catch (e) { /* fullscreen optional */ }
  }

  function exitFullscreenSafe() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) { /* ignore */ }
  }

  function openFocusLockReportModal(report) {
    const zh = isZh();
    const minStr = `${Math.floor(report.elapsedSec / 60)}m ${report.elapsedSec % 60}s`;
    let statusTitle = zh ? '專注鎖定結束報告' : 'Focus Lock Report';
    let reasonNote = '';
    if (!report.completed) {
      reasonNote = zh ? '提早解鎖未達完整時長，本次唔會發放 XP。' : 'Exited early — no XP awarded for this session.';
    } else if (report.reason === 'under5m') {
      reasonNote = zh ? '未滿 5 分鐘防刷門檻，唔會計算 XP。' : 'Under 5-min minimum (anti-farm guard) — 0 XP.';
    } else if (report.reason === 'cooldown') {
      reasonNote = zh ? '5 分鐘內冷卻／每日上限防刷保護，本次不重複發放 XP。' : 'Cooldown / daily XP cap active (anti-farm guard) — 0 XP.';
    } else {
      reasonNote = report.leaveCount > 0
        ? (zh ? `已完成專注！因離開畫面 ${report.leaveCount} 次，獎勵調整為 +${report.xpEarned} XP。` : `Cleared! XP adjusted for ${report.leaveCount} screen leave(s): +${report.xpEarned} XP.`)
        : (zh ? `零分心完美守住誓約！獲得 +${report.xpEarned} XP。` : `Zero distractions! Awarded +${report.xpEarned} XP.`);
    }

    openModal(`
      <div class="row-between">
        <span class="badge-pill ${report.xpEarned > 0 ? 'badge-success' : 'badge-warn'}">${report.xpEarned > 0 ? `+${report.xpEarned} XP` : '0 XP'}</span>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <h3 class="rpg-heading" style="font-size:22px;">${statusTitle}</h3>
      <div class="muted-text">${escapeHtml(report.pledge || (zh ? '無指定誓約' : 'Focus Session'))}</div>
      <div class="stat-2x2">
        <div class="card" style="padding:10px;">
          <div class="eyebrow">${zh ? '專注時長' : 'DURATION'}</div>
          <div class="big-num" style="font-size:24px;margin-top:4px;">${minStr}</div>
        </div>
        <div class="card" style="padding:10px;">
          <div class="eyebrow ${report.leaveCount > 0 ? 'eyebrow-danger' : 'eyebrow-up'}">${zh ? '離開次數' : 'LEAVES'}</div>
          <div class="big-num" style="font-size:24px;margin-top:4px;">${report.leaveCount}</div>
        </div>
      </div>
      <div class="ai-status-box ${report.xpEarned > 0 ? 'ok' : 'warn'}">${escapeHtml(reasonNote)}</div>
      <button class="cta-primary" data-action="close-modal">${t('confirm')}</button>
    `);
  }

  function finishFocusLockSession(completed) {
    const fl = timers.focusLock;
    const now = Date.now();
    const wallElapsed = fl.startedAt ? Math.floor((now - fl.startedAt) / 1000) : fl.elapsedSec;
    const elapsedSec = clamp(Math.max(fl.elapsedSec, wallElapsed), 0, fl.durationMin * 60);
    const leaveCount = fl.leaveCount || 0;
    const pledge = fl.pledge || '';

    fl.active = false;
    fl.exitConfirm = false;
    fl.warnBanner = false;
    exitFullscreenSafe();
    syncWakeLock();

    const today = todayStr();
    const logs = state.tools.focusLockLogs || [];
    const rewardedToday = logs.filter((l) => l.date === today && l.xpEarned > 0).length;
    const cooldownOk = now - (state.tools.focusLockLastXpAt || 0) >= 300000;

    let xpEarned = 0;
    let reason = 'ok';
    if (!completed) {
      reason = 'earlyExit';
    } else if (elapsedSec < 300) {
      reason = 'under5m';
    } else if (!cooldownOk || rewardedToday >= 6) {
      reason = 'cooldown';
    } else {
      xpEarned = Math.max(20, 40 - leaveCount * 5);
      const statGain = Math.round(xpEarned * 0.65);
      grantXp(xpEarned, 'discipline', statGain);
      state.tools.focusSessions += 1;
      state.tools.focusLockLastXpAt = now;
      playSfx('quest');
    }

    const report = {
      id: uid('fl'),
      date: today,
      pledge,
      durationMin: fl.durationMin,
      elapsedSec,
      leaveCount,
      xpEarned,
      completed: Boolean(completed),
      reason
    };
    state.tools.focusLockLogs = [...logs.slice(-14), report];
    saveState();
    render();
    openFocusLockReportModal(report);
  }

  // Tool: Focus Lock
  function renderFocusLockTool() {
    const zh = isZh();
    const fl = timers.focusLock;
    const logs = (state.tools.focusLockLogs || []).slice(-5).reverse();
    return `
      ${renderToolHeader(zh ? '專注鎖定 Focus Lock' : 'Focus Lock')}
      <div class="tool-hero-strip"><img src="./assets-v2/insight-rogue-hero.jpg" alt="" style="object-position:center 30%;"><div class="ths-label">${zh ? '鎖定干擾，守住承諾' : 'Lock out distraction'}</div></div>
      <div class="card card-stack">
        <span class="badge-pill badge-warn">${icon('shield', 13)} ${zh ? 'Fullscreen + WakeLock + 離開偵測' : 'Fullscreen + WakeLock + Leave Log'}</span>
        <p class="muted-text" style="margin:0;color:var(--ink-2);">${zh ? '啟動後會請求全螢幕與螢幕常亮，並以 visibilitychange 記錄切出畫面次數；完成 ≥5 分鐘始會發放 XP（含冷卻防刷保護）。瀏覽器仍無法系統級封鎖其他 App。' : 'Requests Fullscreen + WakeLock and logs tab/app switches via visibilitychange. Sessions ≥5 min earn XP (with anti-farm cooldown). Browsers cannot block OS apps.'}</p>
      </div>
      <div class="card card-hero card-stack">
        <div class="field">
          <label class="field-label" for="lock-pledge">${zh ? '今次鎖定承諾（你要完成咩目標？）' : 'Focus Pledge (What will you finish?)'}</label>
          <input id="lock-pledge" class="input" data-lock-pledge value="${escapeHtml(fl.pledge)}">
        </div>
        <div class="chip-row">
          ${[5, 10, 15, 25, 45].map((min) => `<button class="chip ${fl.durationMin === min ? 'active' : ''}" data-action="lock-dur" data-min="${min}">${min} ${zh ? '分鐘' : 'min'}</button>`).join('')}
        </div>
        <div class="muted-text">${zh ? '達成條件：完成 ≥5 分鐘，每次切出畫面扣 5 XP 獎勵' : 'Rule: finish ≥5 min; each screen leave deducts 5 XP from reward'}</div>
        <button class="cta-primary" data-action="lock-start">${icon('lock', 16)} ${zh ? `進入全螢幕專注鎖定 (${fl.durationMin}m)` : `Enter Focus Lock (${fl.durationMin}m)`}</button>
      </div>
      <div class="card card-stack">
        <div class="eyebrow">${zh ? '最近專注報告' : 'RECENT FOCUS REPORTS'}</div>
        ${logs.map((l) => `
          <div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--line);">
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(l.pledge || (zh ? '專注誓約' : 'Focus Pledge'))}</div>
              <div class="muted-text">${l.date} · ${Math.floor(l.elapsedSec / 60)}m${l.elapsedSec % 60}s · ${zh ? `離開 ${l.leaveCount} 次` : `${l.leaveCount} leaves`}</div>
            </div>
            <span class="badge-pill ${l.xpEarned > 0 ? 'badge-success' : ''}">+${l.xpEarned} XP</span>
          </div>
        `).join('') || `<span class="muted-text">${t('noData')}</span>`}
      </div>
    `;
  }

  function renderFocusLockOverlay() {
    const zh = isZh();
    const fl = timers.focusLock;
    if (!fl.active) return '';
    return `
      <div class="focus-lock-overlay" role="dialog" aria-modal="true" aria-label="Focus Lock">
        <img class="focus-lock-bg" src="${getCharacterImg()}" alt="">
        <div class="focus-lock-grad"></div>
        <div class="card-stack" style="gap:10px;align-items:center;">
          <div class="chip-row" style="justify-content:center;">
            <span class="img-chip">${icon('shield', 13)} FOCUS LOCK ACTIVE</span>
            <span class="img-chip">${icon('alert-triangle', 13)} ${zh ? '離開' : 'Leaves'}: <strong data-live="lock-leaves">${fl.leaveCount}</strong></span>
          </div>
          ${fl.leaveCount > 0 ? `
            <div class="focus-warn-banner">
              ${icon('alert-triangle', 16)}
              <span>${zh ? `偵測到離開專注畫面 ${fl.leaveCount} 次！請保持停留直至倒數結束。` : `Detected ${fl.leaveCount} screen leave(s)! Stay on this screen until timer ends.`}</span>
            </div>
          ` : ''}
          <h2 class="rpg-heading" style="margin-top:6px;">${escapeHtml(fl.pledge || (zh ? '遠離手機誘惑，專心眼前目標' : 'Stay locked in on your goal'))}</h2>
        </div>
        <div>
          <div class="timer-big" style="font-size:64px;" data-live="lock-time">${formatSeconds(fl.remainingSec)}</div>
          <div class="muted-text" style="margin-top:6px;">${fl.durationMin >= 5 ? (zh ? '完成 ≥5 分鐘自動結算 +20~40 XP' : 'Auto-awards +20~40 XP on finish (≥5 min)') : (zh ? '少於 5 分鐘不計 XP' : 'Sessions <5 min earn 0 XP')}</div>
        </div>
        <div style="width:100%;max-width:340px;" class="card-stack">
          ${!fl.exitConfirm
            ? `<button class="btn btn-danger btn-block" data-action="lock-ask-exit">${zh ? '我想提早解鎖' : 'Request Early Exit'}</button>`
            : `
              <div class="card card-stack" style="border-color:rgba(239,68,68,0.6);">
                <div style="font-weight:800;">${zh ? '提早離開唔會獲得 XP，確定放棄今次誓約？' : 'Exiting early forfeits XP. Break pledge?'}</div>
                <div class="row-between">
                  <button class="cta-primary flex-1" data-action="lock-stay">${zh ? '繼續堅持' : 'Stay'}</button>
                  <button class="btn btn-danger flex-1" style="min-height:56px;" data-action="lock-confirm-exit">${zh ? '確認放棄' : 'Exit'}</button>
                </div>
              </div>
            `}
        </div>
      </div>
    `;
  }

  // Tool: Workout Counter
  function renderCounterTool() {
    const zh = isZh();
    const c = timers.counter;
    const pct = clamp(Math.round((c.count / Math.max(1, c.target)) * 100), 0, 100);
    const logs = (state.tools.counterLogs || []).slice(-5).reverse();

    return `
      ${renderToolHeader(zh ? '運動次數計數器' : 'Workout Counter')}
      <div class="tool-hero-strip"><img src="./assets-v2/quest-pushup.jpg" alt=""><div class="ths-label">${zh ? '每一吓都計數' : 'Every rep counts'}</div></div>
      <div class="card card-hero card-stack" style="text-align:center;">
        <div class="field" style="text-align:left;">
          <label class="field-label" for="cnt-ex">${zh ? '動作項目' : 'Exercise'}</label>
          <select id="cnt-ex" class="select" data-counter-ex>
            ${EXERCISES.filter((e) => e.equipmentFree).slice(0, 10).map((e) => `<option value="${e.id}" ${c.exerciseId === e.id ? 'selected' : ''}>${zh ? e.nameZh : e.nameEn}</option>`).join('')}
          </select>
        </div>
        <div class="big-num" style="font-size:64px;margin:8px 0;">${c.count}</div>
        <div class="muted-text">${zh ? `目標 ${c.target} 下 (${pct}%)` : `Target ${c.target} reps (${pct}%)`}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="row-between">
          <button class="btn flex-1" style="min-height:58px;font-size:18px;" data-action="cnt-add" data-val="-1">-1</button>
          <button class="cta-primary flex-1" style="min-height:58px;font-size:22px;" data-action="cnt-add" data-val="1">+1</button>
          <button class="btn flex-1" style="min-height:58px;font-size:18px;" data-action="cnt-add" data-val="5">+5</button>
        </div>
        <div class="row-between">
          <button class="btn flex-1" data-action="cnt-motion">${icon('smartphone', 15)} ${zh ? '感應' : 'Motion'}</button>
          <button class="btn flex-1" data-action="cnt-reset">${zh ? '歸零' : 'Reset'}</button>
          <button class="btn btn-cream flex-1" data-action="cnt-log">${zh ? '入帳 +XP' : 'Log +XP'}</button>
        </div>
      </div>
      <div class="card card-stack">
        <div class="eyebrow">${zh ? '最近計數紀錄' : 'RECENT LOGS'}</div>
        ${logs.map((l) => `<div class="row-between"><span>${escapeHtml(l.exercise)}</span><strong>${l.reps} reps · ${l.date}</strong></div>`).join('') || `<span class="muted-text">${t('noData')}</span>`}
      </div>
    `;
  }

  // Screen 11: Journal
  function renderJournalScreen(showBack = true) {
    const zh = isZh();
    const q = ui.journalSearch.trim().toLowerCase();
    const editing = ui.editingJournalId ? state.journal.find((j) => j.id === ui.editingJournalId) : null;
    const activeMood = editing ? editing.mood : (ui.journalMood || 'steady');
    const list = (state.journal || []).filter((j) => {
      if (ui.journalMoodFilter !== 'all' && j.mood !== ui.journalMoodFilter) return false;
      if (q && !j.title.toLowerCase().includes(q) && !j.text.toLowerCase().includes(q)) return false;
      return true;
    }).slice().reverse();

    const moods = [
      { id: 'great', icon: 'flame', label: zh ? '勁好 Great' : 'Great', art: './assets-v2/quest-running.jpg' },
      { id: 'steady', icon: 'zap', label: zh ? '平穩 Steady' : 'Steady', art: './assets-v2/hero-night-city.jpg' },
      { id: 'tough', icon: 'moon', label: zh ? '艱難 Tough' : 'Tough', art: './assets-v2/meditation.jpg' }
    ];

    return `
      ${renderToolHeader(t('journalTitle'), showBack)}
      <form id="journal-form" class="card card-stack">
        <div class="row-between">
          <div>
            <div class="eyebrow eyebrow-brand">${editing ? (zh ? '編輯紀錄' : 'EDIT ENTRY') : (zh ? '每日覆盤' : 'NEW ENTRY')}</div>
            <h3 class="section-title" style="margin-top:2px;">${editing ? (zh ? '更新日記' : 'Update Entry') : (zh ? '發佈會自動完成日記任務' : 'Auto-completes Journal Quest')}</h3>
          </div>
          ${editing ? `<button type="button" class="btn btn-sm" data-action="jr-cancel-edit">${t('cancel')}</button>` : ''}
        </div>
        <div class="field">
          <label class="field-label" for="jr-title">${zh ? '標題' : 'Title'}</label>
          <input id="jr-title" class="input" name="title" value="${escapeHtml(editing ? editing.title : '')}" required maxlength="60" style="font-size:18px;font-weight:800;">
        </div>
        <div class="field">
          <span class="field-label">${zh ? '心情狀態' : 'Mood'}</span>
          <input id="jr-mood" type="hidden" name="mood" value="${activeMood}">
          <div class="chip-row">
            ${moods.map((m) => `
              <button type="button" class="chip ${activeMood === m.id ? 'active' : ''}" data-action="jr-set-mood" data-mood="${m.id}">
                ${icon(m.icon, 14)} <span>${m.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <div class="row-between">
            <label class="field-label" for="jr-text">${zh ? '今日反思 / 感恩 / 改進點' : 'Reflection & Takeaway'}</label>
            <button type="button" class="btn btn-sm" data-action="jr-dictate" style="min-height:32px;padding:4px 10px;">${icon('mic', 14)} ${zh ? '語音' : 'Dictate'}</button>
          </div>
          <textarea id="jr-text" class="textarea" name="text" required>${escapeHtml(editing ? editing.text : '')}</textarea>
        </div>
        <label class="upload-drop" for="jr-photo">
          ${icon('camera', 20)}
          <span>${zh ? '點擊附上相片（本地壓縮儲存）' : 'Tap to attach photo (compressed)'}</span>
          <input id="jr-photo" class="sr-only-input" type="file" accept="image/*" capture="environment" data-photo-target="journal">
        </label>
        ${(ui.journalPhotoPreview || (editing && editing.photoDataUrl))
          ? `<img class="photo-preview" src="${ui.journalPhotoPreview || editing.photoDataUrl}" alt="Journal preview">`
          : ''}
        <button type="submit" class="cta-primary">${editing ? t('save') : (zh ? '發佈日記 (+30 XP)' : 'Publish Entry (+30 XP)')}</button>
      </form>

      <div class="card card-stack">
        <div class="field">
          <label class="field-label" for="jr-search">${t('search')}</label>
          <input id="jr-search" class="input" data-ui-input="journalSearch" value="${escapeHtml(ui.journalSearch)}">
        </div>
        <div class="chip-row">
          <button class="chip ${ui.journalMoodFilter === 'all' ? 'active' : ''}" data-action="jr-mood-filter" data-mood="all">${zh ? '全部' : 'All'}</button>
          ${moods.map((m) => `<button class="chip ${ui.journalMoodFilter === m.id ? 'active' : ''}" data-action="jr-mood-filter" data-mood="${m.id}">${icon(m.icon, 13)} ${m.label}</button>`).join('')}
        </div>
      </div>

      <div class="card-stack">
        ${list.map((j) => {
          const mObj = moods.find((x) => x.id === j.mood) || moods[1];
          return `
            <article class="card journal-card">
              ${j.photoDataUrl
                ? `<img class="journal-cover" src="${j.photoDataUrl}" alt="Journal attachment">`
                : `<img class="journal-cover strip" src="${mObj.art}" alt="">`}
              <div class="journal-body">
                <div class="row-between">
                  <div class="row-start">
                    <span class="eyebrow">${j.date}</span>
                    <span class="badge-pill">${icon(mObj.icon, 12)} ${mObj.label}</span>
                  </div>
                  <div class="row-start" style="gap:4px;">
                    <button class="icon-btn sm" data-action="jr-edit" data-id="${j.id}" aria-label="${t('edit')}">${icon('pencil', 14)}</button>
                    <button class="icon-btn sm" data-action="jr-delete" data-id="${j.id}" aria-label="${t('delete')}">${icon('trash', 14)}</button>
                  </div>
                </div>
                <h4 style="margin:2px 0 0;font-size:17px;font-weight:800;">${escapeHtml(j.title)}</h4>
                <p style="margin:0;white-space:pre-wrap;color:var(--ink-2);font-size:14px;">${escapeHtml(j.text)}</p>
              </div>
            </article>
          `;
        }).join('') || `<div class="card muted-text">${t('noData')}</div>`}
      </div>
    `;
  }

  // Screen 12: Motivational Cards
  function renderCardsScreen() {
    const zh = isZh();
    const today = todayStr();
    const collected = new Set(state.cards.collectedIds || []);
    const pinned = CARDS.find((c) => c.id === state.cards.pinnedCardId) || CARDS[0];
    const dailyUsed = state.cards.lastDrawDate === today;
    const filtered = CARDS.filter((c) => ui.cardFilter === 'all' || c.stat === ui.cardFilter);

    return `
      ${renderToolHeader(t('cardsTitle'))}
      <div class="tarot-stage">
        <div class="tarot-card rar-${pinned.rarity} ${ui.cardFlipping ? 'flipping' : ''}">
          <img class="tarot-card-bg" src="./assets-v2/hero-night-city.jpg" alt="">
          <div class="row-between">
            <span class="img-chip" style="color:${STAT_META[pinned.stat].color};">${statIcon(pinned.stat, 13)} ${STAT_META[pinned.stat].en} · ${pinned.rarity.toUpperCase()}</span>
            <span class="img-chip">${collected.size}/${CARDS.length}</span>
          </div>
          <div style="text-align:center;padding:12px 0;">
            <div style="display:inline-flex;color:var(--brand);margin-bottom:10px;opacity:0.85;">${icon('sunrise', 36)}</div>
            <div class="eyebrow eyebrow-brand" style="margin-bottom:8px;">${escapeHtml(zh ? pinned.titleZh : pinned.titleEn)}</div>
            <p style="margin:0;font-size:22px;font-weight:800;line-height:1.35;color:var(--ink);">${escapeHtml(zh ? pinned.quoteZh : pinned.quoteEn)}</p>
          </div>
          <div class="row-between">
            <span class="eyebrow">LIFE RESET ARCHIVE</span>
            <span class="eyebrow">${pinned.id.toUpperCase()}</span>
          </div>
        </div>
      </div>

      <button class="cta-primary" data-action="draw-card">${icon('sparkles', 17)} ${dailyUsed ? (zh ? '再抽一張 (5 XP)' : 'Bonus Draw (5 XP)') : (zh ? '抽取今日卡牌 (+15 XP)' : 'Draw Daily Card (+15 XP)')}</button>

      <div class="h-scroll-chips">
        <button class="chip ${ui.cardFilter === 'all' ? 'active' : ''}" data-action="card-filter" data-stat="all">${zh ? '全部' : 'All'}</button>
        ${STAT_KEYS.map((k) => `<button class="chip ${ui.cardFilter === k ? 'active' : ''}" data-action="card-filter" data-stat="${k}">${STAT_META[k].en}</button>`).join('')}
      </div>

      <div class="card-coll-grid">
        ${filtered.map((c) => {
          const own = collected.has(c.id);
          const isPin = c.id === pinned.id;
          return `
            <div class="card card-stack" style="padding:10px;opacity:${own ? 1 : 0.45};border-color:${isPin ? 'var(--cream)' : 'var(--line)'};justify-content:space-between;">
              <div class="row-between">
                <span class="eyebrow" style="color:${STAT_META[c.stat].color};font-size:10px;">${STAT_META[c.stat].short}</span>
                <span class="muted-text" style="font-size:9px;text-transform:uppercase;">${c.rarity}</span>
              </div>
              <div style="font-weight:800;font-size:12px;line-height:1.25;">${own ? escapeHtml(zh ? c.titleZh : c.titleEn) : '?'}</div>
              ${own
                ? `<button class="btn btn-sm ${isPin ? 'btn-cream' : ''}" style="min-height:32px;padding:4px 8px;font-size:11px;" data-action="pin-card" data-id="${c.id}">${isPin ? (zh ? '已置頂' : 'Pinned') : (zh ? '置頂' : 'Pin')}</button>`
                : `<span class="muted-text" style="font-size:10px;">${icon('lock', 11)}</span>`}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  async function parseAppleHealthXmlFile(file) {
    const zh = isZh();
    const MAX_BYTES = 4 * 1024 * 1024;
    if (!file) return;
    try {
      const truncated = file.size > MAX_BYTES;
      const slice = truncated ? file.slice(file.size - MAX_BYTES, file.size) : file;
      const text = await slice.text();

      const getAttr = (tag, name) => {
        const m = new RegExp(`\\b${name}="([^"]*)"`, 'i').exec(tag);
        return m ? m[1] : '';
      };
      const parseHealthTs = (raw) => {
        if (!raw) return NaN;
        const iso = String(raw).trim()
          .replace(/^(\d{4}-\d{2}-\d{2})\s+/, '$1T')
          .replace(/\s+([+-]\d{2})(\d{2})$/, '$1:$2');
        return Date.parse(iso);
      };

      const stepsByDay = {};
      const asleepByDay = {};
      const inBedByDay = {};
      const workoutsByDay = {};
      const allDates = [];

      const recordRe = /<Record\b[^>]*>/g;
      let m;
      while ((m = recordRe.exec(text)) !== null) {
        const tag = m[0];
        const type = getAttr(tag, 'type');
        const startRaw = getAttr(tag, 'startDate');
        const dateKey = startRaw.slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;

        if (type === 'HKQuantityTypeIdentifierStepCount') {
          const val = parseFloat(getAttr(tag, 'value'));
          if (Number.isFinite(val) && val > 0 && val < 200000) {
            stepsByDay[dateKey] = (stepsByDay[dateKey] || 0) + val;
            allDates.push(dateKey);
          }
        } else if (type === 'HKCategoryTypeIdentifierSleepAnalysis') {
          const endRaw = getAttr(tag, 'endDate');
          const valStr = getAttr(tag, 'value');
          if (/Awake/i.test(valStr)) continue;
          const t0 = parseHealthTs(startRaw);
          const t1 = parseHealthTs(endRaw);
          if (!Number.isFinite(t0) || !Number.isFinite(t1)) continue;
          const hrs = (t1 - t0) / 3600000;
          if (hrs <= 0 || hrs > 16) continue;
          const nightKey = /^\d{4}-\d{2}-\d{2}$/.test(endRaw.slice(0, 10)) ? endRaw.slice(0, 10) : dateKey;
          if (/Asleep/i.test(valStr)) {
            asleepByDay[nightKey] = (asleepByDay[nightKey] || 0) + hrs;
          } else {
            inBedByDay[nightKey] = (inBedByDay[nightKey] || 0) + hrs;
          }
          allDates.push(nightKey);
        }
      }

      const workoutRe = /<Workout\b[^>]*>/g;
      while ((m = workoutRe.exec(text)) !== null) {
        const tag = m[0];
        const startRaw = getAttr(tag, 'startDate');
        const dateKey = startRaw.slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
          workoutsByDay[dateKey] = (workoutsByDay[dateKey] || 0) + 1;
          allDates.push(dateKey);
        }
      }

      if (!allDates.length) {
        ui.healthImportError = true;
        ui.healthImportStatus = zh
          ? '未能在檔案搵到步數、睡眠或運動紀錄，請確認係 Apple Health 匯出嘅 export.xml。'
          : 'No steps, sleep, or workout records found. Please select an Apple Health export.xml.';
        render();
        return;
      }

      allDates.sort();
      const minDateFound = allDates[0];
      const maxDate = allDates[allDates.length - 1];
      const winStart7 = addDays(maxDate, -6);
      const winStart14 = addDays(maxDate, -13);

      const pickRecent = (map) => {
        let keys = Object.keys(map).filter((d) => d >= winStart7 && d <= maxDate);
        if (!keys.length) keys = Object.keys(map).filter((d) => d >= winStart14 && d <= maxDate);
        if (!keys.length) keys = Object.keys(map).slice(-7);
        return keys;
      };

      const stepDays = pickRecent(stepsByDay);
      const sleepMap = Object.keys(asleepByDay).length ? asleepByDay : inBedByDay;
      const sleepDays = pickRecent(sleepMap);
      const workoutDays7 = Object.keys(workoutsByDay).filter((d) => d >= winStart7 && d <= maxDate);

      const nextSteps = stepDays.length
        ? Math.round(stepDays.reduce((a, d) => a + stepsByDay[d], 0) / stepDays.length)
        : state.profile.healthBaseline.steps;
      const nextSleep = sleepDays.length
        ? clamp(Math.round((sleepDays.reduce((a, d) => a + sleepMap[d], 0) / sleepDays.length) * 10) / 10, 2, 14)
        : state.profile.healthBaseline.sleepHours;
      const nextWorkouts = workoutDays7.length
        ? clamp(workoutDays7.reduce((a, d) => a + workoutsByDay[d], 0), 0, 14)
        : (Object.keys(workoutsByDay).length ? 1 : state.profile.healthBaseline.workoutsPerWeek);

      const rangeStart = winStart7 > minDateFound ? winStart7 : minDateFound;
      state.profile.healthBaseline = {
        steps: nextSteps,
        sleepHours: nextSleep,
        workoutsPerWeek: nextWorkouts,
        source: 'apple-health',
        importedAt: todayStr(),
        dataDateRange: `${rangeStart} ~ ${maxDate}`
      };
      saveState();

      ui.healthImportError = false;
      ui.healthImportStatus = zh
        ? `已從 Apple Health 匯入（${rangeStart} ~ ${maxDate}）：日均 ${nextSteps} 步 · 睡眠 ${nextSleep}h · 週運動 ${nextWorkouts} 次${truncated ? '（大型檔案已掃描最後 4MB 近期紀錄）' : ''}。`
        : `Imported Apple Health (${rangeStart} ~ ${maxDate}): ${nextSteps} steps/day · ${nextSleep}h sleep · ${nextWorkouts} workouts/wk${truncated ? ' (scanned latest 4MB tail)' : ''}.`;
      render();
      showToast(zh ? 'Apple Health 基線已更新！' : 'Apple Health baseline updated!');
    } catch (err) {
      ui.healthImportError = true;
      ui.healthImportStatus = zh ? '讀取 XML 失敗，請確認檔案格式正確。' : 'Failed to read XML file.';
      render();
    }
  }

  function bytesToBase64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 8192) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function runByteTransform(bytes, streamInstance) {
    const writer = streamInstance.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const reader = streamInstance.readable.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.length;
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    chunks.forEach((c) => { merged.set(c, offset); offset += c.length; });
    return merged;
  }

  async function encodeSyncCode(st) {
    const clean = sanitizeStateForExport(st, { stripPhotos: true });
    const json = JSON.stringify(clean);
    if (typeof CompressionStream === 'function') {
      try {
        const rawBytes = new TextEncoder().encode(json);
        const gz = await runByteTransform(rawBytes, new CompressionStream('gzip'));
        return `LRS2-${bytesToBase64(gz)}`;
      } catch (e) { /* fallback to LRS1 */ }
    }
    return `LRS1-${encodeBase64Utf8(json)}`;
  }

  async function decodeSyncCode(raw) {
    const cleaned = String(raw || '').replace(/\s+/g, '');
    let json = '';
    if (cleaned.startsWith('LRS2-')) {
      if (typeof DecompressionStream !== 'function') {
        throw new Error('DecompressionStream unsupported');
      }
      const gzBytes = base64ToBytes(cleaned.slice(5));
      const plainBytes = await runByteTransform(gzBytes, new DecompressionStream('gzip'));
      json = new TextDecoder().decode(plainBytes);
    } else if (cleaned.startsWith('LRS1-')) {
      json = decodeBase64Utf8(cleaned.slice(5));
    } else {
      throw new Error('Invalid prefix');
    }
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || !('totalXp' in parsed) || !parsed.profile || typeof parsed.profile !== 'object') {
      throw new Error('Invalid state payload');
    }
    return parsed;
  }

  // Screen 13: Settings (iOS Grouped Square List)
  function renderSettingsScreen() {
    const zh = isZh();
    const notifSupported = typeof window !== 'undefined' && 'Notification' in window;
    const notifPerm = notifSupported ? Notification.permission : 'unsupported';
    const gender = getAvatar();
    const hb = state.profile.healthBaseline || { steps: 5500, sleepHours: 7, workoutsPerWeek: 2, source: 'manual', dataDateRange: '' };

    return `
      ${renderToolHeader(t('settingsTitle'))}

      <div class="eyebrow">${zh ? '角色與健康基線' : 'PROFILE & BASELINE'}</div>
      <form id="settings-profile-form" class="settings-group">
        <div class="settings-row">
          <div class="row-start"><img class="top-avatar-img" src="${getAvatarImg()}" alt=""><span style="font-weight:700;">${zh ? '角色外觀' : 'Avatar'}</span></div>
          <div class="segmented" style="width:150px;">
            <button type="button" class="seg-btn ${gender === 'male' ? 'active' : ''}" style="min-height:30px;font-size:11px;" data-action="toggle-avatar" data-avatar="male">${zh ? '男' : 'Male'}</button>
            <button type="button" class="seg-btn ${gender === 'female' ? 'active' : ''}" style="min-height:30px;font-size:11px;" data-action="toggle-avatar" data-avatar="female">${zh ? '女' : 'Female'}</button>
          </div>
        </div>
        <div class="settings-row">
          <label class="field-label" for="set-name" style="width:92px;">${zh ? '名稱' : 'Name'}</label>
          <input id="set-name" class="input flex-1" name="name" value="${escapeHtml(state.profile.name)}" required style="min-height:38px;">
        </div>
        <div class="settings-row">
          <label class="field-label" for="set-class" style="width:92px;">${zh ? '職業' : 'Class'}</label>
          <select id="set-class" class="select flex-1" name="classId" style="min-height:38px;">
            ${CLASSES.map((c) => `<option value="${c.id}" ${state.profile.classId === c.id ? 'selected' : ''}>${zh ? c.nameZh : c.nameEn}</option>`).join('')}
          </select>
        </div>
        <div class="settings-row">
          <label class="field-label" for="set-cal" style="width:92px;">${zh ? '卡路里目標' : 'Calorie'}</label>
          <input id="set-cal" class="input flex-1" type="number" name="calorieTarget" min="1000" max="5000" value="${state.tools.calorieTarget}" style="min-height:38px;">
        </div>
        <div class="settings-row">
          <label class="field-label" for="set-steps" style="width:92px;">${zh ? '步數基線' : 'Steps'}</label>
          <input id="set-steps" class="input flex-1" type="number" name="steps" value="${state.profile.healthBaseline.steps}" style="min-height:38px;">
        </div>
        <div class="settings-row">
          <label class="field-label" for="set-sleep" style="width:92px;">${zh ? '睡眠 (h)' : 'Sleep (h)'}</label>
          <input id="set-sleep" class="input flex-1" type="number" step="0.5" name="sleepHours" value="${hb.sleepHours}" style="min-height:38px;">
        </div>
        <div class="settings-row">
          <div class="row-start">
            ${icon('heart-pulse', 17)}
            <div>
              <div style="font-weight:700;">${zh ? '匯入 Apple Health (export.xml)' : 'Import Apple Health (export.xml)'}</div>
              <div class="muted-text">${hb.source === 'apple-health' && hb.dataDateRange ? `${zh ? '來源：Apple Health · ' : 'Source: Apple Health · '}${escapeHtml(hb.dataDateRange)}` : (zh ? '目前：手動輸入基線（支援大檔尾段掃描）' : 'Current: Manual baseline (safe large-file scan)')}</div>
            </div>
          </div>
          <label class="btn btn-sm btn-cream" style="cursor:pointer;">
            ${zh ? '匯入 XML' : 'Import XML'}
            <input type="file" accept=".xml,text/xml,application/xml" data-import-health class="sr-only-input">
          </label>
        </div>
        ${ui.healthImportStatus ? `<div style="padding:8px 14px;"><div class="ai-status-box ${ui.healthImportError ? 'warn' : 'ok'}">${escapeHtml(ui.healthImportStatus)}</div></div>` : ''}
        <div style="padding:12px 14px;">
          <button type="submit" class="cta-primary">${t('save')}</button>
        </div>
      </form>

      <div class="eyebrow">${zh ? '訂閱方案與個人版' : 'SUBSCRIPTION & EDITION'}</div>
      <div class="settings-group">
        <div class="settings-row">
          <div class="row-start">
            ${icon('credit-card', 17)}
            <div>
              <div style="font-weight:700;">${zh ? '個人版已免費解鎖' : 'Personal Edition Unlocked'}</div>
              <div class="muted-text">${zh ? `方案參考：${(state.subscription && state.subscription.plan === 'monthly') ? '月費 HK$88' : '年費 HK$288（7日試用）'} · 無真實收費` : `Plan ref: ${(state.subscription && state.subscription.plan === 'monthly') ? 'Monthly HK$88' : 'Annual HK$288 (7d trial)'} · Free`}</div>
            </div>
          </div>
          <button class="btn btn-sm btn-cream" data-action="open-paywall">${zh ? '重睇方案' : 'View Plan'}</button>
        </div>
      </div>

      <div class="eyebrow">${zh ? '語言與規則' : 'LANGUAGE & RULES'}</div>
      <div class="settings-group">
        <div class="settings-row">
          <div class="row-start">${icon('book-open', 17)}<span>${zh ? '介面語言' : 'Language'}</span></div>
          <button class="btn btn-sm" data-action="toggle-lang">${zh ? '繁體中文 → EN' : 'English → 繁中'}</button>
        </div>
        <div class="settings-row">
          <div class="flex-1">
            <div style="font-weight:700;">${t('hardModeOn')}</div>
            <div class="muted-text">${zh ? '鎖定編輯、跳過扣 30 XP、僅 1 次豁免' : 'Locks edits, 30 XP penalty, 1 skip day'}</div>
          </div>
          <button class="toggle-sw ${state.settings.hardMode ? 'on' : ''}" data-action="toggle-hardmode" aria-label="${t('hardModeOn')}" aria-pressed="${state.settings.hardMode}"></button>
        </div>
        <div class="settings-row">
          <div class="row-start flex-1">
            ${icon(state.settings.soundEnabled !== false ? 'volume' : 'volume-x', 17)}
            <div>
              <div style="font-weight:700;">${zh ? '音效回饋 (WebAudio)' : 'Sound Effects (WebAudio)'}</div>
              <div class="muted-text">${zh ? '完成任務、升級、抽卡、跳過合成音效' : 'Synthesized chimes on quests, level-ups & cards'}</div>
            </div>
          </div>
          <div class="row-start" style="gap:6px;">
            <button class="btn btn-sm" data-action="test-sfx">${zh ? '試聽' : 'Test'}</button>
            <button class="toggle-sw ${state.settings.soundEnabled !== false ? 'on' : ''}" data-action="toggle-sound" aria-label="Toggle Sound" aria-pressed="${state.settings.soundEnabled !== false}"></button>
          </div>
        </div>
        <div class="settings-row">
          <div class="row-start flex-1">
            ${icon('smartphone', 17)}
            <div>
              <div style="font-weight:700;">${zh ? '震動回饋 (Haptics)' : 'Haptic Vibration'}</div>
              <div class="muted-text">${zh ? '支援震動嘅手機瀏覽器提供觸覺提示' : 'Triggers navigator.vibrate on supported devices'}</div>
            </div>
          </div>
          <button class="toggle-sw ${state.settings.hapticsEnabled !== false ? 'on' : ''}" data-action="toggle-haptics" aria-label="Toggle Haptics" aria-pressed="${state.settings.hapticsEnabled !== false}"></button>
        </div>
      </div>

      <div class="eyebrow">${zh ? 'AI 卡路里辨識 (GEMINI)' : 'AI CALORIE VISION (GEMINI)'}</div>
      <form id="gemini-key-form" class="settings-group">
        <div class="settings-row">
          <div class="row-start">${icon('key', 17)}<span style="font-weight:700;">Gemini API Key</span></div>
          <span class="badge-pill ${getGeminiApiKey() ? 'badge-success' : ''}">${getGeminiApiKey() ? (zh ? '已設定' : 'SAVED') : (zh ? '未設定 · 本地庫' : 'NONE · LOCAL DB')}</span>
        </div>
        <div class="settings-row">
          <input id="set-gemini-key" class="input flex-1" type="password" name="apiKey" autocomplete="off" placeholder="AIza..." value="${escapeHtml(getGeminiApiKey())}" style="min-height:38px;">
        </div>
        <div class="settings-row">
          <button type="submit" class="btn btn-sm btn-primary flex-1">${t('save')}</button>
          <button type="button" class="btn btn-sm" data-action="clear-gemini-key">${zh ? '清除 Key' : 'Clear'}</button>
        </div>
        <div style="padding:10px 14px;">
          <div class="muted-text">${zh ? '安全說明：API Key 只儲存於本機瀏覽器 localStorage（lifeResetGeminiKey），唔會寫入 JSON 匯出或同步碼。' : 'Security: Stored only in local browser localStorage; excluded from JSON backups & sync codes.'}</div>
        </div>
      </form>

      <div class="eyebrow">${zh ? '每日提醒' : 'REMINDERS'}</div>
      <div class="settings-group">
        <div class="settings-row">
          <div class="row-start">${icon('bell', 17)}<span>${zh ? '提醒時間' : 'Reminder Time'}</span></div>
          <div class="row-start">
            <input class="input" type="time" value="${state.settings.reminderTime}" data-setting-time aria-label="Reminder time" style="width:110px;min-height:38px;padding:4px 8px;">
            <button class="toggle-sw ${state.settings.reminderEnabled ? 'on' : ''}" data-action="toggle-reminder" aria-label="Toggle reminder" aria-pressed="${state.settings.reminderEnabled}"></button>
          </div>
        </div>
        <div class="settings-row">
          <span class="muted-text">${zh ? `通知權限：${notifPerm}` : `Permission: ${notifPerm}`}</span>
          <div class="row-start">
            <button class="btn btn-sm" data-action="req-notif">${zh ? '授權' : 'Allow'}</button>
            <button class="btn btn-sm" data-action="test-notif">${zh ? '測試' : 'Test'}</button>
          </div>
        </div>
      </div>

      <div class="eyebrow">${zh ? '跨裝置同步碼' : 'DEVICE SYNC CODE'}</div>
      <div class="settings-group">
        <div style="padding:12px 14px;border-bottom:1px solid var(--line);" class="card-stack">
          <div class="row-between">
            <div class="row-start">${icon('refresh', 17)}<strong style="font-size:14px;">${zh ? '壓縮 Base64 同步碼' : 'Compressed Base64 Sync Code'}</strong></div>
            <button type="button" class="btn btn-sm btn-cream" data-action="gen-sync-code">${zh ? '產生同步碼' : 'Generate'}</button>
          </div>
          <div class="muted-text">${zh ? '安全與體積說明：同步碼已排除本機 Gemini API Key 同餐食／日記相片，完整保留任務、XP、訓練、卡牌、筆記同賽季進度。' : 'Excludes Gemini API key and meal/journal photos to stay compact; syncs quests, XP, workouts, cards, notes & season data.'}</div>
          ${ui.exportedSyncCode ? `
            <div class="mono-box" style="max-height:92px;overflow-y:auto;">${escapeHtml(ui.exportedSyncCode)}</div>
            <div class="row-between">
              <span class="muted-text">${ui.exportedSyncCode.length} chars</span>
              <button type="button" class="btn btn-sm btn-primary" data-action="copy-sync-code">${icon('copy', 14)} ${zh ? '複製／分享同步碼' : 'Copy / Share'}</button>
            </div>
          ` : ''}
        </div>
        <form id="import-sync-form" style="padding:12px 14px;" class="card-stack">
          <label class="field-label" for="sync-code-in">${zh ? '貼上另一部裝置嘅同步碼' : 'Paste Sync Code from Another Device'}</label>
          <textarea id="sync-code-in" class="textarea" name="code" rows="3" placeholder="LRS2-..." style="min-height:76px;font-family:ui-monospace,monospace;font-size:11px;">${escapeHtml(ui.syncCodeInput)}</textarea>
          <button type="submit" class="btn btn-block">${icon('upload', 15)} ${zh ? '預覽並匯入同步碼' : 'Preview & Import Sync Code'}</button>
        </form>
      </div>

      <div class="eyebrow">${zh ? '資料備份' : 'DATA & BACKUP'}</div>
      <div class="settings-group">
        <div class="settings-row">
          <div class="row-start">${icon('download', 17)}<span>${zh ? '匯出 JSON 備份' : 'Export JSON Backup'}</span></div>
          <button class="btn btn-sm" data-action="export-json">${zh ? '下載' : 'Export'}</button>
        </div>
        <div class="settings-row">
          <div class="row-start">${icon('upload', 17)}<span>${zh ? '匯入 JSON 還原' : 'Import JSON Backup'}</span></div>
          <label class="btn btn-sm" style="cursor:pointer;">
            ${zh ? '選擇檔案' : 'Import'}
            <input type="file" accept=".json,application/json" data-import-json class="sr-only-input">
          </label>
        </div>
        <div class="settings-row">
          <div class="row-start">${icon('sparkles', 17)}<span>${zh ? '載入示範進度 (Day 12)' : 'Load Demo Progress'}</span></div>
          <button class="btn btn-sm" data-action="seed-demo">${zh ? '載入' : 'Load'}</button>
        </div>
        <div class="settings-row">
          <div class="row-start" style="color:var(--danger);">${icon('trash', 17)}<span>${zh ? '重設全部本地資料' : 'Reset All Local Data'}</span></div>
          <button class="btn btn-danger btn-sm" data-action="reset-all">${zh ? '重設' : 'Reset'}</button>
        </div>
      </div>

      <div class="card card-stack">
        <div class="eyebrow">${zh ? 'INSTALL & LIMITATIONS' : 'INSTALL & LIMITATIONS'}</div>
        <p class="sub-text" style="margin:0;"><strong>${zh ? '安裝到 iPhone 主畫面：' : 'Add to Home Screen:'}</strong> ${zh ? '用 Safari 打開此頁 → 點底部「分享」 → 選擇「加入主畫面」即可全螢幕離線使用。' : 'Open in Safari → Share → Add to Home Screen for standalone offline use.'}</p>
        <p class="muted-text" style="margin:0;"><strong>${zh ? '技術限制說明：' : 'Native Limitations:'}</strong> ${zh ? '純靜態 PWA 無法提供 iOS 桌面 Widget、直接讀取 Apple Health、系統級封鎖其他 App 或全球雲端伺服器；本應用以手動健康基線、全螢幕 Focus Lock、本地賽季及邀請碼交換替代。' : 'Static PWAs cannot provide iOS widgets, direct Apple Health reads, OS-wide app blocking, or a global backend. Replaced with manual baselines, Focus Lock, and local invite codes.'}</p>
      </div>
    `;
  }

  /* =========================================================================
   * 11. MAIN RENDER & EVENT DELEGATION
   * ========================================================================= */
  function render() {
    const root = document.getElementById('app');
    if (!root) return;

    if (ui.showPaywall) {
      root.innerHTML = renderPaywallScreen(Boolean(state.onboarded && state.paywallUnlocked));
      return;
    }

    if (!state.onboarded) {
      root.innerHTML = renderOnboarding();
      return;
    }

    if (!state.paywallUnlocked) {
      root.innerHTML = renderPaywallScreen(false);
      return;
    }

    let screenHtml = '';
    if (ui.tab === 'home') screenHtml = renderHome();
    else if (ui.tab === 'rating') screenHtml = renderRatingTab();
    else if (ui.tab === 'journal') screenHtml = `<main class="main-content">${renderJournalScreen(false)}</main>`;
    else if (ui.tab === 'workout') screenHtml = renderWorkoutTab();
    else if (ui.tab === 'season') screenHtml = renderSeasonTab();
    else screenHtml = renderToolsTab();

    root.innerHTML = `
      ${renderTopBar()}
      ${screenHtml}
      ${renderBottomNav()}
      ${renderFocusLockOverlay()}
    `;
  }

  function handleActionClick(btn) {
    const action = btn.dataset.action;
    if (!action) return;

    switch (action) {
      case 'close-modal':
      case 'close-modal-backdrop':
        closeModal();
        break;

      case 'toggle-lang':
        state.settings.lang = state.settings.lang === 'zh-Hant' ? 'en' : 'zh-Hant';
        saveState();
        render();
        break;

      case 'switch-tab':
        ui.tab = btn.dataset.tab;
        ui.subView = ui.tab === 'workout' ? 'templates' : 'main';
        render();
        break;

      case 'set-subview':
        ui.subView = btn.dataset.sub;
        render();
        break;

      case 'open-settings':
        ui.tab = 'tools';
        ui.subView = 'settings';
        render();
        break;

      case 'open-tool':
        if (btn.dataset.tool === 'workout') {
          ui.tab = 'workout';
          ui.subView = 'templates';
        } else if (btn.dataset.tool === 'journal') {
          ui.tab = 'journal';
          ui.subView = 'main';
        } else {
          ui.tab = 'tools';
          ui.subView = btn.dataset.tool;
        }
        render();
        break;

      case 'open-workout':
        ui.tab = 'workout';
        ui.subView = 'templates';
        render();
        break;

      case 'open-character':
        ui.tab = 'rating';
        ui.subView = 'character';
        render();
        break;

      case 'open-achievements':
        ui.tab = 'rating';
        ui.subView = 'achievements';
        render();
        break;

      case 'ach-detail':
        openAchievementDetailModal(btn.dataset.id);
        break;

      case 'open-profile':
        ui.tab = 'season';
        ui.subView = 'profile';
        render();
        break;

      case 'toggle-avatar':
        state.profile.avatar = btn.dataset.avatar === 'female' ? 'female' : 'male';
        saveState();
        render();
        break;

      case 'home-filter':
        ui.homeFilter = btn.dataset.filter || 'todo';
        ui.questMenuId = null;
        render();
        break;

      case 'rating-mode':
        ui.ratingMode = btn.dataset.mode || 'current';
        render();
        break;

      case 'quest-menu':
        ui.questMenuId = ui.questMenuId === btn.dataset.id ? null : btn.dataset.id;
        render();
        break;

      case 'jr-set-mood': {
        ui.journalMood = btn.dataset.mood || 'steady';
        const hid = document.getElementById('jr-mood');
        if (hid) hid.value = ui.journalMood;
        const form = document.getElementById('journal-form');
        if (form) {
          form.querySelectorAll('[data-action="jr-set-mood"]').forEach((c) => {
            c.classList.toggle('active', c.dataset.mood === ui.journalMood);
          });
        }
        break;
      }

      case 'qe-stat': {
        ui.qeStat = btn.dataset.stat || 'discipline';
        const hid = document.getElementById('qe-stat');
        if (hid) hid.value = ui.qeStat;
        const form = document.getElementById('quest-editor-form');
        if (form) {
          form.querySelectorAll('[data-action="qe-stat"]').forEach((c) => {
            c.classList.toggle('active', c.dataset.stat === ui.qeStat);
          });
        }
        break;
      }

      case 'qe-xp-step': {
        const xpIn = document.getElementById('qe-xp');
        if (xpIn) {
          const next = clamp((Number(xpIn.value) || 30) + (Number(btn.dataset.delta) || 0), 15, 60);
          xpIn.value = String(next);
        }
        break;
      }

      // Onboarding actions
      case 'ob-next':
        ui.onboardStep = Math.min(9, ui.onboardStep + 1);
        render();
        break;
      case 'ob-prev':
        ui.onboardStep = Math.max(0, ui.onboardStep - 1);
        render();
        break;
      case 'ob-ans-pick':
        if (ui.onboardDraft && ui.onboardDraft.answers && btn.dataset.key) {
          ui.onboardDraft.answers[btn.dataset.key] = btn.dataset.val;
          render();
        }
        break;
      case 'ob-class':
        ui.onboardDraft.classId = btn.dataset.id;
        render();
        break;
      case 'ob-avatar':
        if (ui.onboardDraft) {
          ui.onboardDraft.avatar = btn.dataset.avatar === 'female' ? 'female' : 'male';
          render();
        }
        break;
      case 'ob-goal': {
        const gid = btn.dataset.id;
        const arr = ui.onboardDraft.goals;
        const idx = arr.indexOf(gid);
        if (idx >= 0 && arr.length > 1) arr.splice(idx, 1);
        else if (idx < 0 && arr.length < 3) arr.push(gid);
        render();
        break;
      }
      case 'ob-intensity':
        ui.onboardDraft.intensity = btn.dataset.val;
        render();
        break;
      case 'ob-hardmode':
        ui.onboardDraft.hardMode = !ui.onboardDraft.hardMode;
        render();
        break;
      case 'ob-finish':
        finishOnboarding();
        break;
      case 'ob-to-paywall':
        ui.onboardStep = 9;
        ui.showPaywall = true;
        render();
        break;
      case 'paywall-plan':
        ui.paywallPlan = btn.dataset.plan === 'monthly' ? 'monthly' : 'annual';
        render();
        break;
      case 'paywall-unlock':
        if (state.onboarded) {
          state.paywallUnlocked = true;
          state.subscription = {
            plan: ui.paywallPlan || 'annual',
            unlockedAt: state.subscription && state.subscription.unlockedAt ? state.subscription.unlockedAt : todayStr(),
            mode: 'personal-free'
          };
          ui.showPaywall = false;
          saveState();
          render();
          showToast(isZh() ? '已免費解鎖個人版全部功能！' : 'All personal features unlocked!');
        } else {
          finishOnboarding();
        }
        break;
      case 'open-paywall':
        ui.showPaywall = true;
        render();
        break;
      case 'close-paywall':
        ui.showPaywall = false;
        if (!state.onboarded && ui.onboardStep === 9) {
          ui.onboardStep = 8;
        }
        render();
        break;

      // Home date & quests
      case 'dismiss-hm-notice':
        state.hardMode.pendingNotice = null;
        saveState();
        render();
        break;
      case 'shift-date': {
        const delta = Number(btn.dataset.delta) || 0;
        const nextDate = addDays(state.selectedDate || todayStr(), delta);
        const minDate = state.programStartDate;
        const maxDate = addDays(todayStr(), 2);
        if (nextDate >= minDate && nextDate <= maxDate) {
          state.selectedDate = nextDate;
          saveState();
          render();
        }
        break;
      }
      case 'select-date':
        state.selectedDate = btn.dataset.date;
        saveState();
        render();
        break;
      case 'toggle-quest':
        toggleQuestComplete(state.selectedDate || todayStr(), btn.dataset.id);
        break;
      case 'skip-quest':
        skipQuest(state.selectedDate || todayStr(), btn.dataset.id);
        break;
      case 'open-add-quest':
        openQuestEditorModal(null);
        break;
      case 'edit-quest':
        openQuestEditorModal(btn.dataset.id);
        break;
      case 'delete-quest': {
        if (state.settings.hardMode) {
          showToast(isZh() ? '硬核模式不可刪除任務！' : 'Cannot delete quests in Hard Mode.');
          break;
        }
        if (state.quests.length <= 2) {
          showToast(isZh() ? '最少需保留 2 項任務以計算連勝。' : 'Keep at least 2 quests for streak tracking.');
          break;
        }
        state.quests = state.quests.filter((q) => q.id !== btn.dataset.id);
        saveState();
        render();
        break;
      }

      // Character & Boss & Gear
      case 'strike-boss':
        strikeBoss(btn.dataset.id);
        break;
      case 'toggle-gear':
        toggleEquipGear(btn.dataset.id);
        break;

      // Season
      case 'claim-season-reward': {
        const sr = SEASON_REWARDS.find((r) => r.id === btn.dataset.id);
        if (!sr || state.season.claimedRewards.includes(sr.id) || state.totalXp < sr.minXp) break;
        state.season.claimedRewards.push(sr.id);
        grantXp(sr.rewardXp, 'confidence', 15);
        saveState();
        render();
        showToast(isZh() ? `領取 ${sr.titleZh} (+${sr.rewardXp} XP)` : `Claimed ${sr.titleEn} (+${sr.rewardXp} XP)`);
        break;
      }
      case 'gen-invite-code': {
        const payload = {
          v: 1,
          name: state.profile.name,
          classId: state.profile.classId,
          xp: state.totalXp,
          streak: getStreak(),
          level: getLevelInfo().level
        };
        ui.exportedInviteCode = `LR1-${encodeBase64Utf8(JSON.stringify(payload))}`;
        render();
        break;
      }
      case 'gen-sample-friend': {
        const sample = { v: 1, name: 'Sora', classId: 'creator', xp: 760, streak: 6, level: 5 };
        ui.friendCodeInput = `LR1-${encodeBase64Utf8(JSON.stringify(sample))}`;
        render();
        showToast(isZh() ? '已填入示範好友邀請碼，按「匯入好友」即可測試。' : 'Sample friend code filled. Tap Import Friend.');
        break;
      }
      case 'copy-invite-code':
        if (ui.exportedInviteCode) {
          shareText('Life Reset Invite', ui.exportedInviteCode).then((ok) =>
            showToast(ok ? (isZh() ? '邀請碼已分享／複製' : 'Invite shared/copied') : (isZh() ? '請手動複製邀請碼' : 'Copy the code manually'))
          );
        }
        break;
      case 'remove-friend':
        state.season.friends = state.season.friends.filter((f) => f.id !== btn.dataset.id);
        saveState();
        render();
        break;

      // Workout
      case 'wk-start-template': {
        const all = [...WORKOUT_TEMPLATES, ...(state.workouts.customTemplates || [])];
        const tpl = all.find((x) => x.id === btn.dataset.id);
        if (!tpl) break;
        timers.workout = {
          active: true,
          templateName: isZh() ? tpl.nameZh : (tpl.nameEn || tpl.nameZh),
          startedAt: Date.now(),
          elapsedSec: 0,
          exercises: tpl.items.map((eid) => {
            const ex = EXERCISES.find((e) => e.id === eid) || EXERCISES[0];
            return {
              exerciseId: ex.id,
              nameZh: ex.nameZh,
              nameEn: ex.nameEn,
              sets: Array.from({ length: ex.sets }, () => ({ reps: ex.reps, weight: ex.weight, done: false }))
            };
          }),
          restSec: 0,
          restRunning: false
        };
        ui.subView = 'templates';
        render();
        break;
      }
      case 'wk-add-quick': {
        const ex = EXERCISES.find((e) => e.id === btn.dataset.id);
        if (!ex) break;
        if (!timers.workout.active) {
          timers.workout = {
            active: true,
            templateName: isZh() ? ex.nameZh : ex.nameEn,
            startedAt: Date.now(),
            elapsedSec: 0,
            exercises: [],
            restSec: 0,
            restRunning: false
          };
        }
        timers.workout.exercises.push({
          exerciseId: ex.id,
          nameZh: ex.nameZh,
          nameEn: ex.nameEn,
          sets: Array.from({ length: ex.sets }, () => ({ reps: ex.reps, weight: ex.weight, done: false }))
        });
        ui.subView = 'templates';
        render();
        showToast(isZh() ? `已加入 ${ex.nameZh}` : `Added ${ex.nameEn}`);
        break;
      }
      case 'wk-add-set': {
        const ex = timers.workout.exercises[Number(btn.dataset.eidx)];
        if (ex) {
          const last = ex.sets[ex.sets.length - 1] || { reps: 10, weight: 0 };
          ex.sets.push({ reps: last.reps, weight: last.weight, done: false });
          render();
        }
        break;
      }
      case 'wk-toggle-set': {
        const ex = timers.workout.exercises[Number(btn.dataset.eidx)];
        const s = ex && ex.sets[Number(btn.dataset.sidx)];
        if (s) {
          s.done = !s.done;
          if (s.done) {
            timers.workout.restSec = 60;
            timers.workout.restRunning = true;
          }
          render();
        }
        break;
      }
      case 'wk-start-rest':
        timers.workout.restSec = Number(btn.dataset.sec) || 60;
        timers.workout.restRunning = true;
        render();
        break;
      case 'wk-cancel':
        timers.workout.active = false;
        timers.workout.restRunning = false;
        render();
        break;
      case 'wk-finish': {
        let doneSets = 0;
        let volume = 0;
        timers.workout.exercises.forEach((ex) => {
          ex.sets.forEach((s) => {
            if (s.done) {
              doneSets += 1;
              volume += (Number(s.reps) || 0) * (Number(s.weight) || 0);
            }
          });
        });
        const xpEarned = Math.max(30, 25 + doneSets * 5);
        state.workouts.history.push({
          id: uid('wk'),
          date: todayStr(),
          name: timers.workout.templateName,
          durationSec: timers.workout.elapsedSec,
          totalSets: doneSets,
          totalVolume: Math.round(volume),
          xpEarned
        });
        timers.workout.active = false;
        timers.workout.restRunning = false;
        grantXp(xpEarned, 'strength', 28);
        saveState();
        ui.subView = 'history';
        render();
        showToast(isZh() ? `訓練完成！+${xpEarned} XP & Strength +28` : `Workout logged! +${xpEarned} XP`);
        break;
      }
      case 'wk-filter-muscle':
        ui.workoutMuscle = btn.dataset.muscle;
        render();
        break;
      case 'wk-toggle-equipfree':
        ui.workoutEquipFree = !ui.workoutEquipFree;
        render();
        break;
      case 'bld-toggle-ex': {
        const eid = btn.dataset.id;
        const idx = ui.builderItems.indexOf(eid);
        if (idx >= 0) ui.builderItems.splice(idx, 1);
        else ui.builderItems.push(eid);
        render();
        break;
      }
      case 'bld-save': {
        const name = ui.builderName.trim();
        if (!name || !ui.builderItems.length) {
          showToast(isZh() ? '請輸入課表名稱並選擇至少 1 個動作。' : 'Enter a template name and pick >=1 exercise.');
          break;
        }
        state.workouts.customTemplates.push({
          id: uid('wt'),
          nameZh: name,
          nameEn: name,
          items: ui.builderItems.slice()
        });
        ui.builderName = '';
        saveState();
        ui.subView = 'templates';
        render();
        showToast(isZh() ? '自訂課表已儲存！' : 'Custom template saved!');
        break;
      }

      // Tools: Calorie
      case 'cal-add-db': {
        const f = FOOD_DB.find((x) => x.id === btn.dataset.id);
        if (!f) break;
        state.tools.calorieEntries.unshift({
          id: uid('cal'),
          date: todayStr(),
          name: isZh() ? f.nameZh : f.nameEn,
          kcal: f.kcal, p: f.p, c: f.c, f: f.f,
          photoDataUrl: '',
          source: 'db'
        });
        saveState();
        render();
        showToast(`+ ${isZh() ? f.nameZh : f.nameEn} (${f.kcal} kcal)`);
        break;
      }
      case 'cal-delete':
        state.tools.calorieEntries = state.tools.calorieEntries.filter((e) => e.id !== btn.dataset.id);
        saveState();
        render();
        break;
      case 'cal-ai-analyze':
        if (ui.caloriePhotoPreview) analyzeMealPhotoWithGemini(ui.caloriePhotoPreview);
        break;
      case 'clear-gemini-key':
        setGeminiApiKey('');
        ui.calorieAiStatus = '';
        ui.calorieAiError = false;
        render();
        showToast(isZh() ? '已清除 Gemini API Key（改用本地庫模式）' : 'Gemini API Key cleared');
        break;

      // Tools: Pomodoro
      case 'pomo-preset':
        timers.pomodoro.running = false;
        timers.pomodoro.mode = 'work';
        timers.pomodoro.workMin = Number(btn.dataset.w) || 25;
        timers.pomodoro.breakMin = Number(btn.dataset.b) || 5;
        timers.pomodoro.remainingSec = timers.pomodoro.workMin * 60;
        render();
        break;
      case 'pomo-toggle':
        timers.pomodoro.running = !timers.pomodoro.running;
        render();
        break;
      case 'pomo-reset':
        timers.pomodoro.running = false;
        timers.pomodoro.mode = 'work';
        timers.pomodoro.remainingSec = timers.pomodoro.workMin * 60;
        render();
        break;
      case 'pomo-complete-now':
        timers.pomodoro.running = false;
        timers.pomodoro.remainingSec = timers.pomodoro.workMin * 60;
        state.tools.focusSessions += 1;
        grantXp(35, 'focus', 24);
        saveState();
        render();
        showToast(isZh() ? '番茄鐘達標！+35 XP' : 'Pomodoro logged! +35 XP');
        break;

      // Tools: Books
      case 'book-select':
        ui.selectedBookId = btn.dataset.id;
        render();
        break;
      case 'book-toggle-read': {
        const bid = btn.dataset.id;
        const idx = state.tools.booksRead.indexOf(bid);
        if (idx >= 0) {
          state.tools.booksRead.splice(idx, 1);
        } else {
          state.tools.booksRead.push(bid);
          grantXp(30, 'wisdom', 22);
          showToast(isZh() ? '完成閱讀！+30 XP & Wisdom +22' : 'Book marked read! +30 XP');
        }
        saveState();
        render();
        break;
      }
      case 'open-add-book':
        openModal(`
          <div class="row-between">
            <h3 class="section-title">${isZh() ? '新增自訂書摘' : 'Add Custom Book'}</h3>
            <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
          </div>
          <form id="add-book-form" class="card-stack">
            <div class="field"><label class="field-label" for="bk-title">${isZh() ? '書名' : 'Title'}</label><input id="bk-title" class="input" name="title" required></div>
            <div class="field"><label class="field-label" for="bk-theme">${isZh() ? '主題' : 'Theme'}</label><input id="bk-theme" class="input" name="theme" value="${isZh() ? '個人筆記' : 'Personal'}"></div>
            <div class="field"><label class="field-label" for="bk-sum">${isZh() ? '核心重點' : 'Key Summary'}</label><textarea id="bk-sum" class="textarea" name="summary" required></textarea></div>
            <div class="field"><label class="field-label" for="bk-act">${isZh() ? '實踐行動' : 'Action Prompt'}</label><input id="bk-act" class="input" name="action" required></div>
            <button type="submit" class="cta-primary">${t('save')}</button>
          </form>
        `);
        break;

      // Tools: Meditation
      case 'med-pattern': {
        timers.meditation.running = false;
        timers.meditation.patternId = btn.dataset.id;
        const pat = BREATH_PATTERNS.find((p) => p.id === btn.dataset.id) || BREATH_PATTERNS[0];
        timers.meditation.phaseIdx = 0;
        timers.meditation.phaseSecLeft = pat.phases[0][1];
        render();
        break;
      }
      case 'med-dur':
        timers.meditation.running = false;
        timers.meditation.durationMin = Number(btn.dataset.min) || 3;
        timers.meditation.remainingSec = timers.meditation.durationMin * 60;
        render();
        break;
      case 'med-voice':
        timers.meditation.voice = !timers.meditation.voice;
        if (timers.meditation.voice) speakCue(isZh() ? '語音引導已開啟' : 'Voice cues enabled');
        render();
        break;
      case 'med-toggle':
        timers.meditation.running = !timers.meditation.running;
        if (timers.meditation.running) {
          const pat = BREATH_PATTERNS.find((p) => p.id === timers.meditation.patternId) || BREATH_PATTERNS[0];
          speakCue(pat.phases[timers.meditation.phaseIdx][2]);
        }
        render();
        break;
      case 'med-reset': {
        timers.meditation.running = false;
        timers.meditation.remainingSec = timers.meditation.durationMin * 60;
        const pat = BREATH_PATTERNS.find((p) => p.id === timers.meditation.patternId) || BREATH_PATTERNS[0];
        timers.meditation.phaseIdx = 0;
        timers.meditation.phaseSecLeft = pat.phases[0][1];
        render();
        break;
      }
      case 'med-complete-now':
        timers.meditation.running = false;
        timers.meditation.remainingSec = timers.meditation.durationMin * 60;
        state.tools.meditationSessions += 1;
        grantXp(30, 'discipline', 20);
        saveState();
        render();
        showToast(isZh() ? '冥想紀錄完成！+30 XP' : 'Meditation logged! +30 XP');
        break;

      // Tools: Focus Lock
      case 'lock-dur':
        timers.focusLock.durationMin = Number(btn.dataset.min) || 15;
        render();
        break;
      case 'lock-start':
        timers.focusLock.active = true;
        timers.focusLock.exitConfirm = false;
        timers.focusLock.elapsedSec = 0;
        timers.focusLock.startedAt = Date.now();
        timers.focusLock.leaveCount = 0;
        timers.focusLock.leaveEvents = [];
        timers.focusLock.warnBanner = false;
        timers.focusLock.remainingSec = timers.focusLock.durationMin * 60;
        enterFullscreenSafe();
        syncWakeLock();
        render();
        break;
      case 'lock-ask-exit':
        timers.focusLock.exitConfirm = true;
        render();
        break;
      case 'lock-stay':
        timers.focusLock.exitConfirm = false;
        render();
        break;
      case 'lock-confirm-exit':
        finishFocusLockSession(false);
        break;

      // Tools: Counter
      case 'share-progress': {
        const lvl = getLevelInfo();
        shareText('Life Reset', `Life Reset DAY ${getProgramDay()}/66 · Level ${lvl.level} · ${state.totalXp} XP · ${getStreak()} day streak`).then((ok) => showToast(ok ? (isZh() ? '進度已分享／複製' : 'Progress shared/copied') : (isZh() ? '分享失敗' : 'Share failed')));
        break;
      }
      case 'jr-dictate': {
        const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Rec) { showToast(isZh() ? '此裝置不支援語音輸入，請打字。' : 'Speech recognition unsupported here.'); break; }
        const rec = new Rec(); rec.lang = isZh() ? 'zh-HK' : 'en-US'; rec.interimResults = false;
        rec.onresult = (ev) => { const ta = document.getElementById('jr-text'); if (ta) ta.value += (ta.value ? ' ' : '') + ev.results[0][0].transcript; };
        rec.onerror = () => showToast(isZh() ? '語音輸入失敗，請再試或打字。' : 'Dictation failed.');
        try { rec.start(); showToast(isZh() ? '請講嘢…' : 'Listening…'); } catch (e) { showToast(isZh() ? '語音輸入未能啟動' : 'Dictation could not start'); }
        break;
      }
      case 'cnt-motion': {
        const startMotion = () => {
          let last = 0;
          const handler = (ev) => {
            const a = ev.accelerationIncludingGravity; if (!a) return;
            const mag = Math.sqrt((a.x||0)**2 + (a.y||0)**2 + (a.z||0)**2);
            const now = Date.now();
            if (mag > 16 && now - last > 650) { last = now; timers.counter.count += 1; render(); }
          };
          window.addEventListener('devicemotion', handler);
          showToast(isZh() ? '感應計數已開：做動作會自動 +1（30 秒後自動停）' : 'Motion counting on for 30s');
          setTimeout(() => window.removeEventListener('devicemotion', handler), 30000);
        };
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
          DeviceMotionEvent.requestPermission().then((r) => { if (r === 'granted') startMotion(); else showToast(isZh() ? '未獲感應權限，可用大按鈕計數。' : 'Motion permission denied; use tap counter.'); }).catch(() => showToast(isZh() ? '感應權限請求失敗' : 'Motion permission failed'));
        } else if ('DeviceMotionEvent' in window) startMotion();
        else showToast(isZh() ? '此裝置不支援感應計數，可用大按鈕。' : 'Motion unsupported; use tap counter.');
        break;
      }
      case 'cnt-add':
        timers.counter.count = Math.max(0, timers.counter.count + (Number(btn.dataset.val) || 0));
        render();
        break;
      case 'cnt-reset':
        timers.counter.count = 0;
        render();
        break;
      case 'cnt-log': {
        if (timers.counter.count <= 0) {
          showToast(isZh() ? '先累積次數再紀錄！' : 'Count at least 1 rep first.');
          break;
        }
        const ex = EXERCISES.find((e) => e.id === timers.counter.exerciseId) || EXERCISES[0];
        const xp = clamp(Math.round(timers.counter.count * 0.8), 10, 45);
        state.tools.counterLogs.push({
          id: uid('cnt'),
          date: todayStr(),
          exercise: isZh() ? ex.nameZh : ex.nameEn,
          reps: timers.counter.count
        });
        timers.counter.count = 0;
        grantXp(xp, 'strength', Math.round(xp * 0.7));
        saveState();
        render();
        showToast(`+${xp} XP · Strength`);
        break;
      }

      // Journal
      case 'jr-mood-filter':
        ui.journalMoodFilter = btn.dataset.mood;
        render();
        break;
      case 'jr-edit':
        ui.editingJournalId = btn.dataset.id;
        ui.journalPhotoPreview = '';
        render();
        break;
      case 'jr-cancel-edit':
        ui.editingJournalId = null;
        ui.journalPhotoPreview = '';
        render();
        break;
      case 'jr-delete':
        state.journal = state.journal.filter((j) => j.id !== btn.dataset.id);
        saveState();
        render();
        break;

      // Cards
      case 'card-filter':
        ui.cardFilter = btn.dataset.stat;
        render();
        break;
      case 'pin-card':
        state.cards.pinnedCardId = btn.dataset.id;
        saveState();
        render();
        break;
      case 'draw-card': {
        const today = todayStr();
        const freeToday = state.cards.lastDrawDate !== today;
        const uncollected = CARDS.filter((c) => !state.cards.collectedIds.includes(c.id));
        const pool = uncollected.length ? uncollected : CARDS;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (!state.cards.collectedIds.includes(picked.id)) {
          state.cards.collectedIds.push(picked.id);
        }
        state.cards.pinnedCardId = picked.id;
        state.cards.lastDrawDate = today;
        ui.cardFlipping = true;
        grantXp(freeToday ? 15 : 5, picked.stat, freeToday ? 10 : 4);
        playSfx('card');
        saveState();
        render();
        setTimeout(() => { ui.cardFlipping = false; }, 450);
        showToast(isZh() ? `抽中：${picked.titleZh}` : `Drew: ${picked.titleEn}`);
        break;
      }

      // Settings
      case 'toggle-hardmode':
        state.settings.hardMode = !state.settings.hardMode;
        saveState();
        render();
        showToast(state.settings.hardMode ? (isZh() ? '硬核模式已開啟' : 'Hard Mode enabled') : (isZh() ? '硬核模式已關閉' : 'Hard Mode disabled'));
        break;
      case 'toggle-sound':
        state.settings.soundEnabled = state.settings.soundEnabled === false;
        saveState();
        if (state.settings.soundEnabled) playSfx('quest');
        render();
        break;
      case 'toggle-haptics':
        state.settings.hapticsEnabled = state.settings.hapticsEnabled === false;
        saveState();
        if (state.settings.hapticsEnabled) triggerHaptic([20]);
        render();
        break;
      case 'test-sfx':
        playSfx('levelup');
        showToast(isZh() ? '已播放升級音效與震動回饋' : 'Played SFX & haptics test');
        break;
      case 'toggle-reminder':
        state.settings.reminderEnabled = !state.settings.reminderEnabled;
        saveState();
        render();
        break;
      case 'req-notif':
        if (typeof window !== 'undefined' && 'Notification' in window) {
          Notification.requestPermission().then((perm) => {
            render();
            showToast(`Notification permission: ${perm}`);
          });
        } else {
          showToast(isZh() ? '此瀏覽器不支援 Notification API' : 'Notification API unsupported here.');
        }
        break;
      case 'test-notif':
        triggerAppNotification('Life Reset', isZh() ? '通知測試成功！準備完成今日任務。' : 'Reminder test successful!');
        break;
      case 'gen-sync-code':
        encodeSyncCode(state).then((code) => {
          ui.exportedSyncCode = code;
          render();
          showToast(isZh() ? `已產生同步碼 (${code.length} 字元)` : `Sync code generated (${code.length} chars)`);
        }).catch(() => {
          showToast(isZh() ? '產生同步碼失敗' : 'Could not generate sync code');
        });
        break;
      case 'copy-sync-code':
        if (ui.exportedSyncCode) {
          shareText('Life Reset Sync Code', ui.exportedSyncCode).then((ok) =>
            showToast(ok ? (isZh() ? '同步碼已複製／分享' : 'Sync code copied/shared') : (isZh() ? '請手動複製同步碼' : 'Copy sync code manually'))
          );
        }
        break;
      case 'confirm-import-sync': {
        if (!ui.pendingSyncState) break;
        const incoming = ui.pendingSyncState;
        const merged = deepMerge(createEmptyState(), incoming);
        if (merged.onboarded && incoming.paywallUnlocked === undefined) {
          merged.paywallUnlocked = true;
        }
        state = merged;
        ui.pendingSyncState = null;
        ui.syncCodeInput = '';
        ui.exportedSyncCode = '';
        saveState();
        closeModal();
        ui.tab = 'home';
        ui.subView = 'main';
        render();
        showToast(isZh() ? '同步碼已成功匯入並套用進度！' : 'Sync code imported!');
        break;
      }
      case 'export-json': {
        const cleanExport = sanitizeStateForExport(state, { stripPhotos: false });
        const blob = new Blob([JSON.stringify(cleanExport, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `life-reset-backup-${todayStr()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(isZh() ? '已匯出 JSON 備份' : 'Backup JSON downloaded');
        break;
      }
      case 'seed-demo':
        seedDemoState();
        break;
      case 'reset-all':
        openModal(`
          <h3 class="section-title">${isZh() ? '確定重設全部資料？' : 'Reset All Local Data?'}</h3>
          <p class="sub-text">${isZh() ? '將會清除所有進度、日記與紀錄並返回初始導覽。建議先匯出 JSON 備份。' : 'Clears all progress, journal entries, and returns to onboarding.'}</p>
          <div class="row-between">
            <button class="btn flex-1" data-action="close-modal">${t('cancel')}</button>
            <button class="btn btn-danger flex-1" data-action="confirm-reset-all">${isZh() ? '確認清除' : 'Confirm Reset'}</button>
          </div>
        `);
        break;
      case 'confirm-reset-all':
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(GEMINI_KEY_STORAGE);
        state = createEmptyState();
        ui.onboardStep = 0;
        ui.onboardDraft = null;
        closeModal();
        render();
        showToast(isZh() ? '已重設全部資料' : 'All data reset');
        break;
    }
  }

  function handleFormSubmit(form) {
    if (form.id === 'quest-editor-form') {
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      const stat = String(fd.get('stat') || 'discipline');
      const xp = clamp(Number(fd.get('xp')) || 30, 15, 60);
      if (!title) return;
      if (ui.editingQuestId) {
        const q = state.quests.find((x) => x.id === ui.editingQuestId);
        if (q) {
          q.titleZh = title;
          q.titleEn = title;
          q.stat = stat;
          q.xp = xp;
          q.statXp = Math.round(xp * 0.72);
        }
      } else {
        state.quests.push({
          id: uid('q'),
          titleZh: title,
          titleEn: title,
          stat,
          xp,
          statXp: Math.round(xp * 0.72),
          tag: 'custom'
        });
      }
      ui.editingQuestId = null;
      saveState();
      closeModal();
      render();
      return;
    }

    if (form.id === 'checkin-form') {
      const fd = new FormData(form);
      const today = todayStr();
      const firstToday = !state.checkIns[today];
      state.checkIns[today] = {
        energy: Number(fd.get('energy')) || 3,
        mood: String(fd.get('mood') || 'steady'),
        note: String(fd.get('note') || '').trim()
      };
      if (firstToday) grantXp(10, 'wisdom', 8);
      saveState();
      render();
      showToast(firstToday ? (isZh() ? 'Check-in 已儲存！+10 XP' : 'Check-in saved! +10 XP') : (isZh() ? 'Check-in 已更新' : 'Check-in updated'));
      return;
    }

    if (form.id === 'import-friend-form') {
      const fd = new FormData(form);
      const raw = String(fd.get('code') || '').trim();
      if (!raw.startsWith('LR1-')) {
        showToast(isZh() ? '邀請碼格式無效（需以 LR1- 開頭）' : 'Invalid invite code (must start with LR1-)');
        return;
      }
      try {
        const obj = JSON.parse(decodeBase64Utf8(raw.slice(4)));
        if (!obj || typeof obj.name !== 'string') throw new Error('bad');
        state.season.friends.push({
          id: uid('fr'),
          name: obj.name.slice(0, 24),
          classId: obj.classId || 'strategist',
          xp: Number(obj.xp) || 0,
          streak: Number(obj.streak) || 0,
          level: Number(obj.level) || 1,
          addedAt: todayStr()
        });
        ui.friendCodeInput = '';
        saveState();
        render();
        showToast(isZh() ? `已加入好友 ${obj.name}` : `Imported friend ${obj.name}`);
      } catch (e) {
        showToast(isZh() ? '邀請碼解析失敗' : 'Could not decode invite code');
      }
      return;
    }

    if (form.id === 'import-sync-form') {
      const fd = new FormData(form);
      const raw = String(fd.get('code') || '').trim();
      if (!raw) {
        showToast(isZh() ? '請先貼上同步碼' : 'Paste a sync code first');
        return;
      }
      decodeSyncCode(raw).then((parsed) => {
        const zh = isZh();
        const lvInfo = getLevelInfo(Number(parsed.totalXp) || 0);
        const pName = (parsed.profile && parsed.profile.name) || 'Challenger';
        const qCount = Array.isArray(parsed.quests) ? parsed.quests.length : 0;
        const jCount = Array.isArray(parsed.journal) ? parsed.journal.length : 0;
        ui.pendingSyncState = parsed;
        openModal(`
          <div class="row-between">
            <span class="badge-pill badge-warn">${zh ? '確認匯入覆蓋' : 'CONFIRM SYNC IMPORT'}</span>
            <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
          </div>
          <h3 class="rpg-heading" style="font-size:21px;">${zh ? '預覽同步碼內容' : 'Preview Sync Payload'}</h3>
          <div class="stat-2x2">
            <div class="card" style="padding:10px;"><div class="eyebrow">${zh ? '玩家' : 'PLAYER'}</div><div style="font-weight:800;margin-top:4px;">${escapeHtml(pName)}</div></div>
            <div class="card" style="padding:10px;"><div class="eyebrow eyebrow-brand">LEVEL / XP</div><div style="font-weight:800;margin-top:4px;">LV.${lvInfo.level} · ${Number(parsed.totalXp) || 0} XP</div></div>
            <div class="card" style="padding:10px;"><div class="eyebrow">${zh ? '任務數' : 'QUESTS'}</div><div style="font-weight:800;margin-top:4px;">${qCount}</div></div>
            <div class="card" style="padding:10px;"><div class="eyebrow">${zh ? '日記數' : 'JOURNAL'}</div><div style="font-weight:800;margin-top:4px;">${jCount}</div></div>
          </div>
          <div class="ai-status-box warn">${zh ? '確認後會覆蓋本機現有進度（本機 Gemini API Key 會保留，且同步碼唔包含相片）。' : 'Confirming overwrites local progress (local Gemini API key stays untouched; photos are excluded).'}</div>
          <div class="row-between">
            <button type="button" class="btn flex-1" data-action="close-modal">${t('cancel')}</button>
            <button type="button" class="cta-primary flex-1" style="min-height:46px;" data-action="confirm-import-sync">${zh ? '確認匯入並覆蓋' : 'Confirm Import'}</button>
          </div>
        `);
      }).catch(() => {
        showToast(isZh() ? '同步碼無效或已損毀（需以 LRS2- / LRS1- 開頭）' : 'Invalid or corrupted sync code (must start with LRS2- / LRS1-)');
      });
      return;
    }

    if (form.id === 'gemini-key-form') {
      const fd = new FormData(form);
      const val = String(fd.get('apiKey') || '').trim();
      setGeminiApiKey(val);
      render();
      showToast(val
        ? (isZh() ? 'Gemini API Key 已儲存（只留本機）' : 'Gemini API Key saved locally')
        : (isZh() ? '已清空 Gemini API Key' : 'Gemini API Key cleared'));
      return;
    }

    if (form.id === 'calorie-manual-form') {
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const kcal = Number(fd.get('kcal')) || 0;
      if (!name || kcal <= 0) return;
      state.tools.calorieEntries.unshift({
        id: uid('cal'),
        date: todayStr(),
        name,
        kcal,
        p: Number(fd.get('p')) || 0,
        c: Number(fd.get('c')) || 0,
        f: Number(fd.get('f')) || 0,
        photoDataUrl: ui.caloriePhotoPreview || '',
        source: (ui.calorieDraft && ui.calorieDraft.source) || 'manual'
      });
      ui.caloriePhotoPreview = '';
      ui.calorieDraft = { name: '', kcal: '', p: '15', c: '30', f: '10', source: 'manual' };
      ui.calorieAiStatus = '';
      ui.calorieAiError = false;
      saveState();
      render();
      showToast(isZh() ? `已紀錄 ${name} (${kcal} kcal)` : `Logged ${name} (${kcal} kcal)`);
      return;
    }

    if (form.id === 'book-note-form') {
      const bid = form.dataset.bookId;
      const fd = new FormData(form);
      state.tools.bookNotes[bid] = String(fd.get('note') || '');
      saveState();
      showToast(isZh() ? '讀書筆記已儲存' : 'Book note saved');
      return;
    }

    if (form.id === 'add-book-form') {
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      const theme = String(fd.get('theme') || '').trim() || 'Note';
      const summary = String(fd.get('summary') || '').trim();
      const action = String(fd.get('action') || '').trim();
      if (!title || !summary) return;
      const nb = {
        id: uid('bk'),
        titleZh: title,
        titleEn: title,
        themeZh: theme,
        themeEn: theme,
        summaryZh: summary,
        summaryEn: summary,
        actionZh: action || title,
        actionEn: action || title
      };
      state.tools.customBooks.push(nb);
      ui.selectedBookId = nb.id;
      saveState();
      closeModal();
      render();
      return;
    }

    if (form.id === 'journal-form') {
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim();
      const mood = String(fd.get('mood') || 'steady');
      const text = String(fd.get('text') || '').trim();
      if (!title || !text) return;

      if (ui.editingJournalId) {
        const entry = state.journal.find((j) => j.id === ui.editingJournalId);
        if (entry) {
          entry.title = title;
          entry.mood = mood;
          entry.text = text;
          if (ui.journalPhotoPreview) entry.photoDataUrl = ui.journalPhotoPreview;
        }
        ui.editingJournalId = null;
        ui.journalPhotoPreview = '';
        saveState();
        render();
        showToast(isZh() ? '日記已更新' : 'Journal updated');
        return;
      }

      const today = todayStr();
      state.journal.push({
        id: uid('jr'),
        date: today,
        title,
        mood,
        text,
        photoDataUrl: ui.journalPhotoPreview || '',
        createdAt: Date.now()
      });
      ui.journalPhotoPreview = '';

      // Automatically complete today's journal quest if present and not yet done
      const jrQuest = state.quests.find((q) => q.tag === 'journal' || q.id === 'q_journal');
      const log = getDayLog(today);
      if (jrQuest && !log.completedIds.includes(jrQuest.id)) {
        saveState();
        toggleQuestComplete(today, jrQuest.id);
        return;
      }

      grantXp(25, 'confidence', 18);
      saveState();
      render();
      showToast(isZh() ? '日記已發佈！+25 XP' : 'Journal published! +25 XP');
      return;
    }

    if (form.id === 'settings-profile-form') {
      const fd = new FormData(form);
      state.profile.name = String(fd.get('name') || '').trim() || 'Challenger';
      state.profile.classId = String(fd.get('classId') || 'strategist');
      state.tools.calorieTarget = clamp(Number(fd.get('calorieTarget')) || 2100, 1000, 5000);
      state.profile.healthBaseline.steps = Number(fd.get('steps')) || 5500;
      state.profile.healthBaseline.sleepHours = Number(fd.get('sleepHours')) || 7;
      state.profile.healthBaseline.source = 'manual';
      state.profile.healthBaseline.dataDateRange = '';
      saveState();
      render();
      showToast(isZh() ? '設定已儲存' : 'Settings saved');
    }
  }

  function setupDelegatedEvents() {
    const firstUnlock = () => { unlockAudioContext(); };
    document.addEventListener('pointerdown', firstUnlock, { passive: true });
    document.addEventListener('keydown', firstUnlock, { passive: true });

    document.addEventListener('click', (e) => {
      unlockAudioContext();
      if (e.target.matches('.modal-backdrop')) {
        closeModal();
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (btn) handleActionClick(btn);
    });

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.tagName === 'FORM') {
        e.preventDefault();
        handleFormSubmit(e.target);
      }
    });

    document.addEventListener('input', (e) => {
      const tEl = e.target;
      if (tEl.dataset.obField && ui.onboardDraft) {
        ui.onboardDraft[tEl.dataset.obField] = tEl.value;
      } else if (tEl.dataset.obRange && ui.onboardDraft) {
        ui.onboardDraft.answers[tEl.dataset.obRange] = Number(tEl.value);
        const suffix = tEl.dataset.obRange === 'sleepHours' || tEl.dataset.obRange === 'screenHours' ? 'h'
          : (tEl.dataset.obRange === 'exercisePerWeek' ? 'x' : (tEl.dataset.obRange === 'readingMinutes' ? 'm' : ''));
        const valEl = document.querySelector(`[data-ob-val="${tEl.dataset.obRange}"]`)
          || (tEl.previousElementSibling && tEl.previousElementSibling.querySelector('strong'));
        if (valEl) valEl.textContent = `${tEl.value}${suffix}`;
      } else if (tEl.id === 'ci-energy') {
        const ciEl = document.querySelector('[data-ci-energy]');
        if (ciEl) ciEl.textContent = tEl.value;
      } else if (tEl.dataset.uiInput) {
        ui[tEl.dataset.uiInput] = tEl.value;
        if (tEl.dataset.uiInput === 'workoutSearch' || tEl.dataset.uiInput === 'foodSearch' || tEl.dataset.uiInput === 'journalSearch') {
          const pos = tEl.selectionStart;
          const id = tEl.id;
          render();
          const el2 = document.getElementById(id);
          if (el2) {
            el2.focus();
            if (typeof pos === 'number') el2.setSelectionRange(pos, pos);
          }
        }
      } else if (tEl.dataset.calDraft) {
        if (!ui.calorieDraft) ui.calorieDraft = { name: '', kcal: '', p: '15', c: '30', f: '10', source: 'manual' };
        ui.calorieDraft[tEl.dataset.calDraft] = tEl.value;
      } else if (tEl.dataset.lockPledge !== undefined) {
        timers.focusLock.pledge = tEl.value;
      } else if (tEl.dataset.wkInput) {
        const ex = timers.workout.exercises[Number(tEl.dataset.eidx)];
        const s = ex && ex.sets[Number(tEl.dataset.sidx)];
        if (s) s[tEl.dataset.wkInput] = Number(tEl.value) || 0;
      } else if (tEl.id === 'friend-code-in') {
        ui.friendCodeInput = tEl.value;
      } else if (tEl.id === 'sync-code-in') {
        ui.syncCodeInput = tEl.value;
      }
    });

    document.addEventListener('change', (e) => {
      const tEl = e.target;
      if (tEl.dataset.obAns && ui.onboardDraft) {
        ui.onboardDraft.answers[tEl.dataset.obAns] = tEl.value;
      } else if (tEl.dataset.counterEx !== undefined) {
        timers.counter.exerciseId = tEl.value;
      } else if (tEl.dataset.settingTime !== undefined) {
        state.settings.reminderTime = tEl.value || '21:00';
        saveState();
      } else if (tEl.dataset.photoTarget && tEl.files && tEl.files[0]) {
        const target = tEl.dataset.photoTarget;
        compressImageFile(tEl.files[0]).then((dataUrl) => {
          if (target === 'calorie') {
            ui.caloriePhotoPreview = dataUrl;
            ui.calorieAiStatus = '';
            ui.calorieAiError = false;
            render();
            analyzeMealPhotoWithGemini(dataUrl);
          } else {
            ui.journalPhotoPreview = dataUrl;
            render();
            showToast(isZh() ? '相片已壓縮並載入' : 'Photo compressed & ready');
          }
        }).catch(() => {
          showToast(isZh() ? '相片處理失敗或檔案過大' : 'Photo could not be processed');
        });
      } else if (tEl.dataset.importHealth !== undefined && tEl.files && tEl.files[0]) {
        parseAppleHealthXmlFile(tEl.files[0]);
      } else if (tEl.dataset.importJson !== undefined && tEl.files && tEl.files[0]) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            if (!parsed || typeof parsed !== 'object' || !('totalXp' in parsed)) throw new Error('Invalid');
            state = deepMerge(createEmptyState(), parsed);
            if (state.onboarded && parsed.paywallUnlocked === undefined) {
              state.paywallUnlocked = true;
            }
            saveState();
            ui.tab = 'home';
            ui.subView = 'main';
            render();
            showToast(isZh() ? '備份已成功匯入！' : 'Backup imported!');
          } catch (err) {
            showToast(isZh() ? 'JSON 備份格式無效' : 'Invalid JSON backup file');
          }
        };
        reader.readAsText(tEl.files[0]);
      }
    });
  }

  /* =========================================================================
   * 12. BOOTSTRAP & SERVICE WORKER REGISTRATION
   * ========================================================================= */
  function registerServiceWorker() {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* ignore registration error */ });
    }
  }

  function applyScreenDeepLink() {
    try {
      if (!state.onboarded || !state.paywallUnlocked) return;
      const raw = new URLSearchParams(window.location.search).get('screen');
      if (!raw) return;
      const s = raw.trim().toLowerCase();
      if (s === 'home') {
        ui.tab = 'home'; ui.subView = 'main';
      } else if (s === 'rating') {
        ui.tab = 'rating'; ui.subView = 'main';
      } else if (s === 'insight' || s === 'character' || s === 'achievements') {
        ui.tab = 'rating'; ui.subView = s;
      } else if (s === 'journal') {
        ui.tab = 'journal'; ui.subView = 'main';
      } else if (s === 'workout') {
        ui.tab = 'workout'; ui.subView = 'templates';
      } else if (s === 'season') {
        ui.tab = 'season'; ui.subView = 'main';
      } else if (s === 'profile') {
        ui.tab = 'season'; ui.subView = 'profile';
      } else if (s === 'tools') {
        ui.tab = 'tools'; ui.subView = 'main';
      } else if (['calories', 'pomodoro', 'books', 'meditation', 'focuslock', 'counter', 'cards', 'settings'].includes(s)) {
        ui.tab = 'tools'; ui.subView = s;
      } else if (s === 'paywall') {
        ui.showPaywall = true;
      }
    } catch (e) { /* ignore malformed URL params */ }
  }

  function init() {
    state = loadState();
    evaluateHardModeMissedDays();
    applyScreenDeepLink();
    setupDelegatedEvents();
    ensureTicker();
    render();
    updateAppBadge();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (timers.focusLock.active) {
        if (document.hidden || document.visibilityState === 'hidden') {
          timers.focusLock.leaveCount += 1;
          timers.focusLock.leaveEvents.push(new Date().toTimeString().slice(0, 8));
          timers.focusLock.warnBanner = true;
          updateLiveText('lock-leaves', String(timers.focusLock.leaveCount));
        } else {
          syncWakeLock();
          render();
        }
        return;
      }
      if (!document.hidden) {
        updateAppBadge();
        syncWakeLock();
      }
    });
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
