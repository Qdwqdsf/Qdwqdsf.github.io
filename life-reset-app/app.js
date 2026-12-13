/* Life Reset — 66 Day Habit Static PWA
 * Pure ES6+ dependency-free app. Storage key: lifeResetV1.
 */
(function () {
  'use strict';

  /* =========================================================================
   * 1. CONSTANTS & I18N
   * ========================================================================= */
  const STORAGE_KEY = 'lifeResetV1';
  const PROGRAM_DAYS = 66;
  const NORMAL_SKIP_PENALTY = 15;
  const HARD_SKIP_PENALTY = 30;
  const PERFECT_DAY_BONUS = 50;
  const MAX_PHOTO_CHARS = 220000;

  const STAT_KEYS = ['wisdom', 'confidence', 'strength', 'discipline', 'focus'];
  const STAT_META = {
    wisdom: { en: 'Wisdom', zh: '智慧 Wisdom', color: '#60a5fa', short: 'WIS' },
    confidence: { en: 'Confidence', zh: '自信 Confidence', color: '#f472b6', short: 'CON' },
    strength: { en: 'Strength', zh: '力量 Strength', color: '#fb7185', short: 'STR' },
    discipline: { en: 'Discipline', zh: '自律 Discipline', color: '#ff7a1a', short: 'DIS' },
    focus: { en: 'Focus', zh: '專注 Focus', color: '#a78bfa', short: 'FOC' }
  };

  const I18N = {
    'zh-Hant': {
      appName: 'Life Reset',
      tagline: '66日人生重塑 RPG',
      navHome: '任務',
      navRating: '評級',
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
      navHome: 'Quests',
      navRating: 'Rating',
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
          lifestyle: 'student'
        },
        healthBaseline: {
          steps: 5500,
          sleepHours: 7,
          workoutsPerWeek: 2
        }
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
        counterLogs: [] // { id, date, exercise, reps }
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
        lastReminderSentDate: null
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
    tab: 'home', // home | rating | workout | season | tools
    subView: 'main', // rating: insight|character; workout: templates|exercises|builder|history; tools: hub|calories|pomodoro|books|meditation|focuslock|counter|journal|cards|settings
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
    exportedInviteCode: ''
  };

  const timers = {
    pomodoro: { running: false, mode: 'work', workMin: 25, breakMin: 5, remainingSec: 1500 },
    meditation: { running: false, patternId: 'box', durationMin: 3, remainingSec: 180, voice: false, phaseIdx: 0, phaseSecLeft: 4 },
    focusLock: { active: false, pledge: '', durationMin: 15, remainingSec: 900, exitConfirm: false },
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

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      return deepMerge(createEmptyState(), parsed);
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
      openLevelUpModal(newLv, perfectTriggered);
    } else if (perfectTriggered) {
      openPerfectDayModal();
    } else {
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
    const ans = draft.answers;
    const cls = CLASSES.find((c) => c.id === draft.classId) || CLASSES[0];
    const base = {
      wisdom: clamp(22 + Math.round(ans.readingMinutes * 0.45) + cls.bonus.wisdom, 18, 55),
      confidence: clamp(20 + ans.confidenceLevel * 4 + cls.bonus.confidence, 18, 55),
      strength: clamp(20 + ans.exercisePerWeek * 4 + cls.bonus.strength, 18, 55),
      discipline: clamp(18 + ans.disciplineLevel * 4 + (ans.sleepHours >= 7 ? 5 : 0) - Math.max(0, ans.screenHours - 4) * 2 + cls.bonus.discipline, 16, 55),
      focus: clamp(18 + ans.focusLevel * 4 - Math.max(0, ans.screenHours - 3) * 2 + cls.bonus.focus, 16, 55)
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

    // Build tailored quest list (always includes morning + journal + workout/focus/reading/detox based on goals & intensity)
    const count = draft.intensity === 'steady' ? 4 : (draft.intensity === 'balanced' ? 5 : 6);
    const orderedIds = ['q_morning', 'q_journal'];
    if (draft.goals.includes('fitness') || ans.exercisePerWeek < 3) orderedIds.push('q_workout');
    if (draft.goals.includes('focus') || ans.screenHours >= 4) orderedIds.push('q_focus');
    if (draft.goals.includes('reading') || ans.readingMinutes < 15) orderedIds.push('q_reading');
    if (draft.goals.includes('discipline') || ans.screenHours >= 4) orderedIds.push('q_detox');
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
    state.profile = {
      name: (d.name || '').trim() || 'Challenger',
      classId: d.classId,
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
    s.profile = {
      name: 'Leung',
      classId: 'monk',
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
      timers.focusLock.remainingSec -= 1;
      if (timers.focusLock.remainingSec <= 0) {
        timers.focusLock.active = false;
        timers.focusLock.exitConfirm = false;
        state.tools.focusSessions += 1;
        grantXp(40, 'discipline', 26);
        saveState();
        showToast(isZh() ? '專注鎖定成功達標！+40 XP' : 'Focus Lock cleared! +40 XP');
        render();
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

  function openPerfectDayModal() {
    openModal(`
      <div class="row-between">
        <span class="badge-pill badge-accent">PERFECT DAY</span>
        <button class="icon-btn" data-action="close-modal" aria-label="${t('close')}">✕</button>
      </div>
      <h2 class="rpg-heading" style="color:var(--accent-2);">${t('perfectDayTitle')}</h2>
      <p class="sub-text">${t('perfectDayDesc')}</p>
      <div class="card card-hero" style="text-align:center;">
        <div style="font-size:32px;font-weight:900;">+${PERFECT_DAY_BONUS} XP</div>
        <div class="muted-text">${t('streakDays', getStreak())}</div>
      </div>
      <button class="btn btn-primary btn-block" data-action="close-modal">${isZh() ? '繼續破曉之路' : 'Keep Pushing'}</button>
    `);
  }

  function openLevelUpModal(newLevel, alsoPerfect) {
    openModal(`
      <div class="row-between">
        <span class="badge-pill badge-accent">LEVEL UP</span>
        <button class="icon-btn" data-action="close-modal" aria-label="${t('close')}">✕</button>
      </div>
      <h2 class="rpg-heading" style="color:var(--accent-2);">${t('levelUpTitle')}</h2>
      <div class="card card-hero" style="text-align:center;">
        <div style="font-size:44px;font-weight:900;">Lv.${newLevel}</div>
        <div class="sub-text">${isZh() ? '你嘅自律同行動力正式升級！' : 'Your consistency just unlocked a new tier.'}</div>
        ${alsoPerfect ? `<div class="badge-pill badge-success" style="margin-top:8px;">+ PERFECT DAY +${PERFECT_DAY_BONUS} XP</div>` : ''}
      </div>
      <button class="btn btn-primary btn-block" data-action="close-modal">${isZh() ? '收下力量' : 'Claim Power'}</button>
    `);
  }

  function openQuestEditorModal(questId = null) {
    if (state.settings.hardMode) {
      showToast(isZh() ? '硬核模式已鎖定任務修改！' : 'Quest editing is locked in Hard Mode.');
      return;
    }
    const existing = questId ? state.quests.find((q) => q.id === questId) : null;
    ui.editingQuestId = questId;
    const titleVal = existing ? (isZh() ? existing.titleZh : existing.titleEn) : '';
    const statVal = existing ? existing.stat : 'discipline';
    const xpVal = existing ? existing.xp : 30;

    openModal(`
      <div class="row-between">
        <h3 class="section-title">${existing ? (isZh() ? '編輯任務' : 'Edit Quest') : t('addQuest')}</h3>
        <button class="icon-btn" data-action="close-modal" aria-label="${t('close')}">✕</button>
      </div>
      <form id="quest-editor-form" class="card-stack">
        <div class="field">
          <label class="field-label" for="qe-title">${isZh() ? '任務名稱' : 'Quest Title'}</label>
          <input id="qe-title" class="input" name="title" value="${escapeHtml(titleVal)}" required maxlength="60">
        </div>
        <div class="field">
          <label class="field-label" for="qe-stat">${isZh() ? '對應屬性 Stat' : 'Mapped Stat'}</label>
          <select id="qe-stat" class="select" name="stat">
            ${STAT_KEYS.map((k) => `<option value="${k}" ${k === statVal ? 'selected' : ''}>${STAT_META[k].zh}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="qe-xp">XP (15 - 60)</label>
          <input id="qe-xp" class="input" type="number" name="xp" min="15" max="60" value="${xpVal}" required>
        </div>
        <div class="row-between">
          <button type="button" class="btn flex-1" data-action="close-modal">${t('cancel')}</button>
          <button type="submit" class="btn btn-primary flex-1">${t('save')}</button>
        </div>
      </form>
    `);
  }

  /* =========================================================================
   * 9. SVG VISUAL COMPONENTS
   * ========================================================================= */
  function renderNavIcon(name) {
    const icons = {
      home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
      rating: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      workout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5h11v11h-11z" opacity="0"/><path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/></svg>',
      season: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
      tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>'
    };
    return icons[name] || '';
  }

  function renderClassAvatarSvg(classId) {
    const symbols = {
      strategist: '<circle cx="48" cy="48" r="24" stroke="#ff7a1a" stroke-width="3" fill="none"/><path d="M48 18v60M18 48h60" stroke="#60a5fa" stroke-width="2.5"/><circle cx="48" cy="48" r="8" fill="#ffffff"/>',
      vanguard: '<polygon points="48,14 78,68 18,68" stroke="#ff7a1a" stroke-width="3" fill="rgba(255,122,26,0.18)"/><path d="M48 28v28M36 46h24" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>',
      monk: '<circle cx="48" cy="48" r="26" stroke="#ffffff" stroke-width="3" fill="none"/><circle cx="48" cy="48" r="14" stroke="#ff7a1a" stroke-width="3" fill="rgba(255,122,26,0.2)"/><circle cx="48" cy="48" r="4" fill="#ffffff"/>',
      creator: '<rect x="24" y="24" width="48" height="48" rx="12" transform="rotate(45 48 48)" stroke="#f472b6" stroke-width="3" fill="rgba(244,114,182,0.14)"/><circle cx="48" cy="48" r="10" fill="#ff7a1a"/>',
      scholar: '<path d="M22 28h24v40H22zM50 28h24v40H50z" stroke="#60a5fa" stroke-width="2.5" fill="rgba(96,165,250,0.12)"/><circle cx="48" cy="22" r="6" fill="#ff7a1a"/>'
    };
    return `<svg viewBox="0 0 96 96" width="72" height="72" aria-hidden="true"><rect x="4" y="4" width="88" height="88" rx="22" fill="#111116" stroke="rgba(255,255,255,0.14)" stroke-width="2"/>${symbols[classId] || symbols.strategist}</svg>`;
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
      <svg viewBox="0 0 270 250" width="270" height="250" role="img" aria-label="Stat projection radar chart">
        ${rings}${axes}
        <polygon points="${polyPoints(day66)}" fill="rgba(96,165,250,0.10)" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3"/>
        <polygon points="${polyPoints(day1)}" fill="rgba(255,255,255,0.06)" stroke="#8a8a9a" stroke-width="1.5"/>
        <polygon points="${polyPoints(current)}" fill="rgba(255,122,26,0.28)" stroke="#ff7a1a" stroke-width="2.5"/>
        ${labels}
      </svg>
    `;
  }

  function renderDailyXpBarChart(daysCount = 7) {
    const today = todayStr();
    const bars = [];
    let maxVal = 60;
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const val = Math.max(0, (state.dayLogs[d] && state.dayLogs[d].xpNet) || 0);
      if (val > maxVal) maxVal = val;
      bars.push({ date: d, label: d.slice(8), val });
    }

    const w = 320;
    const h = 110;
    const colW = w / bars.length;
    const rects = bars.map((b, i) => {
      const barH = Math.max(4, Math.round((b.val / maxVal) * 72));
      const x = (i * colW + colW * 0.22).toFixed(1);
      const bw = (colW * 0.56).toFixed(1);
      const y = 84 - barH;
      const fill = b.date === today ? '#ff7a1a' : (b.val > 0 ? '#ff9447' : 'rgba(255,255,255,0.12)');
      return `
        <rect x="${x}" y="${y}" width="${bw}" height="${barH}" rx="4" fill="${fill}"/>
        <text x="${(i * colW + colW / 2).toFixed(1)}" y="102" text-anchor="middle" fill="#8a8a9a" font-size="10" font-weight="700">${b.label}</text>
      `;
    }).join('');

    return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Daily XP Chart">${rects}</svg>`;
  }

  /* =========================================================================
   * 10. SCREEN RENDERERS
   * ========================================================================= */
  function renderTopBar() {
    const dayNum = getProgramDay();
    return `
      <header class="top-bar">
        <div class="top-brand">
          <img class="brand-mark" src="./icons/icon.svg" alt="Life Reset logo">
          <div class="brand-titles">
            <div class="brand-title">Life Reset</div>
            <div class="brand-sub">${t('dayLabel', dayNum)}${state.settings.hardMode ? ' · HARD' : ''}</div>
          </div>
        </div>
        <div class="top-actions">
          <button class="icon-btn" data-action="toggle-lang" aria-label="Toggle language">
            ${state.settings.lang === 'zh-Hant' ? '中/EN' : 'EN/中'}
          </button>
          <button class="icon-btn" data-action="open-settings" aria-label="${t('settings')}">⚙</button>
        </div>
      </header>
    `;
  }

  function renderBottomNav() {
    const items = [
      { id: 'home', label: t('navHome'), icon: 'home' },
      { id: 'rating', label: t('navRating'), icon: 'rating' },
      { id: 'workout', label: t('navWorkout'), icon: 'workout' },
      { id: 'season', label: t('navSeason'), icon: 'season' },
      { id: 'tools', label: t('navTools'), icon: 'tools' }
    ];
    return `
      <nav class="bottom-nav" aria-label="Primary navigation">
        ${items.map((it) => `
          <button class="nav-item ${ui.tab === it.id ? 'active' : ''}" data-action="switch-tab" data-tab="${it.id}">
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
          disciplineLevel: 3
        }
      };
    }
    const d = ui.onboardDraft;
    const step = ui.onboardStep;
    const zh = isZh();

    const dots = Array.from({ length: 6 }, (_, i) => `<div class="onboard-dot ${i <= step ? 'active' : ''}"></div>`).join('');

    let body = '';
    if (step === 0) {
      body = `
        <div class="card card-hero" style="text-align:center;padding:24px 16px;">
          <img src="./icons/icon.svg" alt="Life Reset" style="width:84px;height:84px;margin:0 auto 14px;border-radius:20px;">
          <h1 class="rpg-heading">${zh ? '歡迎來到 Life Reset' : 'Welcome to Life Reset'}</h1>
          <p class="sub-text" style="margin-top:8px;">${zh ? '用 66 日建立真正持久嘅習慣系統。把現實行動轉化為 XP、屬性、等級同 Boss 試煉。' : 'Rebuild your habits in 66 days. Turn daily discipline into XP, stats, levels, and boss trials.'}</p>
          <div class="chip-row" style="justify-content:center;margin-top:12px;">
            <span class="badge-pill badge-accent">100% Offline</span>
            <span class="badge-pill">66 Days</span>
            <span class="badge-pill">5 RPG Stats</span>
          </div>
        </div>
        <div class="card card-stack">
          <div class="row-between">
            <span class="field-label">${zh ? '語言 Language' : 'Language'}</span>
            <button class="btn btn-sm" data-action="toggle-lang">${zh ? '切換 English' : '切換繁體中文'}</button>
          </div>
          <p class="muted-text" style="margin:0;">${zh ? '資料全數儲存於你部裝置本地瀏覽器（localStorage），毋須登入或付費。' : 'All progress stays locally on your device. Everything unlocked, zero paywalls.'}</p>
        </div>
      `;
    } else if (step === 1) {
      body = `
        <h2 class="rpg-heading">${zh ? '建立你嘅角色' : 'Create Your Hero'}</h2>
        <div class="field">
          <label class="field-label" for="ob-name">${zh ? '稱呼 / 玩家名稱' : 'Player Name'}</label>
          <input id="ob-name" class="input" data-ob-field="name" value="${escapeHtml(d.name)}" maxlength="24">
          <span class="muted-text">${zh ? '例如：Leung、Alex（留空會用 Challenger）' : 'Leave blank to use Challenger'}</span>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '選擇職業 Class' : 'Choose Class'}</span>
          <div class="choice-grid">
            ${CLASSES.map((c) => `
              <button type="button" class="choice-card ${d.classId === c.id ? 'selected' : ''}" data-action="ob-class" data-id="${c.id}">
                <div>
                  <div style="font-weight:800;">${zh ? c.nameZh : c.nameEn}</div>
                  <div class="muted-text">${zh ? c.descZh : c.descEn}</div>
                </div>
                <span>${d.classId === c.id ? '✓' : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (step === 2) {
      body = `
        <h2 class="rpg-heading">${zh ? '66 日核心目標' : '66-Day Focus Goals'}</h2>
        <p class="sub-text">${zh ? '選擇 1 至 3 個你最想突破嘅方向（會影響專屬任務同 Day 66 預測）：' : 'Pick 1–3 priorities (shapes your generated quests & projection):'}</p>
        <div class="choice-grid">
          ${ONBOARDING_GOALS.map((g) => {
            const sel = d.goals.includes(g.id);
            return `
              <button type="button" class="choice-card ${sel ? 'selected' : ''}" data-action="ob-goal" data-id="${g.id}">
                <div>
                  <div style="font-weight:800;">${zh ? g.zh : g.en}</div>
                  <div class="muted-text" style="color:${STAT_META[g.stat].color};">${STAT_META[g.stat].en}</div>
                </div>
                <span>${sel ? '✓' : '+'}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else if (step === 3) {
      const a = d.answers;
      body = `
        <h2 class="rpg-heading">${zh ? '現況評估' : 'Current Lifestyle'}</h2>
        <div class="card card-stack">
          <div class="field">
            <label class="field-label" for="ob-life">${zh ? '目前身份 / 作息節奏' : 'Daily Role'}</label>
            <select id="ob-life" class="select" data-ob-ans="lifestyle">
              <option value="student" ${a.lifestyle === 'student' ? 'selected' : ''}>${zh ? '學生 Student' : 'Student'}</option>
              <option value="worker" ${a.lifestyle === 'worker' ? 'selected' : ''}>${zh ? '上班族 Working Pro' : 'Working Professional'}</option>
              <option value="creator" ${a.lifestyle === 'creator' ? 'selected' : ''}>${zh ? '自由工作者 / 創作者' : 'Creator / Freelancer'}</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="ob-sleep">${zh ? '平均睡眠時數：' : 'Avg Sleep: '}<strong id="lbl-sleep">${a.sleepHours}h</strong></label>
            <input id="ob-sleep" class="range-input" type="range" min="4" max="10" step="0.5" value="${a.sleepHours}" data-ob-range="sleepHours">
          </div>
          <div class="field">
            <label class="field-label" for="ob-screen">${zh ? '每日娛樂螢幕時間：' : 'Daily Screen Time: '}<strong id="lbl-screen">${a.screenHours}h</strong></label>
            <input id="ob-screen" class="range-input" type="range" min="1" max="10" step="1" value="${a.screenHours}" data-ob-range="screenHours">
          </div>
          <div class="field">
            <label class="field-label" for="ob-ex">${zh ? '每週運動次數：' : 'Workouts / week: '}<strong id="lbl-ex">${a.exercisePerWeek}x</strong></label>
            <input id="ob-ex" class="range-input" type="range" min="0" max="7" step="1" value="${a.exercisePerWeek}" data-ob-range="exercisePerWeek">
          </div>
          <div class="field">
            <label class="field-label" for="ob-read">${zh ? '每日閱讀時間（分鐘）：' : 'Daily Reading (min): '}<strong id="lbl-read">${a.readingMinutes}m</strong></label>
            <input id="ob-read" class="range-input" type="range" min="0" max="60" step="5" value="${a.readingMinutes}" data-ob-range="readingMinutes">
          </div>
        </div>
      `;
    } else if (step === 4) {
      const a = d.answers;
      body = `
        <h2 class="rpg-heading">${zh ? '自評與計劃強度' : 'Self-Rating & Rules'}</h2>
        <div class="card card-stack">
          <div class="field">
            <label class="field-label" for="ob-foc">${zh ? '專注力 Focus (1-5)：' : 'Focus (1-5): '}<strong>${a.focusLevel}</strong></label>
            <input id="ob-foc" class="range-input" type="range" min="1" max="5" value="${a.focusLevel}" data-ob-range="focusLevel">
          </div>
          <div class="field">
            <label class="field-label" for="ob-con">${zh ? '自信心 Confidence (1-5)：' : 'Confidence (1-5): '}<strong>${a.confidenceLevel}</strong></label>
            <input id="ob-con" class="range-input" type="range" min="1" max="5" value="${a.confidenceLevel}" data-ob-range="confidenceLevel">
          </div>
          <div class="field">
            <label class="field-label" for="ob-dis">${zh ? '自律度 Discipline (1-5)：' : 'Discipline (1-5): '}<strong>${a.disciplineLevel}</strong></label>
            <input id="ob-dis" class="range-input" type="range" min="1" max="5" value="${a.disciplineLevel}" data-ob-range="disciplineLevel">
          </div>
          <div class="row-between">
            <div class="field flex-1">
              <label class="field-label" for="ob-wake">${zh ? '目標起床時間' : 'Wake Time'}</label>
              <input id="ob-wake" class="input" type="time" value="${d.wakeTime}" data-ob-field="wakeTime">
            </div>
            <div class="field flex-1">
              <label class="field-label" for="ob-steps">${zh ? '健康基線步數' : 'Baseline Steps'}</label>
              <input id="ob-steps" class="input" type="number" min="1000" max="30000" step="500" value="${d.healthSteps}" data-ob-field="healthSteps">
            </div>
          </div>
          <span class="muted-text">${zh ? '註：Web PWA 無法直接讀取 Apple Health，此數值作為手動健康基線。' : 'Note: PWA cannot directly read Apple Health; this sets your manual baseline.'}</span>
          <div class="field">
            <span class="field-label">${zh ? '計劃強度 Intensity' : 'Intensity'}</span>
            <div class="segmented">
              <button type="button" class="seg-btn ${d.intensity === 'steady' ? 'active' : ''}" data-action="ob-intensity" data-val="steady">${zh ? '穩健 (4任務)' : 'Steady (4)'}</button>
              <button type="button" class="seg-btn ${d.intensity === 'balanced' ? 'active' : ''}" data-action="ob-intensity" data-val="balanced">${zh ? '標準 (5任務)' : 'Balanced (5)'}</button>
              <button type="button" class="seg-btn ${d.intensity === 'intense' ? 'active' : ''}" data-action="ob-intensity" data-val="intense">${zh ? '硬派 (6任務)' : 'Intense (6)'}</button>
            </div>
          </div>
          <button type="button" class="choice-card ${d.hardMode ? 'selected' : ''}" data-action="ob-hardmode">
            <div>
              <div style="font-weight:800;">${zh ? '開啟硬核模式 Hard Mode' : 'Enable Hard Mode'}</div>
              <div class="muted-text">${zh ? '鎖定任務修改、跳過扣雙倍 XP、只得 1 日豁免，斷日會重設 DAY 1（保留總 XP）。' : 'Locks quest edits, 1 skip day only, missed day resets Day to 1 (keeps XP).'}</div>
            </div>
            <span>${d.hardMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      `;
    } else {
      const { base, projected, quests } = computeOnboardingAssessment(d);
      body = `
        <h2 class="rpg-heading">${zh ? '你嘅 66 日專屬藍圖' : 'Your 66-Day Blueprint'}</h2>
        <div class="card card-hero">
          <div class="row-between">
            <div>
              <div class="muted-text">${zh ? '預估起點 → Day 66 能力' : 'Day 1 → Day 66 Projection'}</div>
              <div style="font-size:20px;font-weight:900;">${escapeHtml(d.name || 'Challenger')}</div>
            </div>
            ${d.hardMode ? '<span class="badge-pill badge-danger">HARD MODE</span>' : '<span class="badge-pill badge-accent">READY</span>'}
          </div>
          <div class="chart-box">${renderRadarChartSvg(base, base, projected)}</div>
          <div class="chip-row" style="justify-content:center;">
            ${STAT_KEYS.map((k) => `<span class="stat-tag" style="color:${STAT_META[k].color};">${STAT_META[k].en}: ${base[k]} → ${projected[k]}</span>`).join('')}
          </div>
        </div>
        <div class="card card-stack">
          <div class="section-title">${zh ? `每日任務預覽 (${quests.length} 項)` : `Generated Quests (${quests.length})`}</div>
          ${quests.map((q) => `
            <div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--border);">
              <span style="font-weight:700;">${zh ? q.titleZh : q.titleEn}</span>
              <span class="stat-tag" style="color:${STAT_META[q.stat].color};">+${q.xp} XP</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    return `
      <main class="main-content no-nav">
        <div class="row-between">
          <span class="badge-pill badge-accent">LIFE RESET · ${step + 1}/6</span>
          ${step === 0 ? `<button class="btn btn-sm" data-action="seed-demo">${zh ? '示範進度' : 'Demo'}</button>` : ''}
        </div>
        <div class="onboard-progress">${dots}</div>
        ${body}
        <div class="row-between" style="margin-top:auto;padding-top:8px;">
          ${step > 0 ? `<button class="btn flex-1" data-action="ob-prev">${t('back')}</button>` : ''}
          ${step < 5
            ? `<button class="btn btn-primary flex-1" data-action="ob-next">${zh ? '下一步' : 'Next'}</button>`
            : `<button class="btn btn-primary flex-1" data-action="ob-finish">${zh ? '啟動 Day 1/66' : 'Launch Day 1/66'}</button>`}
        </div>
      </main>
    `;
  }

  // ---- Screen 2: Home ----
  function renderHome() {
    const zh = isZh();
    const today = todayStr();
    const sel = state.selectedDate || today;
    const lvInfo = getLevelInfo();
    const streak = getStreak();
    const progDay = getProgramDay(sel);
    const log = getDayLog(sel);
    const isFuture = sel > today;
    const isPast = sel < today;

    // 5-day date strip centered around selectedDate (or ending at today+1)
    const stripDates = [];
    for (let offset = -3; offset <= 1; offset++) {
      stripDates.push(addDays(sel, offset));
    }

    const r = 38;
    const circ = 2 * Math.PI * r;
    const dashOff = circ - (circ * lvInfo.progressPct) / 100;

    const pinned = CARDS.find((c) => c.id === state.cards.pinnedCardId) || CARDS[0];
    const doneCount = log.completedIds.length;
    const totalQuests = state.quests.length;

    return `
      <main class="main-content">
        ${state.hardMode.pendingNotice ? `
          <div class="card" style="border-color:var(--danger);background:var(--danger-dim);">
            <div class="row-between">
              <strong>${state.hardMode.pendingNotice.type === 'reset' ? (zh ? '硬核模式重設通知' : 'Hard Mode Reset Notice') : (zh ? '硬核模式已動用豁免日' : 'Hard Mode Skip Day Used')}</strong>
              <button class="btn btn-sm" data-action="dismiss-hm-notice">${t('close')}</button>
            </div>
            <p class="sub-text" style="margin:6px 0 0;">
              ${state.hardMode.pendingNotice.type === 'reset'
                ? (zh ? '前一日未達至少 2 項完成任務且無豁免日，66 日天數已重設至 DAY 1/66（終身 XP 與歷史紀錄已保留）。' : 'A prior day missed the 2-quest minimum with no skip left. Day counter reset to DAY 1/66 (XP & history preserved).')
                : (zh ? '前一日未達 2 項任務，已自動消耗你唯一 1 次硬核豁免日！' : 'Prior day fell short; your single Hard Mode skip day was consumed.')}
            </p>
          </div>
        ` : ''}

        <!-- Date Strip -->
        <div class="date-strip">
          <button class="icon-btn" data-action="shift-date" data-delta="-1" aria-label="Previous day">◀</button>
          <div class="date-pills">
            ${stripDates.map((dStr) => {
              const dt = parseLocalDate(dStr);
              const wkNames = zh ? ['日', '一', '二', '三', '四', '五', '六'] : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
              const qualified = isQualifyingDay(dStr);
              const future = dStr > today;
              return `
                <button class="date-pill ${dStr === sel ? 'active' : ''} ${future ? 'future' : ''}" data-action="select-date" data-date="${dStr}">
                  <span class="date-pill-day">${wkNames[dt.getDay()]}</span>
                  <span class="date-pill-num">${dt.getDate()}</span>
                  ${qualified ? '<span class="date-dot"></span>' : '<span style="height:5px;"></span>'}
                </button>
              `;
            }).join('')}
          </div>
          <button class="icon-btn" data-action="shift-date" data-delta="1" aria-label="Next day">▶</button>
        </div>

        ${isFuture ? `<div class="badge-pill badge-warn" style="justify-content:center;">${t('futureNotice')}</div>` : ''}
        ${isPast ? `<div class="row-between"><span class="badge-pill badge-accent">${t('backfillNotice')}</span><button class="btn btn-sm" data-action="select-date" data-date="${today}">${zh ? '返今日' : 'Today'}</button></div>` : ''}

        <!-- Hero Level & Streak Card -->
        <section class="card card-hero">
          <div class="hero-grid">
            <div class="xp-ring-wrap">
              <svg class="xp-ring-svg" viewBox="0 0 92 92">
                <circle class="xp-ring-bg" cx="46" cy="46" r="${r}"/>
                <circle class="xp-ring-fg" cx="46" cy="46" r="${r}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}"/>
              </svg>
              <div class="xp-ring-center">
                <div class="xp-ring-label">LEVEL</div>
                <div class="xp-ring-lv">${lvInfo.level}</div>
              </div>
            </div>
            <div class="flex-1 card-stack" style="gap:6px;">
              <div class="row-between">
                <span class="badge-pill badge-accent">${t('dayLabel', progDay)}</span>
                <span class="badge-pill ${streak > 0 ? 'badge-success' : ''}">🔥 ${t('streakDays', streak)}</span>
              </div>
              <div class="row-between">
                <span style="font-weight:800;font-size:15px;">${escapeHtml(state.profile.name)}</span>
                <span class="muted-text">${lvInfo.totalXp} XP</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${lvInfo.progressPct}%"></div></div>
              <div class="row-between muted-text" style="font-size:11px;">
                <span>${lvInfo.intoLevelXp} / ${lvInfo.needForNextXp} XP</span>
                <span>${zh ? `連勝需完成 ≥2 項 (${doneCount}/${totalQuests})` : `Streak ≥2 quests (${doneCount}/${totalQuests})`}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Daily Card Banner -->
        <button class="card row-between" style="text-align:left;cursor:pointer;width:100%;" data-action="open-tool" data-tool="cards">
          <div class="flex-1">
            <div class="badge-pill" style="margin-bottom:4px;color:${STAT_META[pinned.stat].color};">${STAT_META[pinned.stat].en} · ${zh ? '今日激勵卡' : 'Daily Card'}</div>
            <div style="font-weight:800;">${zh ? pinned.titleZh : pinned.titleEn}</div>
            <div class="muted-text" style="margin-top:2px;">${zh ? pinned.quoteZh : pinned.quoteEn}</div>
          </div>
          <span class="muted-text">›</span>
        </button>

        <!-- Quick Shortcuts -->
        <div class="shortcut-grid">
          <button class="shortcut-btn" data-action="open-tool" data-tool="journal">
            <span>📓</span><span>${t('journalTitle')}</span>
          </button>
          <button class="shortcut-btn" data-action="open-tool" data-tool="cards">
            <span>🃏</span><span>${t('cardsTitle')} (${state.cards.collectedIds.length}/${CARDS.length})</span>
          </button>
          <button class="shortcut-btn" data-action="open-character">
            <span>⚔️</span><span>${t('characterTitle')}</span>
          </button>
        </div>

        <!-- Daily Quests -->
        <div class="section-header">
          <h2 class="section-title">${t('todayQuests')} (${doneCount}/${totalQuests})</h2>
          ${state.settings.hardMode
            ? `<span class="badge-pill badge-danger">🔒 HARD</span>`
            : `<button class="btn btn-sm btn-primary" data-action="open-add-quest">+ ${t('addQuest')}</button>`}
        </div>

        <div class="card-stack">
          ${state.quests.map((q) => {
            const done = log.completedIds.includes(q.id);
            const skipped = log.skippedIds.includes(q.id);
            return `
              <div class="quest-card ${done ? 'done' : ''} ${skipped ? 'skipped' : ''}">
                <button class="quest-check" data-action="toggle-quest" data-id="${q.id}" ${isFuture ? 'disabled' : ''} aria-label="${done ? t('undo') : t('complete')} ${escapeHtml(zh ? q.titleZh : q.titleEn)}">
                  ${done ? '✓' : ''}
                </button>
                <div class="quest-body">
                  <div class="quest-title">${escapeHtml(zh ? q.titleZh : q.titleEn)}</div>
                  <div class="quest-meta">
                    <span class="stat-tag" style="color:${STAT_META[q.stat].color};">${STAT_META[q.stat].en}</span>
                    <span>+${q.xp} XP</span>
                    ${skipped ? `<span class="badge-pill badge-warn">${zh ? '已跳過' : 'Skipped'}</span>` : ''}
                  </div>
                </div>
                <div class="quest-actions">
                  ${!done && !skipped && !isFuture ? `<button class="icon-btn" data-action="skip-quest" data-id="${q.id}" aria-label="${t('skip')}" title="${t('skip')}">⏭</button>` : ''}
                  ${!state.settings.hardMode ? `
                    <button class="icon-btn" data-action="edit-quest" data-id="${q.id}" aria-label="${t('edit')}">✎</button>
                    <button class="icon-btn" data-action="delete-quest" data-id="${q.id}" aria-label="${t('delete')}">🗑</button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </main>
    `;
  }

  // ---- Screen 3 & 4: Rating/Insight & Character ----
  function renderRatingTab() {
    const zh = isZh();
    const isChar = ui.subView === 'character';
    return `
      <main class="main-content">
        <div class="segmented">
          <button class="seg-btn ${!isChar ? 'active' : ''}" data-action="set-subview" data-sub="main">${t('ratingTitle')}</button>
          <button class="seg-btn ${isChar ? 'active' : ''}" data-action="set-subview" data-sub="character">${t('characterTitle')}</button>
        </div>
        ${isChar ? renderCharacterView() : renderInsightView()}
      </main>
    `;
  }

  function renderInsightView() {
    const zh = isZh();
    const lv = getLevelInfo();
    const overall = getOverallRating();
    const cls = CLASSES.find((c) => c.id === state.profile.classId) || CLASSES[0];
    const currentStats = {};
    STAT_KEYS.forEach((k) => { currentStats[k] = getStatRating(k); });

    const today = todayStr();
    const check = state.checkIns[today] || { energy: 3, mood: 'steady', note: '' };
    const unlockedAch = evaluateAchievements();

    // Dynamic suggestion based on weakest stat
    const weakest = STAT_KEYS.slice().sort((a, b) => currentStats[a] - currentStats[b])[0];
    const suggestions = {
      wisdom: zh ? '你嘅 Wisdom 暫時較低：建議去工具箱讀一篇書摘並記低筆記 (+30 XP)。' : 'Wisdom is trailing: read 1 Book Summary and jot a takeaway.',
      confidence: zh ? '你嘅 Confidence 有提升空間：寫一篇日記或挑戰心魔 Boss！' : 'Confidence needs fuel: write a Journal reflection or strike a Boss.',
      strength: zh ? '你嘅 Strength 偏弱：去訓練分頁開始一節 20 分鐘零器材訓練。' : 'Strength is trailing: launch a 20-min Zero-Gear workout.',
      discipline: zh ? '你嘅 Discipline 急需鞏固：完成今日「無干擾」或嘗試冥想呼吸。' : 'Discipline can climb: complete Focus Lock or a breathing session.',
      focus: zh ? '你嘅 Focus 偏低：開一節 25 分鐘番茄鐘，屏蔽干擾。' : 'Focus is lowest: run one 25-min Pomodoro block.'
    };

    return `
      <section class="card card-hero">
        <div class="row-between">
          <div>
            <div class="muted-text">${zh ? cls.nameZh : cls.nameEn}</div>
            <h2 class="rpg-heading">${zh ? '綜合評級' : 'Overall'} ${overall}</h2>
          </div>
          <div style="text-align:right;">
            <span class="badge-pill badge-accent">Lv.${lv.level}</span>
            <div class="muted-text" style="margin-top:4px;">${lv.totalXp} XP</div>
          </div>
        </div>
        <div class="stat-grid" style="margin-top:12px;">
          ${STAT_KEYS.map((k) => `
            <div class="stat-row">
              <div class="row-between" style="font-size:13px;font-weight:700;">
                <span style="color:${STAT_META[k].color};">${STAT_META[k].zh}</span>
                <span>${currentStats[k]} / 99</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${currentStats[k]}%;background:${STAT_META[k].color};"></div></div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="card card-stack">
        <div class="row-between">
          <h3 class="section-title">${zh ? 'Day 1 / 目前 / Day 66 能力投射' : 'Day 1 / Now / Day 66 Projection'}</h3>
        </div>
        <div class="chart-box">${renderRadarChartSvg(state.baselineStats, currentStats, state.projectedStats)}</div>
        <div class="chip-row" style="justify-content:center;font-size:12px;">
          <span class="badge-pill">Day 1</span>
          <span class="badge-pill badge-accent">${zh ? '目前 Current' : 'Current'}</span>
          <span class="badge-pill" style="border-color:#60a5fa;color:#93c5fd;">Day 66</span>
        </div>
      </section>

      <section class="card card-stack">
        <h3 class="section-title">${zh ? '近 7 日 XP 走勢' : '7-Day XP Chart'}</h3>
        ${renderDailyXpBarChart(7)}
      </section>

      <section class="card" style="border-color:var(--accent-border);">
        <div class="badge-pill badge-accent" style="margin-bottom:6px;">${zh ? 'AI 策略建議 (本地規則引擎)' : 'Smart Insight'}</div>
        <p style="margin:0;font-weight:600;">${suggestions[weakest]}</p>
      </section>

      <section class="card card-stack">
        <h3 class="section-title">${zh ? '今日狀態 Check-in' : 'Daily Check-in'}</h3>
        <form id="checkin-form" class="card-stack">
          <div class="field">
            <label class="field-label" for="ci-energy">${zh ? '今日精力 Energy (1-5)：' : 'Energy (1-5): '}<strong>${check.energy}</strong></label>
            <input id="ci-energy" class="range-input" type="range" min="1" max="5" name="energy" value="${check.energy}">
          </div>
          <div class="field">
            <label class="field-label" for="ci-mood">${zh ? '心情狀態' : 'Mood'}</label>
            <select id="ci-mood" class="select" name="mood">
              <option value="fired" ${check.mood === 'fired' ? 'selected' : ''}>🔥 ${zh ? '充滿幹勁 Fired Up' : 'Fired Up'}</option>
              <option value="steady" ${check.mood === 'steady' ? 'selected' : ''}>⚡ ${zh ? '平穩專注 Steady' : 'Steady'}</option>
              <option value="tired" ${check.mood === 'tired' ? 'selected' : ''}>🌙 ${zh ? '偏攰但頂住 Tired' : 'Tired'}</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="ci-note">${zh ? '一句自我備忘' : 'Quick Note'}</label>
            <input id="ci-note" class="input" name="note" value="${escapeHtml(check.note || '')}" maxlength="80">
          </div>
          <button type="submit" class="btn btn-primary">${zh ? '儲存 Check-in (+10 XP)' : 'Save Check-in (+10 XP)'}</button>
        </form>
      </section>

      <section class="card card-stack">
        <div class="row-between">
          <h3 class="section-title">${zh ? '成就徽章' : 'Achievements'}</h3>
          <span class="badge-pill badge-accent">${unlockedAch.size}/${ACHIEVEMENTS.length}</span>
        </div>
        <div class="gear-grid">
          ${ACHIEVEMENTS.map((a) => {
            const ok = unlockedAch.has(a.id);
            return `
              <div class="card" style="padding:10px;opacity:${ok ? 1 : 0.48};border-color:${ok ? 'var(--accent-border)' : 'var(--border)'};">
                <div style="font-size:13px;font-weight:800;">${ok ? '🏆 ' : '🔒 '}${zh ? a.titleZh : a.titleEn}</div>
                <div class="muted-text" style="font-size:11px;margin-top:3px;">${zh ? a.descZh : a.descEn}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  function renderCharacterView() {
    const zh = isZh();
    const cls = CLASSES.find((c) => c.id === state.profile.classId) || CLASSES[0];
    const lv = getLevelInfo();
    const progDay = getProgramDay();
    const equippedList = Object.values(state.gear.equipped).map((id) => GEAR_ITEMS.find((g) => g.id === id)).filter(Boolean);

    return `
      <section class="card card-hero">
        <div class="row-start">
          ${renderClassAvatarSvg(cls.id)}
          <div class="flex-1">
            <div class="badge-pill badge-accent">Lv.${lv.level} · ${zh ? cls.nameZh : cls.nameEn}</div>
            <h2 class="rpg-heading" style="margin-top:4px;">${escapeHtml(state.profile.name)}</h2>
            <div class="muted-text">${zh ? `已裝備 ${equippedList.length} 件裝備` : `${equippedList.length} Gear Equipped`}</div>
          </div>
        </div>
        ${equippedList.length ? `
          <div class="chip-row" style="margin-top:10px;">
            ${equippedList.map((g) => `<span class="badge-pill badge-success">🛡 ${zh ? g.nameZh : g.nameEn} (${g.bonus})</span>`).join('')}
          </div>
        ` : ''}
      </section>

      <div class="section-header">
        <h3 class="section-title">${zh ? '心魔 Boss 試煉' : 'Boss Trials'}</h3>
        <span class="muted-text">${state.bosses.defeatedIds.length}/${BOSSES.length}</span>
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
            <div class="card card-stack" style="border-color:${defeated ? 'rgba(34,197,94,0.4)' : 'var(--border)'};">
              <div class="row-between">
                <div>
                  <div style="font-weight:800;">${defeated ? '💀 ' : '👹 '}${zh ? b.nameZh : b.nameEn}</div>
                  <div class="muted-text">${zh ? b.loreZh : b.loreEn}</div>
                </div>
                <span class="badge-pill ${defeated ? 'badge-success' : 'badge-accent'}">Day ${b.unlockDay}</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${hpPct}%;background:${defeated ? 'var(--success)' : 'var(--danger)'};"></div></div>
              <div class="row-between">
                <span class="muted-text">HP ${hpLeft} / ${b.maxHp} · +${b.rewardXp} XP</span>
                ${defeated
                  ? `<span class="badge-pill badge-success">${zh ? '已擊破' : 'Defeated'}</span>`
                  : `<button class="btn btn-sm ${ready ? 'btn-primary' : ''}" data-action="strike-boss" data-id="${b.id}">${zh ? '發動攻擊' : 'Strike'}</button>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="section-header">
        <h3 class="section-title">${zh ? '進度裝備庫' : 'Progress Gear'}</h3>
      </div>
      <div class="gear-grid">
        ${GEAR_ITEMS.map((g) => {
          const unlocked = isGearUnlocked(g);
          const equipped = state.gear.equipped[g.slot] === g.id;
          return `
            <div class="card card-stack" style="padding:12px;opacity:${unlocked ? 1 : 0.5};border-color:${equipped ? 'var(--accent)' : 'var(--border)'};">
              <div class="row-between">
                <span class="badge-pill">${g.slot}</span>
                <span class="muted-text" style="font-size:11px;">${g.bonus}</span>
              </div>
              <div style="font-weight:800;font-size:14px;">${zh ? g.nameZh : g.nameEn}</div>
              <div class="muted-text" style="font-size:11px;">${zh ? g.reqDescZh : g.reqDescEn}</div>
              ${unlocked
                ? `<button class="btn btn-sm ${equipped ? 'btn-primary' : ''}" data-action="toggle-gear" data-id="${g.id}">${equipped ? (zh ? '已裝備' : 'Equipped') : (zh ? '裝備' : 'Equip')}</button>`
                : `<span class="badge-pill">🔒 ${zh ? '未解鎖' : 'Locked'}</span>`}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // ---- Screen 5: Season (Local League + Invite Codes) ----
  function renderSeasonTab() {
    const zh = isZh();
    const { current, next, xpToNext } = getLeagueInfo();
    const board = buildLeaderboard();
    const yourRank = board.findIndex((r) => r.isYou) + 1;

    return `
      <main class="main-content">
        <div class="badge-pill badge-accent" style="justify-content:center;">${t('localLeagueBadge')}</div>

        <section class="card card-hero">
          <div class="row-between">
            <div>
              <div class="muted-text">${zh ? '目前賽季段位' : 'Current Division'}</div>
              <h2 class="rpg-heading" style="color:${current.color};">${zh ? current.nameZh : current.nameEn}</h2>
            </div>
            <div style="text-align:right;">
              <div style="font-size:28px;font-weight:900;">#${yourRank}</div>
              <div class="muted-text">${zh ? `共 ${board.length} 名選手` : `of ${board.length}`}</div>
            </div>
          </div>
          <div class="divider"></div>
          ${next ? `
            <div class="row-between" style="font-size:13px;">
              <span>${zh ? `距離 ${next.nameZh}` : `To ${next.nameEn}`}</span>
              <strong>${xpToNext} XP</strong>
            </div>
            <div class="progress-track" style="margin-top:6px;">
              <div class="progress-fill" style="width:${clamp(Math.round(((state.totalXp - current.minXp) / Math.max(1, next.minXp - current.minXp)) * 100), 4, 100)}%"></div>
            </div>
          ` : `<div class="badge-pill badge-success">${zh ? '已達最高傳奇段位！' : 'Max Legend Tier Reached!'}</div>`}
        </section>

        <section class="card card-stack">
          <h3 class="section-title">${zh ? '14 日 XP 累積圖表' : '14-Day Daily XP'}</h3>
          ${renderDailyXpBarChart(14)}
        </section>

        <section class="card card-stack">
          <h3 class="section-title">${zh ? '賽季里程碑獎勵' : 'Season Rewards'}</h3>
          ${SEASON_REWARDS.map((sr) => {
            const claimed = state.season.claimedRewards.includes(sr.id);
            const eligible = state.totalXp >= sr.minXp;
            return `
              <div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);">
                <div>
                  <div style="font-weight:800;">${zh ? sr.titleZh : sr.titleEn}</div>
                  <div class="muted-text">${sr.minXp} XP · +${sr.rewardXp} Bonus XP</div>
                </div>
                ${claimed
                  ? `<span class="badge-pill badge-success">${zh ? '已領取' : 'Claimed'}</span>`
                  : `<button class="btn btn-sm ${eligible ? 'btn-primary' : ''}" ${eligible ? '' : 'disabled'} data-action="claim-season-reward" data-id="${sr.id}">${zh ? '領取' : 'Claim'}</button>`}
              </div>
            `;
          }).join('')}
        </section>

        <section class="card card-stack">
          <div class="row-between">
            <h3 class="section-title">${zh ? '本地排行榜 Leaderboard' : 'Local Leaderboard'}</h3>
            <span class="muted-text">${zh ? '離線運算 + 邀請碼好友' : 'Local Rivals + Imported Friends'}</span>
          </div>
          ${board.map((row, idx) => `
            <div class="row-between" style="padding:10px;border-radius:12px;background:${row.isYou ? 'var(--accent-dim)' : 'var(--bg-elev)'};border:1px solid ${row.isYou ? 'var(--accent-border)' : 'var(--border)'};">
              <div class="row-start" style="min-width:0;">
                <strong style="width:24px;text-align:center;">#${idx + 1}</strong>
                <div style="min-width:0;">
                  <div style="font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(row.name)}</div>
                  <div class="muted-text" style="font-size:11px;">🔥 ${row.streak}d · ${row.classId}</div>
                </div>
              </div>
              <div class="row-start">
                <strong>${row.xp} XP</strong>
                ${row.kind === 'friend' ? `<button class="icon-btn" data-action="remove-friend" data-id="${row.id}" aria-label="${t('delete')}">✕</button>` : ''}
              </div>
            </div>
          `).join('')}
        </section>

        <section class="card card-stack">
          <h3 class="section-title">${zh ? '好友邀請碼同步（離線交換）' : 'Offline Friend Invite Code'}</h3>
          <p class="muted-text" style="margin:0;">${zh ? '由於無後端伺服器，你可以匯出自己嘅邀請碼傳送給朋友，或貼上朋友嘅邀請碼加入本地排行榜。' : 'No cloud server needed: export your LR1 invite code to share, or import a friend code locally.'}</p>
          <div class="row-between">
            <button class="btn btn-primary flex-1" data-action="gen-invite-code">${zh ? '產生我嘅邀請碼' : 'Generate My Code'}</button>
            <button class="btn flex-1" data-action="gen-sample-friend">${zh ? '示範好友碼' : 'Sample Code'}</button>
          </div>
          ${ui.exportedInviteCode ? `
            <div class="mono-box">${escapeHtml(ui.exportedInviteCode)}</div>
            <button class="btn btn-sm" data-action="share-progress">${zh ? '分享進度' : 'Share Progress'}</button>
            <button class="btn btn-sm" data-action="copy-invite-code">${zh ? '複製邀請碼' : 'Copy Invite Code'}</button>
          ` : ''}
          <form id="import-friend-form" class="card-stack">
            <label class="field-label" for="friend-code-in">${zh ? '貼上好友邀請碼 (LR1-...)' : 'Paste Friend Invite Code (LR1-...)'}</label>
            <input id="friend-code-in" class="input" name="code" value="${escapeHtml(ui.friendCodeInput)}">
            <button type="submit" class="btn btn-primary">${zh ? '匯入好友' : 'Import Friend'}</button>
          </form>
        </section>
      </main>
    `;
  }

  // ---- Screen 6: Workout ----
  function renderWorkoutTab() {
    const zh = isZh();
    const sub = ['templates', 'exercises', 'builder', 'history'].includes(ui.subView) ? ui.subView : 'templates';

    return `
      <main class="main-content">
        ${timers.workout.active ? renderActiveWorkoutPanel() : ''}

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
            <h3 class="section-title" style="margin-top:4px;">${escapeHtml(wk.templateName)}</h3>
          </div>
          <div style="text-align:right;">
            <div data-live="wk-elapsed" style="font-size:22px;font-weight:900;font-variant-numeric:tabular-nums;">${formatSeconds(wk.elapsedSec)}</div>
            <div class="muted-text" style="font-size:11px;">${zh ? '訓練計時' : 'Elapsed'}</div>
          </div>
        </div>

        ${wk.exercises.map((ex, eIdx) => `
          <div class="card card-stack" style="background:var(--bg-elev);padding:10px;">
            <div class="row-between">
              <strong style="font-size:14px;">${escapeHtml(zh ? ex.nameZh : ex.nameEn)}</strong>
              <button class="btn btn-sm" data-action="wk-add-set" data-eidx="${eIdx}">+ ${zh ? '加組' : 'Set'}</button>
            </div>
            <div class="row-between muted-text" style="font-size:11px;padding:0 4px;">
              <span>Set</span><span>${zh ? '次數/秒' : 'Reps'}</span><span>kg</span><span>✓</span>
            </div>
            ${ex.sets.map((s, sIdx) => `
              <div class="set-row">
                <span class="badge-pill" style="justify-content:center;">${sIdx + 1}</span>
                <input class="input" type="number" min="1" max="200" value="${s.reps}" data-wk-input="reps" data-eidx="${eIdx}" data-sidx="${sIdx}" aria-label="Reps">
                <input class="input" type="number" min="0" max="400" step="0.5" value="${s.weight}" data-wk-input="weight" data-eidx="${eIdx}" data-sidx="${sIdx}" aria-label="Weight kg">
                <button class="quest-check" style="width:44px;height:44px;${s.done ? 'background:var(--success);border-color:var(--success);color:#052e16;' : ''}" data-action="wk-toggle-set" data-eidx="${eIdx}" data-sidx="${sIdx}" aria-label="Toggle set">
                  ${s.done ? '✓' : ''}
                </button>
              </div>
            `).join('')}
          </div>
        `).join('')}

        <div class="sticky-rest-bar">
          <div class="row-between">
            <div>
              <div class="muted-text" style="font-size:11px;">${zh ? '組間休息計時 Rest Timer' : 'Rest Timer'}</div>
              <strong data-live="wk-rest" style="font-size:20px;font-variant-numeric:tabular-nums;">${formatSeconds(wk.restSec)}</strong>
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
          <button class="btn btn-primary flex-1" data-action="wk-finish">${zh ? '完成訓練領 XP' : 'Finish Workout'}</button>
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
              <button class="btn btn-primary btn-sm" data-action="wk-start-template" data-id="${tpl.id}">${zh ? '開始' : 'Start'}</button>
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
        <button class="btn btn-primary" data-action="bld-save">${zh ? '儲存並加入課表' : 'Save Template'}</button>
      </div>
    `;
  }

  function renderWorkoutHistory() {
    const zh = isZh();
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

  // ---- Screen 7, 8, 9, 10: Tools Hub + Subtools + Journal + Cards + Settings ----
  function renderToolsTab() {
    const sub = ui.subView;
    if (sub === 'calories') return `<main class="main-content">${renderCalorieTool()}</main>`;
    if (sub === 'pomodoro') return `<main class="main-content">${renderPomodoroTool()}</main>`;
    if (sub === 'books') return `<main class="main-content">${renderBooksTool()}</main>`;
    if (sub === 'meditation') return `<main class="main-content">${renderMeditationTool()}</main>`;
    if (sub === 'focuslock') return `<main class="main-content">${renderFocusLockTool()}</main>`;
    if (sub === 'counter') return `<main class="main-content">${renderCounterTool()}</main>`;
    if (sub === 'journal') return `<main class="main-content">${renderJournalScreen()}</main>`;
    if (sub === 'cards') return `<main class="main-content">${renderCardsScreen()}</main>`;
    if (sub === 'settings') return `<main class="main-content">${renderSettingsScreen()}</main>`;

    const zh = isZh();
    const tiles = [
      { id: 'calories', icon: '🍱', titleZh: '卡路里與食物庫', titleEn: 'Calorie Tracker', descZh: '本地食物估算＋餐食相片', descEn: 'Local DB + meal photo log' },
      { id: 'pomodoro', icon: '⏱', titleZh: '專注番茄鐘', titleEn: 'Focus Pomodoro', descZh: '圓形倒數＋Focus XP', descEn: 'Deep work timer + XP' },
      { id: 'books', icon: '📚', titleZh: '精選書摘與筆記', titleEn: 'Book Summaries', descZh: '8 篇原創精要＋個人筆記', descEn: 'Original summaries + notes' },
      { id: 'meditation', icon: '🌬', titleZh: '呼吸引導冥想', titleEn: 'Breathing & Meditation', descZh: '4-7-8 / 箱式＋語音提示', descEn: 'Guided orb + speech cues' },
      { id: 'focuslock', icon: '🛡', titleZh: '專注鎖定替身', titleEn: 'Focus Lock', descZh: 'PWA 螢幕鎖定與承諾', descEn: 'Full-screen pledge lock' },
      { id: 'counter', icon: '🔢', titleZh: '運動次數計數器', titleEn: 'Rep Counter', descZh: '大按鈕快速計次＋入帳', descEn: 'Tap counter + Strength XP' },
      { id: 'journal', icon: '📓', titleZh: '覆盤日記 Journal', titleEn: 'Daily Journal', descZh: '相片、心情、自動完成任務', descEn: 'Mood, photo, completes quest' },
      { id: 'cards', icon: '🃏', titleZh: '勵志卡牌圖鑑', titleEn: 'Motivational Cards', descZh: '抽取並收藏 25 張卡牌', descEn: 'Draw & collect 25 cards' }
    ];

    return `
      <main class="main-content">
        <div class="section-header">
          <h2 class="rpg-heading">${t('toolsTitle')}</h2>
          <button class="btn btn-sm" data-action="open-settings">⚙ ${t('settings')}</button>
        </div>
        <div class="tools-grid">
          ${tiles.map((tl) => `
            <button class="tool-tile" data-action="open-tool" data-tool="${tl.id}">
              <div class="tool-icon">${tl.icon}</div>
              <div>
                <div style="font-weight:800;font-size:14px;">${zh ? tl.titleZh : tl.titleEn}</div>
                <div class="muted-text" style="font-size:11px;margin-top:2px;">${zh ? tl.descZh : tl.descEn}</div>
              </div>
            </button>
          `).join('')}
        </div>
      </main>
    `;
  }

  function renderToolHeader(title) {
    return `
      <div class="row-between">
        <button class="btn btn-sm" data-action="set-subview" data-sub="main">← ${t('back')}</button>
        <h2 class="section-title">${title}</h2>
        <span style="width:44px;"></span>
      </div>
    `;
  }

  // Tool: Calorie Tracker
  function renderCalorieTool() {
    const zh = isZh();
    const today = todayStr();
    const entries = (state.tools.calorieEntries || []).filter((e) => e.date === today);
    const sums = entries.reduce((a, e) => ({
      kcal: a.kcal + e.kcal, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f
    }), { kcal: 0, p: 0, c: 0, f: 0 });
    const target = state.tools.calorieTarget || 2100;
    const pct = clamp(Math.round((sums.kcal / target) * 100), 0, 100);

    const q = ui.foodSearch.trim().toLowerCase();
    const foods = FOOD_DB.filter((f) => !q || f.nameZh.toLowerCase().includes(q) || f.nameEn.toLowerCase().includes(q)).slice(0, 8);

    return `
      ${renderToolHeader(zh ? '卡路里追蹤' : 'Calorie Tracker')}
      <div class="card card-hero card-stack">
        <div class="row-between">
          <div>
            <div class="muted-text">${zh ? '今日攝取' : 'Today Intake'}</div>
            <div style="font-size:28px;font-weight:900;">${sums.kcal} <span class="muted-text" style="font-size:14px;">/ ${target} kcal</span></div>
          </div>
          <span class="badge-pill badge-accent">${pct}%</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="row-between muted-text" style="font-size:12px;">
          <span>P: ${sums.p}g</span><span>C: ${sums.c}g</span><span>F: ${sums.f}g</span>
        </div>
      </div>

      <div class="card card-stack">
        <div class="badge-pill">${zh ? '本地食物資料庫估算（非雲端 AI 辨識）' : 'Local Food DB Estimate (Not Cloud AI)'}</div>
        <div class="field">
          <label class="field-label" for="food-search-in">${zh ? '搜尋本地食物庫快速加入' : 'Search Local Food DB'}</label>
          <input id="food-search-in" class="input" data-ui-input="foodSearch" value="${escapeHtml(ui.foodSearch)}">
        </div>
        ${foods.map((f) => `
          <div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--border);">
            <div>
              <div style="font-weight:700;font-size:14px;">${zh ? f.nameZh : f.nameEn}</div>
              <div class="muted-text" style="font-size:11px;">${f.kcal} kcal · P${f.p} C${f.c} F${f.f}</div>
            </div>
            <button class="btn btn-sm btn-primary" data-action="cal-add-db" data-id="${f.id}">+</button>
          </div>
        `).join('')}
      </div>

      <form id="calorie-manual-form" class="card card-stack">
        <h3 class="section-title">${zh ? '手動紀錄＋餐食相片預覽' : 'Manual Entry + Photo Preview'}</h3>
        <div class="field">
          <label class="field-label" for="cal-name">${zh ? '食物名稱' : 'Food Name'}</label>
          <input id="cal-name" class="input" name="name" required>
        </div>
        <div class="row-between">
          <div class="field flex-1"><label class="field-label" for="cal-kcal">kcal</label><input id="cal-kcal" class="input" type="number" name="kcal" min="1" max="5000" required></div>
          <div class="field flex-1"><label class="field-label" for="cal-p">P (g)</label><input id="cal-p" class="input" type="number" name="p" value="15"></div>
          <div class="field flex-1"><label class="field-label" for="cal-c">C (g)</label><input id="cal-c" class="input" type="number" name="c" value="30"></div>
          <div class="field flex-1"><label class="field-label" for="cal-f">F (g)</label><input id="cal-f" class="input" type="number" name="f" value="10"></div>
        </div>
        <div class="field">
          <label class="field-label" for="cal-photo">${zh ? '附餐食相片（本地壓縮儲存）' : 'Meal Photo (Compressed Locally)'}</label>
          <input id="cal-photo" class="input" type="file" accept="image/*" capture="environment" data-photo-target="calorie">
        </div>
        ${ui.caloriePhotoPreview ? `<img class="photo-preview" src="${ui.caloriePhotoPreview}" alt="Meal preview">` : ''}
        <button type="submit" class="btn btn-primary">${zh ? '新增今日紀錄' : 'Log Meal'}</button>
      </form>

      <div class="card card-stack">
        <h3 class="section-title">${zh ? '今日紀錄' : 'Today Entries'} (${entries.length})</h3>
        ${entries.map((e) => `
          <div class="card-stack" style="padding:8px 0;border-bottom:1px solid var(--border);">
            <div class="row-between">
              <div>
                <div style="font-weight:700;">${escapeHtml(e.name)}</div>
                <div class="muted-text">${e.kcal} kcal · P${e.p} C${e.c} F${e.f}</div>
              </div>
              <button class="icon-btn" data-action="cal-delete" data-id="${e.id}" aria-label="${t('delete')}">🗑</button>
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
    const r = 78;
    const circ = 2 * Math.PI * r;
    const pct = clamp(p.remainingSec / Math.max(1, total), 0, 1);
    const off = circ * (1 - pct);

    return `
      ${renderToolHeader(zh ? '專注番茄鐘' : 'Focus Pomodoro')}
      <div class="card card-hero card-stack" style="text-align:center;">
        <div><span class="badge-pill badge-accent">${p.mode === 'work' ? (zh ? '深度工作 Work' : 'Focus Work') : (zh ? '短暫休息 Break' : 'Break')}</span></div>
        <div class="timer-ring-wrap">
          <svg viewBox="0 0 180 180" width="180" height="180" style="transform:rotate(-90deg);">
            <circle cx="90" cy="90" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
            <circle cx="90" cy="90" r="${r}" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
          </svg>
          <div class="timer-digits">
            <div class="timer-big" data-live="pomo-time">${formatSeconds(p.remainingSec)}</div>
            <div class="muted-text">${zh ? `已完成 ${state.tools.focusSessions} 節` : `${state.tools.focusSessions} sessions`}</div>
          </div>
        </div>
        <div class="chip-row" style="justify-content:center;">
          <button class="chip ${p.workMin === 15 ? 'active' : ''}" data-action="pomo-preset" data-w="15" data-b="3">15 / 3</button>
          <button class="chip ${p.workMin === 25 ? 'active' : ''}" data-action="pomo-preset" data-w="25" data-b="5">25 / 5</button>
          <button class="chip ${p.workMin === 50 ? 'active' : ''}" data-action="pomo-preset" data-w="50" data-b="10">50 / 10</button>
        </div>
        <div class="row-between">
          <button class="btn btn-primary flex-1" data-action="pomo-toggle">${p.running ? (zh ? '暫停' : 'Pause') : (zh ? '開始專注' : 'Start')}</button>
          <button class="btn flex-1" data-action="pomo-reset">${zh ? '重設' : 'Reset'}</button>
        </div>
        <button class="btn btn-sm" data-action="pomo-complete-now">${zh ? '測試／立即完成此節 (+35 XP)' : 'Complete Session Now (+35 XP)'}</button>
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
      <div class="card card-stack">
        <div class="row-between">
          <span class="badge-pill badge-accent">${zh ? `已讀 ${state.tools.booksRead.length}/${allBooks.length}` : `${state.tools.booksRead.length}/${allBooks.length} Read`}</span>
          <button class="btn btn-sm" data-action="open-add-book">+ ${zh ? '新增自訂書摘' : 'Add Book'}</button>
        </div>
        <div class="chip-row">
          ${allBooks.map((b) => `
            <button class="chip ${b.id === activeBook.id ? 'active' : ''}" data-action="book-select" data-id="${b.id}">
              ${state.tools.booksRead.includes(b.id) ? '✓ ' : ''}${escapeHtml(zh ? b.titleZh.split(' (')[0] : b.titleEn)}
            </button>
          `).join('')}
        </div>
      </div>

      <article class="card card-hero card-stack">
        <div class="row-between">
          <span class="badge-pill">${escapeHtml(zh ? activeBook.themeZh : (activeBook.themeEn || activeBook.themeZh))}</span>
          <button class="btn btn-sm ${isRead ? 'btn-primary' : ''}" data-action="book-toggle-read" data-id="${activeBook.id}">
            ${isRead ? (zh ? '✓ 已讀' : '✓ Read') : (zh ? '標記已讀 (+30 XP)' : 'Mark Read (+30 XP)')}
          </button>
        </div>
        <h3 style="margin:0;font-size:20px;font-weight:900;">${escapeHtml(zh ? activeBook.titleZh : activeBook.titleEn)}</h3>
        <p style="margin:0;line-height:1.6;">${escapeHtml(zh ? activeBook.summaryZh : activeBook.summaryEn)}</p>
        <div class="card" style="background:var(--bg-elev);padding:10px;">
          <div class="badge-pill badge-accent" style="margin-bottom:4px;">${zh ? '今日實踐行動' : 'Action Prompt'}</div>
          <div style="font-weight:700;">${escapeHtml(zh ? activeBook.actionZh : activeBook.actionEn)}</div>
        </div>
      </article>

      <form id="book-note-form" class="card card-stack" data-book-id="${activeBook.id}">
        <label class="field-label" for="book-note-ta">${zh ? '我嘅讀書筆記' : 'My Personal Notes'}</label>
        <textarea id="book-note-ta" class="textarea" name="note">${escapeHtml(note)}</textarea>
        <button type="submit" class="btn btn-primary">${t('save')}</button>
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
      <div class="card card-hero card-stack" style="text-align:center;">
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
          ${speechSupported ? `<button class="chip ${m.voice ? 'active' : ''}" data-action="med-voice">🔊 ${zh ? '語音引導' : 'Voice'}</button>` : ''}
        </div>
        <div class="row-between">
          <button class="btn btn-primary flex-1" data-action="med-toggle">${m.running ? (zh ? '暫停' : 'Pause') : (zh ? '開始呼吸' : 'Start')}</button>
          <button class="btn flex-1" data-action="med-reset">${zh ? '重設' : 'Reset'}</button>
        </div>
        <button class="btn btn-sm" data-action="med-complete-now">${zh ? '完成冥想 (+30 XP)' : 'Complete Session (+30 XP)'}</button>
      </div>
    `;
  }

  // Tool: Focus Lock (Screen Blocker Substitute)
  function renderFocusLockTool() {
    const zh = isZh();
    const fl = timers.focusLock;
    return `
      ${renderToolHeader(zh ? '專注鎖定 Focus Lock' : 'Focus Lock')}
      <div class="card card-stack">
        <div class="badge-pill badge-warn">${zh ? 'PWA 限制說明：瀏覽器無法封鎖系統其他 App' : 'PWA Scope: Cannot block OS-level apps'}</div>
        <p class="muted-text" style="margin:0;">${zh ? '此工具作為螢幕封鎖替身：開啟全螢幕專注誓約鎖定，配合你主動開啟 iOS 勿擾模式。' : 'Screen-blocker substitute: full-screen pledge lock paired with your own device Do Not Disturb.'}</p>
      </div>
      <div class="card card-hero card-stack">
        <div class="field">
          <label class="field-label" for="lock-pledge">${zh ? '今次鎖定承諾（你要專心完成咩？）' : 'Focus Pledge (What will you finish?)'}</label>
          <input id="lock-pledge" class="input" data-lock-pledge value="${escapeHtml(fl.pledge)}">
        </div>
        <div class="chip-row">
          ${[10, 15, 25, 45].map((min) => `<button class="chip ${fl.durationMin === min ? 'active' : ''}" data-action="lock-dur" data-min="${min}">${min} ${zh ? '分鐘' : 'min'}</button>`).join('')}
        </div>
        <button class="btn btn-primary btn-block" data-action="lock-start">${zh ? `進入全螢幕專注鎖定 (${fl.durationMin}m)` : `Enter Fullscreen Focus Lock (${fl.durationMin}m)`}</button>
      </div>
    `;
  }

  function renderFocusLockOverlay() {
    const zh = isZh();
    const fl = timers.focusLock;
    if (!fl.active) return '';
    return `
      <div class="focus-lock-overlay" role="dialog" aria-modal="true" aria-label="Focus Lock">
        <div>
          <span class="badge-pill badge-accent">FOCUS LOCK ACTIVE</span>
          <h2 class="rpg-heading" style="margin-top:12px;">${escapeHtml(fl.pledge || (zh ? '遠離手機誘惑，專心眼前目標' : 'Stay locked in on your goal'))}</h2>
        </div>
        <div>
          <div class="timer-big" style="font-size:56px;" data-live="lock-time">${formatSeconds(fl.remainingSec)}</div>
          <div class="muted-text">${zh ? '完成後自動獲得 +40 XP & Discipline +26' : 'Auto-awards +40 XP & Discipline +26 on finish'}</div>
        </div>
        <div style="width:100%;max-width:340px;" class="card-stack">
          ${!fl.exitConfirm
            ? `<button class="btn btn-danger btn-block" data-action="lock-ask-exit">${zh ? '我想提早解鎖' : 'Request Early Exit'}</button>`
            : `
              <div class="card card-stack" style="border-color:var(--danger);">
                <div style="font-weight:700;">${zh ? '提早離開唔會獲得 XP，確定放棄今次誓約？' : 'Exiting early forfeits XP. Break pledge?'}</div>
                <div class="row-between">
                  <button class="btn btn-primary flex-1" data-action="lock-stay">${zh ? '繼續堅持' : 'Stay Focused'}</button>
                  <button class="btn btn-danger flex-1" data-action="lock-confirm-exit">${zh ? '確認放棄' : 'Exit'}</button>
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
      <div class="card card-hero card-stack" style="text-align:center;">
        <div class="field" style="text-align:left;">
          <label class="field-label" for="cnt-ex">${zh ? '動作項目' : 'Exercise'}</label>
          <select id="cnt-ex" class="select" data-counter-ex>
            ${EXERCISES.filter((e) => e.equipmentFree).slice(0, 10).map((e) => `<option value="${e.id}" ${c.exerciseId === e.id ? 'selected' : ''}>${zh ? e.nameZh : e.nameEn}</option>`).join('')}
          </select>
        </div>
        <div style="font-size:64px;font-weight:900;line-height:1;">${c.count}</div>
        <div class="muted-text">${zh ? `目標 ${c.target} 下 (${pct}%)` : `Target ${c.target} reps (${pct}%)`}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="row-between">
          <button class="btn flex-1" style="min-height:58px;font-size:18px;" data-action="cnt-add" data-val="-1">-1</button>
          <button class="btn btn-primary flex-1" style="min-height:58px;font-size:22px;" data-action="cnt-add" data-val="1">+1</button>
          <button class="btn flex-1" style="min-height:58px;font-size:18px;" data-action="cnt-add" data-val="5">+5</button>
        </div>
        <div class="row-between">
          <button class="btn flex-1" data-action="cnt-motion">📱 ${zh ? '感應計數' : 'Motion Count'}</button>
          <button class="btn flex-1" data-action="cnt-reset">${zh ? '歸零' : 'Reset'}</button>
          <button class="btn btn-primary flex-1" data-action="cnt-log">${zh ? '紀錄並領 Strength XP' : 'Log Set (+XP)'}</button>
        </div>
      </div>
      <div class="card card-stack">
        <h3 class="section-title">${zh ? '最近計數紀錄' : 'Recent Logs'}</h3>
        ${logs.map((l) => `<div class="row-between"><span>${escapeHtml(l.exercise)}</span><strong>${l.reps} reps · ${l.date}</strong></div>`).join('') || `<span class="muted-text">${t('noData')}</span>`}
      </div>
    `;
  }

  // Screen 8: Journal
  function renderJournalScreen() {
    const zh = isZh();
    const q = ui.journalSearch.trim().toLowerCase();
    const editing = ui.editingJournalId ? state.journal.find((j) => j.id === ui.editingJournalId) : null;
    const list = (state.journal || []).filter((j) => {
      if (ui.journalMoodFilter !== 'all' && j.mood !== ui.journalMoodFilter) return false;
      if (q && !j.title.toLowerCase().includes(q) && !j.text.toLowerCase().includes(q)) return false;
      return true;
    }).slice().reverse();

    const moods = [
      ['great', zh ? '🔥 勁好' : '🔥 Great'],
      ['steady', zh ? '⚡ 平穩' : '⚡ Steady'],
      ['tough', zh ? '🌧 艱難' : '🌧 Tough']
    ];

    return `
      ${renderToolHeader(t('journalTitle'))}
      <form id="journal-form" class="card card-stack">
        <div class="row-between">
          <h3 class="section-title">${editing ? (zh ? '編輯日記' : 'Edit Entry') : (zh ? '寫今日覆盤（會自動完成日記任務）' : 'New Entry (Auto-completes Journal Quest)')}</h3>
          ${editing ? `<button type="button" class="btn btn-sm" data-action="jr-cancel-edit">${t('cancel')}</button>` : ''}
        </div>
        <div class="field">
          <label class="field-label" for="jr-title">${zh ? '標題' : 'Title'}</label>
          <input id="jr-title" class="input" name="title" value="${escapeHtml(editing ? editing.title : '')}" required maxlength="60">
        </div>
        <div class="field">
          <label class="field-label" for="jr-mood">${zh ? '心情' : 'Mood'}</label>
          <select id="jr-mood" class="select" name="mood">
            ${moods.map(([id, lbl]) => `<option value="${id}" ${(editing ? editing.mood : 'steady') === id ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="jr-text">${zh ? '今日反思 / 感恩 / 改進點' : 'Reflection & Key Takeaway'}</label>
          <textarea id="jr-text" class="textarea" name="text" required>${escapeHtml(editing ? editing.text : '')}</textarea>
          <button type="button" class="btn btn-sm" data-action="jr-dictate">🎙 ${zh ? '語音輸入' : 'Dictate'}</button>
        </div>
        <div class="field">
          <label class="field-label" for="jr-photo">${zh ? '上傳相片（本地壓縮）' : 'Attach Photo (Compressed)'}</label>
          <input id="jr-photo" class="input" type="file" accept="image/*" capture="environment" data-photo-target="journal">
        </div>
        ${(ui.journalPhotoPreview || (editing && editing.photoDataUrl))
          ? `<img class="photo-preview" src="${ui.journalPhotoPreview || editing.photoDataUrl}" alt="Journal preview">`
          : ''}
        <button type="submit" class="btn btn-primary">${editing ? t('save') : (zh ? '發佈日記 (+30 XP)' : 'Publish Entry (+30 XP)')}</button>
      </form>

      <div class="card card-stack">
        <div class="field">
          <label class="field-label" for="jr-search">${t('search')}</label>
          <input id="jr-search" class="input" data-ui-input="journalSearch" value="${escapeHtml(ui.journalSearch)}">
        </div>
        <div class="chip-row">
          <button class="chip ${ui.journalMoodFilter === 'all' ? 'active' : ''}" data-action="jr-mood-filter" data-mood="all">${zh ? '全部' : 'All'}</button>
          ${moods.map(([id, lbl]) => `<button class="chip ${ui.journalMoodFilter === id ? 'active' : ''}" data-action="jr-mood-filter" data-mood="${id}">${lbl}</button>`).join('')}
        </div>
      </div>

      <div class="card-stack">
        ${list.map((j) => `
          <article class="card card-stack">
            <div class="row-between">
              <div>
                <span class="badge-pill">${j.date} · ${j.mood}</span>
                <h4 style="margin:6px 0 0;font-size:16px;">${escapeHtml(j.title)}</h4>
              </div>
              <div class="row-start">
                <button class="icon-btn" data-action="jr-edit" data-id="${j.id}" aria-label="${t('edit')}">✎</button>
                <button class="icon-btn" data-action="jr-delete" data-id="${j.id}" aria-label="${t('delete')}">🗑</button>
              </div>
            </div>
            <p style="margin:0;white-space:pre-wrap;">${escapeHtml(j.text)}</p>
            ${j.photoDataUrl ? `<img class="photo-preview" src="${j.photoDataUrl}" alt="Journal attachment">` : ''}
          </article>
        `).join('') || `<div class="card muted-text">${t('noData')}</div>`}
      </div>
    `;
  }

  // Screen 9: Motivational Cards
  function renderCardsScreen() {
    const zh = isZh();
    const today = todayStr();
    const collected = new Set(state.cards.collectedIds || []);
    const pinned = CARDS.find((c) => c.id === state.cards.pinnedCardId) || CARDS[0];
    const dailyUsed = state.cards.lastDrawDate === today;
    const filtered = CARDS.filter((c) => ui.cardFilter === 'all' || c.stat === ui.cardFilter);

    return `
      ${renderToolHeader(t('cardsTitle'))}
      <div class="rpg-card-featured ${ui.cardFlipping ? 'flipping' : ''} card-stack">
        <div class="row-between">
          <span class="badge-pill" style="color:${STAT_META[pinned.stat].color};">${STAT_META[pinned.stat].en} · ${pinned.rarity.toUpperCase()}</span>
          <span class="badge-pill badge-accent">${collected.size}/${CARDS.length}</span>
        </div>
        <h3 style="margin:4px 0;font-size:22px;font-weight:900;">${zh ? pinned.titleZh : pinned.titleEn}</h3>
        <p style="margin:0;font-size:15px;line-height:1.55;color:var(--text-2);">${zh ? pinned.quoteZh : pinned.quoteEn}</p>
        <div class="row-between" style="margin-top:8px;">
          <button class="btn btn-primary flex-1" data-action="draw-card">${dailyUsed ? (zh ? '再抽一張 (5 XP)' : 'Bonus Draw (5 XP)') : (zh ? '抽取今日卡牌 (免費 +15 XP)' : 'Draw Daily Card (+15 XP)')}</button>
        </div>
      </div>

      <div class="chip-row">
        <button class="chip ${ui.cardFilter === 'all' ? 'active' : ''}" data-action="card-filter" data-stat="all">${zh ? '全部' : 'All'}</button>
        ${STAT_KEYS.map((k) => `<button class="chip ${ui.cardFilter === k ? 'active' : ''}" data-action="card-filter" data-stat="${k}">${STAT_META[k].en}</button>`).join('')}
      </div>

      <div class="gear-grid">
        ${filtered.map((c) => {
          const own = collected.has(c.id);
          const isPin = c.id === pinned.id;
          return `
            <div class="card card-stack" style="padding:12px;opacity:${own ? 1 : 0.42};border-color:${isPin ? 'var(--accent)' : 'var(--border)'};">
              <div class="row-between">
                <span class="stat-tag" style="color:${STAT_META[c.stat].color};">${STAT_META[c.stat].short}</span>
                <span class="muted-text" style="font-size:10px;">${c.rarity}</span>
              </div>
              <div style="font-weight:800;font-size:13px;">${own ? (zh ? c.titleZh : c.titleEn) : '🔒 ???'}</div>
              ${own ? `<button class="btn btn-sm ${isPin ? 'btn-primary' : ''}" data-action="pin-card" data-id="${c.id}">${isPin ? (zh ? '已置頂' : 'Pinned') : (zh ? '置頂首頁' : 'Pin')}</button>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // Screen 10: Settings
  function renderSettingsScreen() {
    const zh = isZh();
    const notifSupported = typeof window !== 'undefined' && 'Notification' in window;
    const notifPerm = notifSupported ? Notification.permission : 'unsupported';

    return `
      ${renderToolHeader(t('settingsTitle'))}

      <form id="settings-profile-form" class="card card-stack">
        <h3 class="section-title">${zh ? '個人檔案與健康基線' : 'Profile & Health Baseline'}</h3>
        <div class="field">
          <label class="field-label" for="set-name">${zh ? '玩家名稱' : 'Name'}</label>
          <input id="set-name" class="input" name="name" value="${escapeHtml(state.profile.name)}" required>
        </div>
        <div class="row-between">
          <div class="field flex-1">
            <label class="field-label" for="set-class">${zh ? '職業' : 'Class'}</label>
            <select id="set-class" class="select" name="classId">
              ${CLASSES.map((c) => `<option value="${c.id}" ${state.profile.classId === c.id ? 'selected' : ''}>${zh ? c.nameZh : c.nameEn}</option>`).join('')}
            </select>
          </div>
          <div class="field flex-1">
            <label class="field-label" for="set-cal">${zh ? '每日卡路里目標' : 'Calorie Target'}</label>
            <input id="set-cal" class="input" type="number" name="calorieTarget" min="1000" max="5000" value="${state.tools.calorieTarget}">
          </div>
        </div>
        <div class="row-between">
          <div class="field flex-1"><label class="field-label" for="set-steps">${zh ? '日均步數基線' : 'Baseline Steps'}</label><input id="set-steps" class="input" type="number" name="steps" value="${state.profile.healthBaseline.steps}"></div>
          <div class="field flex-1"><label class="field-label" for="set-sleep">${zh ? '睡眠時數' : 'Sleep (h)'}</label><input id="set-sleep" class="input" type="number" step="0.5" name="sleepHours" value="${state.profile.healthBaseline.sleepHours}"></div>
        </div>
        <button type="submit" class="btn btn-primary">${t('save')}</button>
      </form>

      <div class="card card-stack">
        <h3 class="section-title">${zh ? '語言與硬核模式' : 'Language & Hard Mode'}</h3>
        <div class="row-between">
          <span>${zh ? '介面語言 Language' : 'Interface Language'}</span>
          <button class="btn btn-sm" data-action="toggle-lang">${zh ? '繁體中文 (切換 EN)' : 'English (Switch 繁中)'}</button>
        </div>
        <div class="divider"></div>
        <div class="row-between">
          <div class="flex-1">
            <div style="font-weight:800;">${t('hardModeOn')}: ${state.settings.hardMode ? 'ON' : 'OFF'}</div>
            <div class="muted-text" style="font-size:12px;">${zh ? '開啟後鎖定任務編輯、跳過扣 30 XP、僅 1 次豁免日、漏日重設至 Day 1（保留總 XP）。' : 'Locks quest edits, 30 XP skip penalty, 1 skip day max, missed day resets Day 1 (keeps XP).'}</div>
          </div>
          <button class="btn btn-sm ${state.settings.hardMode ? 'btn-danger' : 'btn-primary'}" data-action="toggle-hardmode">${state.settings.hardMode ? (zh ? '關閉' : 'Disable') : (zh ? '開啟' : 'Enable')}</button>
        </div>
      </div>

      <div class="card card-stack">
        <h3 class="section-title">${zh ? '每日提醒（Notification API）' : 'Reminders (Notification API)'}</h3>
        <div class="muted-text">${zh ? `權限狀態：${notifPerm}（需瀏覽器分頁開啟或安裝 PWA 支援通知）` : `Permission: ${notifPerm}`}</div>
        <div class="row-between">
          <input class="input flex-1" type="time" value="${state.settings.reminderTime}" data-setting-time aria-label="Reminder time">
          <button class="btn btn-sm ${state.settings.reminderEnabled ? 'btn-primary' : ''}" data-action="toggle-reminder">${state.settings.reminderEnabled ? 'ON' : 'OFF'}</button>
        </div>
        <div class="row-between">
          <button class="btn btn-sm flex-1" data-action="req-notif">${zh ? '請求通知權限' : 'Request Permission'}</button>
          <button class="btn btn-sm flex-1" data-action="test-notif">${zh ? '測試通知' : 'Test Alert'}</button>
        </div>
      </div>

      <div class="card card-stack">
        <h3 class="section-title">${zh ? '備份、還原與示範資料' : 'Backup, Import & Demo'}</h3>
        <div class="row-between">
          <button class="btn flex-1" data-action="export-json">${zh ? '匯出 JSON' : 'Export JSON'}</button>
          <label class="btn flex-1" style="cursor:pointer;">
            ${zh ? '匯入 JSON' : 'Import JSON'}
            <input type="file" accept=".json,application/json" data-import-json style="display:none;">
          </label>
        </div>
        <div class="row-between">
          <button class="btn btn-sm flex-1" data-action="seed-demo">${zh ? '載入示範進度' : 'Load Demo Data'}</button>
          <button class="btn btn-danger btn-sm flex-1" data-action="reset-all">${zh ? '重設全部資料' : 'Reset All Data'}</button>
        </div>
      </div>

      <div class="card card-stack">
        <h3 class="section-title">${zh ? 'iPhone 安裝教學與 PWA 限制說明' : 'iPhone Install & PWA Limitations'}</h3>
        <p class="sub-text" style="margin:0;"><strong>${zh ? '安裝到主畫面：' : 'Add to Home Screen:'}</strong> ${zh ? '用 Safari 打開此頁 → 點底部「分享」圖示 → 選擇「加入主畫面」即可全螢幕離線使用。' : 'Open in Safari → tap Share → Add to Home Screen for standalone offline use.'}</p>
        <p class="muted-text" style="margin:0;"><strong>${zh ? '技術限制披露：' : 'Native Limitations:'}</strong> ${zh ? '純靜態 PWA 無法提供 iOS 桌面 Widget、無法直接讀取 Apple Health、無法系統級封鎖第三方 App，亦無全球雲端伺服器；因此本應用以手動健康基線、Focus Lock 鎖定屏、本地賽季及邀請碼交換替代。' : 'Static PWAs cannot provide iOS home widgets, direct Apple Health reads, OS-wide app blocking, or a global backend. We replace those with manual baselines, Focus Lock, and local league invite codes.'}</p>
      </div>
    `;
  }

  /* =========================================================================
   * 11. MAIN RENDER & EVENT DELEGATION
   * ========================================================================= */
  function render() {
    const root = document.getElementById('app');
    if (!root) return;

    if (!state.onboarded) {
      root.innerHTML = renderOnboarding();
      return;
    }

    let screenHtml = '';
    if (ui.tab === 'home') screenHtml = renderHome();
    else if (ui.tab === 'rating') screenHtml = renderRatingTab();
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
        ui.tab = 'tools';
        ui.subView = btn.dataset.tool;
        render();
        break;

      case 'open-character':
        ui.tab = 'rating';
        ui.subView = 'character';
        render();
        break;

      // Onboarding actions
      case 'ob-next':
        ui.onboardStep = Math.min(5, ui.onboardStep + 1);
        render();
        break;
      case 'ob-prev':
        ui.onboardStep = Math.max(0, ui.onboardStep - 1);
        render();
        break;
      case 'ob-class':
        ui.onboardDraft.classId = btn.dataset.id;
        render();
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
        if (ui.exportedInviteCode) { shareText('Life Reset Invite', ui.exportedInviteCode).then((ok) => showToast(ok ? (isZh() ? '邀請碼已分享／複製' : 'Invite shared/copied') : (isZh() ? '請手動複製邀請碼' : 'Copy the code manually'))); } else if (false) {
          navigator.clipboard.writeText(ui.exportedInviteCode).then(
            () => showToast(isZh() ? '已複製邀請碼' : 'Invite code copied'),
            () => showToast(isZh() ? '請手動長按複製' : 'Copy manually from box')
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
            <button class="icon-btn" data-action="close-modal" aria-label="${t('close')}">✕</button>
          </div>
          <form id="add-book-form" class="card-stack">
            <div class="field"><label class="field-label" for="bk-title">${isZh() ? '書名' : 'Title'}</label><input id="bk-title" class="input" name="title" required></div>
            <div class="field"><label class="field-label" for="bk-theme">${isZh ? '主題' : 'Theme'}</label><input id="bk-theme" class="input" name="theme" value="${isZh() ? '個人筆記' : 'Personal'}"></div>
            <div class="field"><label class="field-label" for="bk-sum">${isZh() ? '核心重點' : 'Key Summary'}</label><textarea id="bk-sum" class="textarea" name="summary" required></textarea></div>
            <div class="field"><label class="field-label" for="bk-act">${isZh() ? '實踐行動' : 'Action Prompt'}</label><input id="bk-act" class="input" name="action" required></div>
            <button type="submit" class="btn btn-primary">${t('save')}</button>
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
        timers.focusLock.remainingSec = timers.focusLock.durationMin * 60;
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
        timers.focusLock.active = false;
        timers.focusLock.exitConfirm = false;
        render();
        showToast(isZh() ? '已提早退出專注鎖定' : 'Exited Focus Lock early');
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
      case 'export-json': {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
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
        source: 'manual'
      });
      ui.caloriePhotoPreview = '';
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
      saveState();
      render();
      showToast(isZh() ? '設定已儲存' : 'Settings saved');
    }
  }

  function setupDelegatedEvents() {
    document.addEventListener('click', (e) => {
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
        const lbl = tEl.previousElementSibling && tEl.previousElementSibling.querySelector('strong');
        if (lbl) {
          const suffix = tEl.dataset.obRange === 'sleepHours' || tEl.dataset.obRange === 'screenHours' ? 'h'
            : (tEl.dataset.obRange === 'exercisePerWeek' ? 'x' : (tEl.dataset.obRange === 'readingMinutes' ? 'm' : ''));
          lbl.textContent = `${tEl.value}${suffix}`;
        }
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
      } else if (tEl.dataset.lockPledge !== undefined) {
        timers.focusLock.pledge = tEl.value;
      } else if (tEl.dataset.wkInput) {
        const ex = timers.workout.exercises[Number(tEl.dataset.eidx)];
        const s = ex && ex.sets[Number(tEl.dataset.sidx)];
        if (s) s[tEl.dataset.wkInput] = Number(tEl.value) || 0;
      } else if (tEl.id === 'friend-code-in') {
        ui.friendCodeInput = tEl.value;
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
          if (target === 'calorie') ui.caloriePhotoPreview = dataUrl;
          else ui.journalPhotoPreview = dataUrl;
          render();
          showToast(isZh() ? '相片已壓縮並載入' : 'Photo compressed & ready');
        }).catch(() => {
          showToast(isZh() ? '相片處理失敗或檔案過大' : 'Photo could not be processed');
        });
      } else if (tEl.dataset.importJson !== undefined && tEl.files && tEl.files[0]) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            if (!parsed || typeof parsed !== 'object' || !('totalXp' in parsed)) throw new Error('Invalid');
            state = deepMerge(createEmptyState(), parsed);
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

  function init() {
    state = loadState();
    evaluateHardModeMissedDays();
    setupDelegatedEvents();
    ensureTicker();
    render();
    updateAppBadge();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { updateAppBadge(); syncWakeLock(); } });
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
