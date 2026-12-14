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
    // Core & Legacy 8 IDs preserved
    { id: 'q_morning', titleZh: '準時起床並飲一杯溫水', titleEn: 'Wake on target & hydrate', stat: 'discipline', difficulty: 'easy', xp: 20, statXp: 16, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'core' },
    { id: 'q_workout', titleZh: '完成 25 分鐘體能訓練', titleEn: 'Train for 25 minutes', stat: 'strength', difficulty: 'medium', xp: 40, statXp: 28, target: 25, step: 5, unitZh: '分鐘', unitEn: 'min', tag: 'fitness' },
    { id: 'q_focus', titleZh: '完成 1 節 25 分鐘無干擾專注', titleEn: 'One 25-min focus block, no phone', stat: 'focus', difficulty: 'medium', xp: 35, statXp: 24, target: 25, step: 5, unitZh: '分鐘', unitEn: 'min', tag: 'focus' },
    { id: 'q_reading', titleZh: '閱讀 15 頁書', titleEn: 'Read 15 pages', stat: 'wisdom', difficulty: 'medium', xp: 30, statXp: 22, target: 15, step: 5, unitZh: '頁', unitEn: 'pages', tag: 'reading' },
    { id: 'q_detox', titleZh: '睡前 45 分鐘唔睇手機', titleEn: 'Screen detox 45m before bed', stat: 'discipline', difficulty: 'medium', xp: 30, statXp: 20, target: 45, step: 15, unitZh: '分鐘', unitEn: 'min', tag: 'screen' },
    { id: 'q_journal', titleZh: '寫一篇今日日記', titleEn: 'Write daily reflection journal', stat: 'confidence', difficulty: 'medium', xp: 30, statXp: 22, target: 1, step: 1, unitZh: '篇', unitEn: 'entry', tag: 'journal' },
    { id: 'q_posture', titleZh: '完成一件拖延事項＋整理桌面', titleEn: 'Clear 1 avoided task & reset desk', stat: 'confidence', difficulty: 'medium', xp: 35, statXp: 24, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'confidence' },
    { id: 'q_walk', titleZh: '行 7,000 步', titleEn: 'Walk 7,000 steps', stat: 'strength', difficulty: 'medium', xp: 30, statXp: 20, target: 7000, step: 1000, unitZh: '步', unitEn: 'steps', tag: 'steps' },
    // Strength (+5 = 7 total)
    { id: 'q_pushups', titleZh: '做 20 下掌上壓', titleEn: 'Do 20 push-ups', stat: 'strength', difficulty: 'medium', xp: 30, statXp: 22, target: 20, step: 5, unitZh: '下', unitEn: 'reps', tag: 'pushup' },
    { id: 'q_squats', titleZh: '做 30 下深蹲', titleEn: 'Hit daily bodyweight squats', stat: 'strength', difficulty: 'easy', xp: 20, statXp: 16, target: 30, step: 10, unitZh: '下', unitEn: 'reps', tag: 'pushup' },
    { id: 'q_run', titleZh: '跑 3 公里', titleEn: 'Run 3 km', stat: 'strength', difficulty: 'hard', xp: 60, statXp: 42, target: 3, step: 1, unitZh: '公里', unitEn: 'km', tag: 'run' },
    { id: 'q_stretch', titleZh: '全身拉伸與活動度放鬆', titleEn: 'Full-body mobility stretch', stat: 'strength', difficulty: 'easy', xp: 15, statXp: 12, target: 10, step: 5, unitZh: '分鐘', unitEn: 'min', tag: 'stretch' },
    { id: 'q_hiit', titleZh: '高強度間歇燃脂訓練', titleEn: 'HIIT conditioning session', stat: 'strength', difficulty: 'hard', xp: 55, statXp: 38, target: 20, step: 5, unitZh: '分鐘', unitEn: 'min', tag: 'fitness' },
    // Discipline (+5 = 7 total)
    { id: 'q_water', titleZh: '飲 8 杯水', titleEn: 'Drink 8 cups of water', stat: 'discipline', difficulty: 'easy', xp: 15, statXp: 12, target: 8, step: 1, unitZh: '杯', unitEn: 'cups', tag: 'water' },
    { id: 'q_bedtime', titleZh: '目標時間前上床就寢', titleEn: 'In bed before target time', stat: 'discipline', difficulty: 'medium', xp: 35, statXp: 24, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'core' },
    { id: 'q_no_sugar', titleZh: '全日零含糖飲品與垃圾零食', titleEn: 'Zero sugary drinks & junk snacks', stat: 'discipline', difficulty: 'medium', xp: 35, statXp: 25, target: 1, step: 1, unitZh: '日', unitEn: 'day', tag: 'diet' },
    { id: 'q_cold_shower', titleZh: '冷水浴 / 末段冷水沖洗挑戰', titleEn: 'Cold shower finisher', stat: 'discipline', difficulty: 'hard', xp: 50, statXp: 36, target: 3, step: 1, unitZh: '分鐘', unitEn: 'min', tag: 'cold' },
    { id: 'q_clean_meal', titleZh: '記錄均衡高蛋白正餐', titleEn: 'Log balanced protein meals', stat: 'discipline', difficulty: 'easy', xp: 20, statXp: 15, target: 2, step: 1, unitZh: '餐', unitEn: 'meals', tag: 'diet' },
    // Focus (+6 = 7 total)
    { id: 'q_meditation', titleZh: '冥想 10 分鐘', titleEn: 'Meditate for 10 minutes', stat: 'focus', difficulty: 'easy', xp: 20, statXp: 16, target: 10, step: 5, unitZh: '分鐘', unitEn: 'min', tag: 'meditation' },
    { id: 'q_pomo_2', titleZh: '完成雙節番茄鐘衝刺', titleEn: 'Complete 2 Pomodoro cycles', stat: 'focus', difficulty: 'medium', xp: 40, statXp: 28, target: 2, step: 1, unitZh: '節', unitEn: 'blocks', tag: 'focus' },
    { id: 'q_no_phone_am', titleZh: '起床首 30 分鐘不碰社交媒體', titleEn: 'No social feeds first 30m awake', stat: 'focus', difficulty: 'medium', xp: 30, statXp: 22, target: 30, step: 10, unitZh: '分鐘', unitEn: 'min', tag: 'screen' },
    { id: 'q_deep_90', titleZh: '90 分鐘單一任務極限深度工作', titleEn: '90-min single-task deep work', stat: 'focus', difficulty: 'hard', xp: 75, statXp: 50, target: 90, step: 15, unitZh: '分鐘', unitEn: 'min', tag: 'focus' },
    { id: 'q_focus_lock', titleZh: '開啟 Focus Lock 無離開鎖定', titleEn: 'Complete clean Focus Lock timer', stat: 'focus', difficulty: 'hard', xp: 55, statXp: 38, target: 30, step: 10, unitZh: '分鐘', unitEn: 'min', tag: 'focus' },
    { id: 'q_inbox_zero', titleZh: '關閉通知並清理待辦清單', titleEn: 'Silence alerts & clear priority list', stat: 'focus', difficulty: 'easy', xp: 15, statXp: 12, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'focus' },
    // Wisdom (+6 = 7 total)
    { id: 'q_study_block', titleZh: '專心自學 / 複習核心科目', titleEn: 'Focused study / revision block', stat: 'wisdom', difficulty: 'medium', xp: 40, statXp: 28, target: 40, step: 10, unitZh: '分鐘', unitEn: 'min', tag: 'study' },
    { id: 'q_vocab', titleZh: '記憶與複習外語生詞', titleEn: 'Learn & review new vocabulary', stat: 'wisdom', difficulty: 'easy', xp: 15, statXp: 12, target: 15, step: 5, unitZh: '個', unitEn: 'words', tag: 'study' },
    { id: 'q_book_summary', titleZh: '精讀 1 篇書摘並寫關鍵筆記', titleEn: 'Read 1 book summary & note', stat: 'wisdom', difficulty: 'easy', xp: 20, statXp: 16, target: 1, step: 1, unitZh: '篇', unitEn: 'summary', tag: 'reading' },
    { id: 'q_review_notes', titleZh: '整理今日課堂／工作知識筆記', titleEn: 'Review & organize daily notes', stat: 'wisdom', difficulty: 'medium', xp: 25, statXp: 18, target: 15, step: 5, unitZh: '分鐘', unitEn: 'min', tag: 'study' },
    { id: 'q_skill_project', titleZh: '推進個人技術／創作專案練習', titleEn: 'Advance personal skill project', stat: 'wisdom', difficulty: 'hard', xp: 65, statXp: 44, target: 45, step: 15, unitZh: '分鐘', unitEn: 'min', tag: 'study' },
    { id: 'q_deep_read', titleZh: '深度長篇閱讀挑戰', titleEn: 'Deep reading challenge', stat: 'wisdom', difficulty: 'hard', xp: 55, statXp: 38, target: 30, step: 10, unitZh: '頁', unitEn: 'pages', tag: 'reading' },
    // Confidence (+4 = 6 total)
    { id: 'q_gratitude', titleZh: '寫下 3 件今日贏咗或感恩嘅事', titleEn: 'List 3 daily wins or gratitudes', stat: 'confidence', difficulty: 'easy', xp: 15, statXp: 12, target: 3, step: 1, unitZh: '件', unitEn: 'wins', tag: 'journal' },
    { id: 'q_social_hi', titleZh: '主動問候朋友／同學或讚美別人', titleEn: 'Initiate 2 genuine check-ins', stat: 'confidence', difficulty: 'easy', xp: 20, statXp: 16, target: 2, step: 1, unitZh: '次', unitEn: 'chats', tag: 'social' },
    { id: 'q_voice_practice', titleZh: '大聲朗讀或錄音練習表達 5 分鐘', titleEn: '5-min vocal clarity & posture drill', stat: 'confidence', difficulty: 'medium', xp: 30, statXp: 22, target: 5, step: 1, unitZh: '分鐘', unitEn: 'min', tag: 'social' },
    { id: 'q_comfort_zone', titleZh: '跨出舒適圈：完成 1 件高難度社交/公開任務', titleEn: 'Comfort-zone breakthrough action', stat: 'confidence', difficulty: 'hard', xp: 70, statXp: 48, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'social' },
    // v7 expansion (+14 = 48 templates)
    { id: 'q_plank', titleZh: '平板支撐累積秒數', titleEn: 'Accumulate plank hold', stat: 'strength', difficulty: 'medium', xp: 30, statXp: 22, target: 120, step: 30, unitZh: '秒', unitEn: 'sec', tag: 'pushup' },
    { id: 'q_burpees', titleZh: '波比跳燃脂挑戰', titleEn: 'Burpee conditioning reps', stat: 'strength', difficulty: 'hard', xp: 55, statXp: 38, target: 30, step: 10, unitZh: '下', unitEn: 'reps', tag: 'fitness' },
    { id: 'q_stairs', titleZh: '行樓梯代替搭𨋢', titleEn: 'Take stairs instead of lift', stat: 'strength', difficulty: 'easy', xp: 15, statXp: 12, target: 5, step: 1, unitZh: '層', unitEn: 'floors', tag: 'steps' },
    { id: 'q_make_bed', titleZh: '起床即刻整理床鋪', titleEn: 'Make bed right after waking', stat: 'discipline', difficulty: 'easy', xp: 10, statXp: 8, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'core' },
    { id: 'q_plan_tomorrow', titleZh: '睡前寫低明日三大優先事項', titleEn: 'Plan tomorrow top 3 before bed', stat: 'discipline', difficulty: 'easy', xp: 20, statXp: 15, target: 3, step: 1, unitZh: '項', unitEn: 'items', tag: 'journal' },
    { id: 'q_no_spend', titleZh: '全日零衝動消費', titleEn: 'Zero impulse spending day', stat: 'discipline', difficulty: 'medium', xp: 35, statXp: 25, target: 1, step: 1, unitZh: '日', unitEn: 'day', tag: 'diet' },
    { id: 'q_single_task', titleZh: '單一任務清單：逐項完成唔跳項', titleEn: 'Single-task list without switching', stat: 'focus', difficulty: 'medium', xp: 35, statXp: 24, target: 5, step: 1, unitZh: '項', unitEn: 'items', tag: 'focus' },
    { id: 'q_breath_reset', titleZh: '專注前箱式呼吸重置', titleEn: 'Box-breathing reset before work', stat: 'focus', difficulty: 'easy', xp: 15, statXp: 12, target: 4, step: 1, unitZh: '輪', unitEn: 'rounds', tag: 'meditation' },
    { id: 'q_teach_back', titleZh: '將今日學到嘅嘢講俾人聽', titleEn: 'Teach back one thing learned', stat: 'wisdom', difficulty: 'medium', xp: 35, statXp: 25, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'study' },
    { id: 'q_math_drill', titleZh: '心算／邏輯題訓練', titleEn: 'Mental math & logic drills', stat: 'wisdom', difficulty: 'easy', xp: 20, statXp: 15, target: 20, step: 5, unitZh: '題', unitEn: 'problems', tag: 'study' },
    { id: 'q_podcast', titleZh: '聽一集知識型 Podcast 並記重點', titleEn: 'Knowledge podcast + key notes', stat: 'wisdom', difficulty: 'easy', xp: 20, statXp: 15, target: 1, step: 1, unitZh: '集', unitEn: 'episode', tag: 'reading' },
    { id: 'q_eye_contact', titleZh: '對話時保持眼神接觸練習', titleEn: 'Eye-contact conversation practice', stat: 'confidence', difficulty: 'easy', xp: 20, statXp: 15, target: 3, step: 1, unitZh: '次', unitEn: 'chats', tag: 'social' },
    { id: 'q_help_someone', titleZh: '主動幫一個人解決小問題', titleEn: 'Help someone with one thing', stat: 'confidence', difficulty: 'easy', xp: 25, statXp: 18, target: 1, step: 1, unitZh: '次', unitEn: 'done', tag: 'social' },
    { id: 'q_mirror_talk', titleZh: '對鏡練習自我介紹／演講', titleEn: 'Mirror talk & presentation drill', stat: 'confidence', difficulty: 'medium', xp: 30, statXp: 22, target: 5, step: 1, unitZh: '分鐘', unitEn: 'min', tag: 'social' }
  ];

  const BOSSES = [
    {
      id: 'boss_7', unlockDay: 1, nameZh: '拖延哨兵 Drift Sentinel', nameEn: 'Drift Sentinel',
      maxHp: 280, rewardXp: 60, rewardStat: 'discipline', rewardGearId: 'gear_obsidian_ring', rewardCardId: 'c_leg_d',
      loreZh: '第 1 日守門試煉：阻擋你踏出第一步嘅惰性陰影。', loreEn: 'Day 1 gatekeeper feeding on hesitation and delayed starts.',
      phases: [
        { minPct: 66, nameZh: '怠惰結界', nameEn: 'Idle Veil' },
        { minPct: 31, nameZh: '雜念突襲', nameEn: 'Restless Surge' },
        { minPct: 0, nameZh: '破曉決戰', nameEn: 'Dawn Stand' }
      ]
    },
    {
      id: 'boss_1', unlockDay: 7, nameZh: '懶散迷霧 Sloth Mist', nameEn: 'Sloth Mist',
      maxHp: 300, rewardXp: 80, rewardStat: 'confidence', rewardCardId: 'c_s_pack1',
      loreZh: '第一週最大的阻礙：拖延與「明天再開始」。', loreEn: 'Week 1 guardian of procrastination and excuses.',
      phases: [
        { minPct: 66, nameZh: '拖延迷陣', nameEn: 'Excuse Fog' },
        { minPct: 31, nameZh: '藉口狂潮', nameEn: 'Delay Tempest' },
        { minPct: 0, nameZh: '霧散時刻', nameEn: 'Final Clearing' }
      ]
    },
    {
      id: 'boss_2', unlockDay: 14, nameZh: '碎片幽靈 Scroll Wraith', nameEn: 'Scroll Wraith',
      maxHp: 550, rewardXp: 120, rewardStat: 'focus', rewardCardId: 'c_s_pack2',
      loreZh: '用無限短片吞噬你專注力的數碼幽靈。', loreEn: 'Feeds on fragmented attention and endless feeds.',
      phases: [
        { minPct: 66, nameZh: '紅點幻象', nameEn: 'Ping Mirage' },
        { minPct: 31, nameZh: '無限瀑布流', nameEn: 'Infinite Feed' },
        { minPct: 0, nameZh: '斷網封印', nameEn: 'Signal Sever' }
      ]
    },
    {
      id: 'boss_3', unlockDay: 28, nameZh: '倦怠巨像 Burnout Golem', nameEn: 'Burnout Golem',
      maxHp: 900, rewardXp: 180, rewardStat: 'strength',
      loreZh: '第 28 日的撞牆期，唯有節奏與恢復能擊破。', loreEn: 'Mid-journey wall tested by recovery and steady rhythm.',
      phases: [
        { minPct: 66, nameZh: '沉重石甲', nameEn: 'Heavy Shell' },
        { minPct: 31, nameZh: '疲勞震盪', nameEn: 'Fatigue Quake' },
        { minPct: 0, nameZh: '核心裂解', nameEn: 'Core Fracture' }
      ]
    },
    {
      id: 'boss_4', unlockDay: 42, nameZh: '自我懷疑 Shadow Doubt', nameEn: 'Shadow Doubt',
      maxHp: 1300, rewardXp: 240, rewardStat: 'confidence',
      loreZh: '低聲問你「堅持下去有意義嗎」的內心幻影。', loreEn: 'Whispers whether consistency really matters.',
      phases: [
        { minPct: 66, nameZh: '低語干擾', nameEn: 'Quiet Whisper' },
        { minPct: 31, nameZh: '記憶否定', nameEn: 'Mirrored Doubt' },
        { minPct: 0, nameZh: '自我確信', nameEn: 'Unshaken Will' }
      ]
    },
    {
      id: 'boss_5', unlockDay: 56, nameZh: '鬆懈領主 Comfort Lord', nameEn: 'Comfort Lord',
      maxHp: 1750, rewardXp: 320, rewardStat: 'discipline',
      loreZh: '接近終點前最危險的安逸陷阱。', loreEn: 'The final temptation to coast before Day 66.',
      phases: [
        { minPct: 66, nameZh: '安逸王座', nameEn: 'Velvet Trap' },
        { minPct: 31, nameZh: '半途誘惑', nameEn: 'Early Victory' },
        { minPct: 0, nameZh: '紀律審判', nameEn: 'Iron Verdict' }
      ]
    },
    {
      id: 'boss_6', unlockDay: 66, nameZh: '舊我殘響 Past Echo', nameEn: 'Past Echo',
      maxHp: 2400, rewardXp: 500, rewardStat: 'wisdom', rewardCardId: 'c_leg_w',
      loreZh: '66 日終極試煉：徹底告別舊習慣循環。', loreEn: 'Day 66 final trial: break the old loop for good.',
      phases: [
        { minPct: 66, nameZh: '慣性迴圈', nameEn: 'Old Loop' },
        { minPct: 31, nameZh: '宿命回響', nameEn: 'Echoing Habit' },
        { minPct: 0, nameZh: '新生蛻變', nameEn: 'Rebirth Strike' }
      ]
    },
    {
      id: 'boss_8', unlockDay: 66, nameZh: '虛無終焉 Void Sovereign', nameEn: 'Void Sovereign',
      maxHp: 3200, rewardXp: 700, rewardStat: 'confidence', rewardCardId: 'c_leg_c',
      loreZh: '傳說級最終挑戰：唯有 66 日全能覺醒者能擊碎。', loreEn: 'Apex post-66 trial for fully awakened challengers.',
      phases: [
        { minPct: 66, nameZh: '虛空領域', nameEn: 'Void Domain' },
        { minPct: 31, nameZh: '秩序崩解', nameEn: 'Abyssal Pulse' },
        { minPct: 0, nameZh: '破曉審判', nameEn: 'Solar Rupture' }
      ]
    }
  ];

  const GEAR_ITEMS = [
    {
      id: 'gear_headband', slot: 'Head', nameZh: '破曉頭帶', nameEn: 'Dawn Headband',
      reqType: 'level', reqVal: 1, reqDescZh: 'Lv.1 解鎖', reqDescEn: 'Unlock Lv.1',
      bonus: '+10% XP · +15% Focus', effectZh: '全任務 +10% XP · Focus 屬性 +15%', effectEn: '+10% All Quest XP · +15% Focus XP',
      effect: { allXpPct: 10, statXpPct: { focus: 15 } }
    },
    {
      id: 'gear_wrist', slot: 'Wrist', nameZh: '自律護腕', nameEn: 'Iron Wristwrap',
      reqType: 'streak', reqVal: 3, reqDescZh: '3 日連勝解鎖', reqDescEn: '3-Day Streak',
      bonus: '-40% 跳過罰扣 · +15% DIS', effectZh: '跳過懲罰 -40% · Discipline +15%', effectEn: '-40% Skip Penalty · +15% Discipline XP',
      effect: { skipPenaltyRedPct: 40, statXpPct: { discipline: 15 } }
    },
    {
      id: 'gear_obsidian_ring', slot: 'Ring', nameZh: '黑曜破敵戒', nameEn: 'Obsidian Boss Ring',
      reqType: 'bosses', reqVal: 1, reqDescZh: '擊敗 1 隻 Boss', reqDescEn: 'Defeat 1 Boss',
      bonus: '+20% Boss 傷 · -25% 罰扣', effectZh: 'Boss 傷害 +20% · 跳過懲罰 -25%', effectEn: '+20% Boss DMG · -25% Skip Penalty',
      effect: { bossDmgPct: 20, skipPenaltyRedPct: 25 }
    },
    {
      id: 'gear_chrono_lens', slot: 'Lens', nameZh: '時序鏡片', nameEn: 'Chrono Focus Lens',
      reqType: 'focus', reqVal: 2, reqDescZh: '2 次專注/書摘', reqDescEn: '2 Focus/Book Logs',
      bonus: '+20% 專注書摘 · +15% WIS', effectZh: '番茄鐘/書摘/Lock +20% XP · Wisdom +15%', effectEn: '+20% Focus & Book XP · +15% Wisdom XP',
      effect: { focusToolXpPct: 20, statXpPct: { wisdom: 15 } }
    },
    {
      id: 'gear_cloak', slot: 'Cloak', nameZh: '專注斗篷', nameEn: 'Deep Focus Cloak',
      reqType: 'xp', reqVal: 350, reqDescZh: '350 XP 解鎖', reqDescEn: '350 Total XP',
      bonus: '+25% 專注工具 · +15% FOC', effectZh: '專注工具 +25% XP · Focus +15%', effectEn: '+25% Focus Tools XP · +15% Focus XP',
      effect: { focusToolXpPct: 25, statXpPct: { focus: 15 } }
    },
    {
      id: 'gear_boots', slot: 'Boots', nameZh: '行者戰靴', nameEn: 'Stride Boots',
      reqType: 'workouts', reqVal: 2, reqDescZh: '完成 2 次訓練', reqDescEn: '2 Workouts',
      bonus: '+20% 訓練 XP · +15% STR', effectZh: '訓練結算 +20% XP · Strength +15%', effectEn: '+20% Workout XP · +15% Strength XP',
      effect: { workoutXpPct: 20, statXpPct: { strength: 15 } }
    },
    {
      id: 'gear_tome', slot: 'Relic', nameZh: '沉思典籍', nameEn: 'Reflector Tome',
      reqType: 'journals', reqVal: 3, reqDescZh: '3 篇日記解鎖', reqDescEn: '3 Journal Entries',
      bonus: '+20% WIS · +15% Boss 傷', effectZh: 'Wisdom +20% XP · Boss 傷害 +15%', effectEn: '+20% Wisdom XP · +15% Boss DMG',
      effect: { statXpPct: { wisdom: 20 }, bossDmgPct: 15 }
    },
    {
      id: 'gear_gauntlet', slot: 'Hands', nameZh: '鍛造拳套', nameEn: 'Forge Gauntlets',
      reqType: 'workouts', reqVal: 6, reqDescZh: '完成 6 次訓練', reqDescEn: '6 Workouts',
      bonus: '+25% Boss 傷 · +20% STR', effectZh: 'Boss 傷害 +25% · Strength +20%', effectEn: '+25% Boss DMG · +20% Strength XP',
      effect: { bossDmgPct: 25, statXpPct: { strength: 20 } }
    },
    {
      id: 'gear_crown', slot: 'Crown', nameZh: '破關冠冕', nameEn: 'Slayer Crest',
      reqType: 'bosses', reqVal: 2, reqDescZh: '擊敗 2 隻 Boss', reqDescEn: 'Defeat 2 Bosses',
      bonus: '+40% 完美日 · +20% CON', effectZh: '完美一日獎勵 +40% · Confidence +20%', effectEn: '+40% Perfect Day Bonus · +20% Confidence XP',
      effect: { perfectDayBonusPct: 40, statXpPct: { confidence: 20 } }
    },
    {
      id: 'gear_sunrise', slot: 'Aura', nameZh: '66日破曉光環', nameEn: 'Day 66 Sunrise Aura',
      reqType: 'streak', reqVal: 21, reqDescZh: '21 日連勝解鎖', reqDescEn: '21-Day Streak',
      bonus: '+15% XP · 連勝護盾', effectZh: '全任務 +15% XP · 連勝護盾 (擋1日斷簽) · +20% 完美日', effectEn: '+15% All XP · Streak Shield (1 gap) · +20% Perfect Day',
      effect: { allXpPct: 15, streakShield: 1, perfectDayBonusPct: 20 }
    }
  ];

  const ACHIEVEMENTS = [
    { id: 'ach_first', titleZh: '第一步 First Step', titleEn: 'First Step', descZh: '完成第 1 個每日任務', descEn: 'Complete your first quest', rewardXp: 15 },
    { id: 'ach_streak3', titleZh: '三日火花 3-Day Spark', titleEn: '3-Day Spark', descZh: '達成 3 日連勝', descEn: 'Reach a 3-day streak', rewardXp: 25 },
    { id: 'ach_streak7', titleZh: '七日不滅 Weekly Flame', titleEn: 'Weekly Flame', descZh: '達成 7 日連勝', descEn: 'Reach a 7-day streak', rewardXp: 40 },
    { id: 'ach_perfect', titleZh: '完美一日 Perfect Day', titleEn: 'Perfect Day', descZh: '單日完成所有任務', descEn: 'Clear all quests in a day', rewardXp: 35 },
    { id: 'ach_lv5', titleZh: '五級覺醒 Level 5', titleEn: 'Level 5 Awakened', descZh: '角色達到 Lv.5', descEn: 'Reach character Level 5', rewardXp: 35 },
    { id: 'ach_workout', titleZh: '鐵血訓練 Iron Session', titleEn: 'Iron Session', descZh: '完成 1 次正式訓練紀錄', descEn: 'Complete 1 workout session', rewardXp: 20 },
    { id: 'ach_journal', titleZh: '自我對話 Chronicler', titleEn: 'Chronicler', descZh: '寫下 3 篇覆盤日記', descEn: 'Write 3 journal entries', rewardXp: 30 },
    { id: 'ach_cards', titleZh: '卡牌收藏家 Collector', titleEn: 'Card Collector', descZh: '收集至少 5 張勵志卡牌', descEn: 'Collect 5 motivational cards', rewardXp: 25 },
    { id: 'ach_focus', titleZh: '深度心流 Deep Flow', titleEn: 'Deep Flow', descZh: '完成 2 次番茄鐘或專注鎖定', descEn: 'Finish 2 Focus/Lock sessions', rewardXp: 25 },
    { id: 'ach_boss', titleZh: '初試屠魔 Boss Slayer', titleEn: 'Boss Slayer', descZh: '擊敗第 1 隻心魔 Boss', descEn: 'Defeat your first Boss', rewardXp: 45 },
    { id: 'ach_book', titleZh: '開卷有益 Bookworm', titleEn: 'Bookworm', descZh: '閱讀 3 本精選書摘', descEn: 'Read 3 book summaries', rewardXp: 30 },
    { id: 'ach_day21', titleZh: '習慣成形 Day 21', titleEn: 'Day 21 Habit', descZh: '累積 21 日有達標紀錄', descEn: 'Log 21 qualifying days', rewardXp: 60 },
    { id: 'ach_quests10', titleZh: '十戰突破 Tenfold', titleEn: 'Tenfold Clear', descZh: '累計完成 10 個每日任務', descEn: 'Complete 10 total quests', rewardXp: 25 },
    { id: 'ach_quests50', titleZh: '五十征程 Half-Century', titleEn: 'Half-Century', descZh: '累計完成 50 個每日任務', descEn: 'Complete 50 total quests', rewardXp: 55 },
    { id: 'ach_quests100', titleZh: '百煉成鋼 Centurion', titleEn: 'Centurion', descZh: '累計完成 100 個每日任務', descEn: 'Complete 100 total quests', rewardXp: 90 },
    { id: 'ach_streak14', titleZh: '雙週秩序 Fortnight', titleEn: 'Fortnight Lock', descZh: '達成 14 日連勝', descEn: 'Reach a 14-day streak', rewardXp: 55 },
    { id: 'ach_streak30', titleZh: '月輪不息 30-Day Core', titleEn: '30-Day Core', descZh: '達成 30 日連勝', descEn: 'Reach a 30-day streak', rewardXp: 100 },
    { id: 'ach_lv10', titleZh: '十級破界 Level 10', titleEn: 'Level 10 Ascent', descZh: '角色達到 Lv.10', descEn: 'Reach character Level 10', rewardXp: 65 },
    { id: 'ach_lv20', titleZh: '廿級宗師 Level 20', titleEn: 'Level 20 Paragon', descZh: '角色達到 Lv.20', descEn: 'Reach character Level 20', rewardXp: 120 },
    { id: 'ach_boss3', titleZh: '三魔討伐 Triple Purge', titleEn: 'Triple Purge', descZh: '擊敗至少 3 隻心魔 Boss', descEn: 'Defeat 3 Shadow Bosses', rewardXp: 85 },
    { id: 'ach_gear3', titleZh: '武裝整備 Armorer', titleEn: 'Gear Collector', descZh: '解鎖至少 3 件進度裝備', descEn: 'Unlock 3 pieces of gear', rewardXp: 35 },
    { id: 'ach_workout5', titleZh: '重塑體魄 Iron Habit', titleEn: 'Iron Habit', descZh: '完成 5 次訓練紀錄', descEn: 'Complete 5 workout sessions', rewardXp: 45 },
    { id: 'ach_book8', titleZh: '博覽群書 Archivist', titleEn: 'Knowledge Seeker', descZh: '閱讀 8 本精選書摘', descEn: 'Read 8 book summaries', rewardXp: 55 },
    { id: 'ach_cards15', titleZh: '星圖構築 Deck Builder', titleEn: 'Deck Builder', descZh: '收集至少 15 張勵志卡牌', descEn: 'Collect 15 motivational cards', rewardXp: 50 },
    { id: 'ach_cards30', titleZh: '傳說藏家 Grand Curator', titleEn: 'Grand Curator', descZh: '收集至少 30 張勵志卡牌', descEn: 'Collect 30 motivational cards', rewardXp: 85 },
    { id: 'ach_perfect3', titleZh: '三日完美 Triad Perfect', titleEn: 'Triad Perfect', descZh: '累積 3 日獲得 Perfect Day', descEn: 'Achieve 3 Perfect Days', rewardXp: 50 },
    { id: 'ach_quests250', titleZh: '二百五十試煉 Marathoner', titleEn: 'Quest Marathoner', descZh: '累計完成 250 個每日任務', descEn: 'Complete 250 total quests', rewardXp: 120 },
    { id: 'ach_perfect7', titleZh: '七日全清 Flawless Week', titleEn: 'Flawless Seven', descZh: '累積 7 日獲得 Perfect Day', descEn: 'Achieve 7 Perfect Days', rewardXp: 75 },
    { id: 'ach_day33', titleZh: '中段半程 Halfway Crest', titleEn: 'Day 33 Halfway', descZh: '累積 33 日達標紀錄', descEn: 'Log 33 qualifying days', rewardXp: 80 },
    { id: 'ach_day47', titleZh: '七成誓約 70% Qualifier', titleEn: '70% Covenant', descZh: '累積 47 日達標（達成 70% 挑戰門檻）', descEn: 'Log 47 qualifying days (70% goal)', rewardXp: 120 },
    { id: 'ach_day66', titleZh: '六十六日重生 Reborn', titleEn: 'Day 66 Reborn', descZh: '累積 66 日完整達標紀錄', descEn: 'Log 66 qualifying days', rewardXp: 200 },
    { id: 'ach_early_bird', titleZh: '破曉先行 Dawn Runner', titleEn: 'Early Bird', descZh: '於上午 9 時前完成 3 項每日任務', descEn: 'Complete 3 quests before 9:00 AM', rewardXp: 35 },
    { id: 'ach_boss8', titleZh: '八魔全破 Void Vanquisher', titleEn: 'Void Vanquisher', descZh: '擊敗全部 8 隻心魔 Boss', descEn: 'Defeat all 8 Shadow Bosses', rewardXp: 180 },
    { id: 'ach_gear_equip', titleZh: '全副武裝 Battle Ready', titleEn: 'Battle Ready', descZh: '同時裝備至少 2 件有效裝備', descEn: 'Equip at least 2 gear pieces', rewardXp: 30 },
    { id: 'ach_gear8', titleZh: '神裝圖鑑 Armory Master', titleEn: 'Armory Master', descZh: '解鎖至少 8 件裝備', descEn: 'Unlock 8 gear items', rewardXp: 90 },
    { id: 'ach_workout15', titleZh: '百戰肌魂 Athletic Core', titleEn: 'Athletic Core', descZh: '完成 15 次訓練紀錄', descEn: 'Complete 15 workout sessions', rewardXp: 80 },
    { id: 'ach_book15', titleZh: '智識燈塔 Grand Scholar', titleEn: 'Grand Scholar', descZh: '閱讀 15 本精選書摘', descEn: 'Read 15 book summaries', rewardXp: 95 },
    { id: 'ach_card_legend', titleZh: '神話入手 Mythic Pull', titleEn: 'Mythic Pull', descZh: '收集至少 1 張 Legendary 傳說卡牌', descEn: 'Collect 1 Legendary card', rewardXp: 65 },
    { id: 'ach_journal10', titleZh: '十日內觀 Deep Journal', titleEn: 'Deep Journal', descZh: '寫下 10 篇覆盤日記', descEn: 'Write 10 journal entries', rewardXp: 55 },
    { id: 'ach_focus10', titleZh: '絕對領域 Flow Master', titleEn: 'Flow Master', descZh: '完成 10 次番茄鐘或專注鎖定', descEn: 'Complete 10 Focus/Lock sessions', rewardXp: 65 },
    { id: 'ach_meditate1', titleZh: '靜心初息 First Breath', titleEn: 'First Stillness', descZh: '完成 1 次引導冥想呼吸', descEn: 'Complete 1 meditation session', rewardXp: 20 },
    { id: 'ach_meditate10', titleZh: '止水禪心 Zen Anchor', titleEn: 'Zen Anchor', descZh: '完成 10 次引導冥想呼吸', descEn: 'Complete 10 meditation sessions', rewardXp: 70 },
    { id: 'ach_calorie5', titleZh: '熱量覺察 Macro Tracker', titleEn: 'Macro Tracker', descZh: '記錄 5 筆飲食熱量', descEn: 'Log 5 calorie meal entries', rewardXp: 25 },
    { id: 'ach_checkin5', titleZh: '狀態校準 Pulse Keeper', titleEn: 'Pulse Keeper', descZh: '完成 5 日身心狀態 Check-in', descEn: 'Submit 5 daily check-ins', rewardXp: 35 },
    { id: 'ach_stat60', titleZh: '專精領域 Stat 60+', titleEn: 'Stat 60 Specialist', descZh: '任一維度評分達到 60', descEn: 'Reach 60 rating in any stat', rewardXp: 50 },
    { id: 'ach_stat80', titleZh: '宗師領域 Stat 80+', titleEn: 'Stat 80 Prodigy', descZh: '任一維度評分達到 80', descEn: 'Reach 80 rating in any stat', rewardXp: 110 },
    { id: 'ach_league_gold', titleZh: '黃金賽季 Golden Tier', titleEn: 'Golden Tier', descZh: '累積 1000 XP 晉升黃金聯賽', descEn: 'Reach 1,000 XP (Gold League)', rewardXp: 60 },
    { id: 'ach_duel_win', titleZh: '決鬥勝者 Duel Victor', titleEn: 'Duel Victor', descZh: '完成或勝出 1 場朋友挑戰並領獎', descEn: 'Claim 1 completed friend challenge', rewardXp: 60 },
    { id: 'ach_sync_social', titleZh: '同伴連線 Linked Ally', titleEn: 'Linked Ally', descZh: '使用過好友碼 / 挑戰碼 / 同步碼互動', descEn: 'Use invite, nudge, challenge, or sync code', rewardXp: 25 },
    { id: 'ach_hardmode3', titleZh: '鐵血三日 Hard Mode III', titleEn: 'Hard Mode III', descZh: '在 Hard Mode 下完成 3 日達標', descEn: 'Log 3 qualifying days in Hard Mode', rewardXp: 75 }
  ];

  const LEAGUES = [
    { id: 'bronze', nameZh: '青銅組 Bronze', nameEn: 'Bronze', minXp: 0, color: '#CD7F32', hasSub: true },
    { id: 'silver', nameZh: '白銀組 Silver', nameEn: 'Silver', minXp: 400, color: '#CBD5E1', hasSub: true },
    { id: 'gold', nameZh: '黃金組 Gold', nameEn: 'Gold', minXp: 1000, color: '#E8B84B', hasSub: true },
    { id: 'platinum', nameZh: '白金組 Platinum', nameEn: 'Platinum', minXp: 1900, color: '#67E8F9', hasSub: true },
    { id: 'diamond', nameZh: '鑽石組 Diamond', nameEn: 'Diamond', minXp: 3100, color: '#A78BFA', hasSub: true },
    { id: 'legend', nameZh: '傳奇組 Legend', nameEn: 'Legend', minXp: 4600, color: '#FF6A00', hasSub: false }
  ];

  const LOCAL_RIVALS = [
    { id: 'npc_kai', name: 'Kenji (Local Rival)', classId: 'monk', baseXp: 180, dailyRate: 38 },
    { id: 'npc_wing', name: 'Wing (Local Rival)', classId: 'strategist', baseXp: 320, dailyRate: 52 },
    { id: 'npc_leo', name: 'Leo (Local Rival)', classId: 'vanguard', baseXp: 540, dailyRate: 64 },
    { id: 'npc_chloe', name: 'Chloe (Local Rival)', classId: 'creator', baseXp: 920, dailyRate: 78 },
    { id: 'npc_atlas', name: 'Atlas (Local Rival)', classId: 'scholar', baseXp: 1480, dailyRate: 92 }
  ];

  const SEASON_REWARDS = [
    { id: 'sr_frame_bronze', minXp: 150, type: 'frame', itemKey: 'bronze-ember', titleZh: '青銅烈焰頭像框', titleEn: 'Bronze Ember Frame', descZh: '裝備於頭像與排行榜', descEn: 'Avatar & leaderboard rim', rewardXp: 30, art: './assets-v2/season-badge.jpg' },
    { id: 'sr_title_dawn', minXp: 300, type: 'title', itemKey: 'dawn-walker', titleZh: '稱號：破曉行者', titleEn: 'Title: Dawn Walker', descZh: '顯示於個人檔案與排行榜', descEn: 'Displayed on Profile & Board', rewardXp: 40, art: './assets-v2/achievement-sunrise.jpg' },
    { id: 'sr_wp_cyber', minXp: 500, type: 'wallpaper', itemKey: 'night-city', titleZh: '壁紙：霓虹夜城', titleEn: 'Wallpaper: Night City', descZh: '套用到主頁頂卡與每日卡牌', descEn: 'Applies to Home hero & Tarot', rewardXp: 50, art: './assets-v2/hero-night-city.jpg' },
    { id: 'sr_pack_silver', minXp: 750, type: 'cardpack', itemKey: 'pack-2', packCount: 2, titleZh: '白銀卡牌包 (+2張)', titleEn: 'Silver Card Pack (+2)', descZh: '隨機解鎖 2 張勵志卡牌', descEn: 'Unlocks 2 collectible cards', rewardXp: 60, art: './assets-v2/achievement-wisdom-book.jpg' },
    { id: 'sr_frame_gold', minXp: 1000, type: 'frame', itemKey: 'gold-crown', titleZh: '黃金榮耀頭像框', titleEn: 'Gold Crown Frame', descZh: '雙層金色冠軍光環邊框', descEn: 'Double gold champion rim', rewardXp: 80, art: './assets-v2/achievement-season-trophy.jpg' },
    { id: 'sr_pack_gold', minXp: 1200, type: 'cardpack', itemKey: 'pack-gold-2', packCount: 2, titleZh: '黃金秘藏卡包 (+2張)', titleEn: 'Gold Vault Pack (+2)', descZh: '解鎖 2 張高稀有度卡牌', descEn: 'Unlocks 2 high-tier cards', rewardXp: 75, art: './assets-v2/season-gold.jpg' },
    { id: 'sr_wp_rogue', minXp: 1400, type: 'wallpaper', itemKey: 'rogue-ember', titleZh: '壁紙：烈焰行者', titleEn: 'Wallpaper: Rogue Ember', descZh: '套用到主頁頂卡與每日卡牌', descEn: 'Applies to Home hero & Tarot', rewardXp: 100, art: './assets-v2/insight-rogue-hero.jpg' },
    { id: 'sr_title_iron', minXp: 1900, type: 'title', itemKey: 'iron-master', titleZh: '稱號：鐵血自律大師', titleEn: 'Title: Iron Master', descZh: '白金級專屬進階稱號', descEn: 'Platinum-tier elite title', rewardXp: 120, art: './assets-v2/achievement-boss-sword.jpg' },
    { id: 'sr_frame_platinum', minXp: 2400, type: 'frame', itemKey: 'platinum-pulse', titleZh: '白金星脈頭像框', titleEn: 'Platinum Pulse Frame', descZh: '冰藍星光脈衝高階邊框', descEn: 'Crisp Platinum aura rim', rewardXp: 135, art: './assets-v2/rating-side-character.jpg' },
    { id: 'sr_wp_sanctuary', minXp: 2750, type: 'wallpaper', itemKey: 'zen-sanctuary', titleZh: '壁紙：靜心聖殿', titleEn: 'Wallpaper: Zen Sanctuary', descZh: '冥想靜心主題背景套用', descEn: 'Meditation sanctuary backdrop', rewardXp: 150, art: './assets-v2/meditation.jpg' },
    { id: 'sr_frame_legend', minXp: 3100, type: 'frame', itemKey: 'diamond-aura', titleZh: '鑽石傳奇光環框', titleEn: 'Diamond Aura Frame', descZh: '紫金流光頂級頭像框', descEn: 'Prismatic Diamond rim', rewardXp: 180, art: './assets-v2/character-male.jpg' },
    { id: 'sr_pack_diamond', minXp: 3600, type: 'cardpack', itemKey: 'pack-diamond-3', packCount: 3, titleZh: '鑽石典藏卡包 (+3張)', titleEn: 'Diamond Archive Pack (+3)', descZh: '解鎖 3 張精選勵志卡牌', descEn: 'Unlocks 3 collectible cards', rewardXp: 200, art: './assets-v2/character-female.jpg' },
    { id: 'sr_title_sovereign', minXp: 4600, type: 'title', itemKey: 'legend-sovereign', titleZh: '稱號：傳奇破曉主宰', titleEn: 'Title: Legend Sovereign', descZh: 'Legend 聯賽專屬最高榮譽稱號', descEn: 'Exclusive Legend Tier title', rewardXp: 240, art: './assets-v2/boss.jpg' },
    { id: 'sr_frame_solar_legend', minXp: 5200, type: 'frame', itemKey: 'solar-legend', titleZh: '傳奇熾陽至尊框', titleEn: 'Solar Legend Frame', descZh: '傳奇金焰雙環至尊頭像框', descEn: 'Legend Tier solar flame rim', rewardXp: 300, art: './assets-v2/hero-night-city.jpg' }
  ];

  const EXERCISES = [
    // Chest (7)
    { id: 'ex_pushup', nameZh: '標準掌上壓 Push-up', nameEn: 'Push-up', muscle: 'chest', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 12, weight: 0, cueZh: '核心收緊，胸口貼近地面再推起。', cueEn: 'Brace core, lower chest near floor, press cleanly.', stepsZh: ['雙手略寬於肩，肩胛下沉收緊核心。', '手肘呈約 45 度微向後收，吸氣下放至胸口距地兩指。', '呼氣推起至手肘伸直但唔鎖死。'], stepsEn: ['Hands slightly wider than shoulders, brace core and glutes.', 'Bend elbows at ~45 degrees, lowering chest two fingers above floor.', 'Drive back up evenly without flaring ribs.'] },
    { id: 'ex_incline_pushup', nameZh: '上斜掌上壓 Incline Push-up', nameEn: 'Incline Push-up', muscle: 'chest', equipmentFree: true, equipmentZh: '穩固桌面/椅邊', equipmentEn: 'Bench / Desk', difficulty: 'beginner', sets: 3, reps: 15, weight: 0, cueZh: '雙手撐穩高處，肩胛下沉。', cueEn: 'Hands on elevated surface, keep body straight.', stepsZh: ['雙手撐喺穩固桌邊或長凳，身體成一條直線。', '控制落低胸口貼近支點，避免塌腰。', '順暢推起並維持肩頸放鬆。'], stepsEn: ['Grip a sturdy bench or desk with a straight plank line.', 'Lower chest toward edge with controlled tempo.', 'Press back up smoothly without shrugging.'] },
    { id: 'ex_decline_pushup', nameZh: '下斜掌上壓 Decline Push-up', nameEn: 'Decline Push-up', muscle: 'chest', equipmentFree: true, equipmentZh: '椅子/台階', equipmentEn: 'Bench / Step', difficulty: 'intermediate', sets: 3, reps: 10, weight: 0, cueZh: '雙腳墊高，集中刺激上胸同前三角。', cueEn: 'Feet elevated to target upper chest.', stepsZh: ['雙腳放於椅子或矮台階，雙手與肩同寬撐地。', '收緊腹部同臀部，垂直下放胸口。', '穩定推起保持下背平直。'], stepsEn: ['Elevate feet on bench, hands planted under shoulders.', 'Keep abs tight as chest lowers smoothly.', 'Press strongly through palms to top.'] },
    { id: 'ex_wide_pushup', nameZh: '寬距掌上壓 Wide Push-up', nameEn: 'Wide Push-up', muscle: 'chest', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 12, weight: 0, cueZh: '手距略寬，強化胸大肌拉伸感。', cueEn: 'Wider hand stance to emphasize chest stretch.', stepsZh: ['雙手比標準闊約一個半掌位。', '緩慢下降感受胸肌拉開，再發力夾胸推起。'], stepsEn: ['Set hands slightly wider than shoulder width.', 'Lower with control for a chest stretch, then squeeze up.'] },
    { id: 'ex_bench_db', nameZh: '啞鈴臥推 Dumbbell Press', nameEn: 'Dumbbell Press', muscle: 'chest', equipmentFree: false, equipmentZh: '啞鈴 + 臥推凳', equipmentEn: 'Dumbbells + Bench', difficulty: 'intermediate', sets: 4, reps: 10, weight: 14, cueZh: '肩胛穩定，下放呈 45 度夾角。', cueEn: 'Retract shoulder blades, lower at 45° elbow angle.', stepsZh: ['仰臥踩實地面，肩胛後縮下沉。', '啞鈴落至胸側兩旁，前臂保持垂直地面。', '呼氣向內上方推合但唔相撞。'], stepsEn: ['Plant feet firmly, pinch shoulder blades back.', 'Lower dumbbells to outer chest with vertical forearms.', 'Press upward smoothly over mid-chest.'] },
    { id: 'ex_fly_db', nameZh: '啞鈴飛鳥 Dumbbell Chest Fly', nameEn: 'Dumbbell Chest Fly', muscle: 'chest', equipmentFree: false, equipmentZh: '啞鈴 + 臥推凳', equipmentEn: 'Dumbbells + Bench', difficulty: 'intermediate', sets: 3, reps: 12, weight: 8, cueZh: '手肘微曲固定角度，像抱大樹般打開。', cueEn: 'Soft elbow bend, wide arc stretch.', stepsZh: ['仰臥舉起啞鈴，手肘微彎約 15 度鎖定。', '吸氣慢慢向兩側張開至胸口感到微拉。', '用胸肌夾合回到正上方。'], stepsEn: ['Hold dumbbells over chest with a soft 15° elbow bend.', 'Open arms in a wide arc until chest feels a stretch.', 'Squeeze pecs to bring weights back together.'] },
    { id: 'ex_archer_pushup', nameZh: '射手掌上壓 Archer Push-up', nameEn: 'Archer Push-up', muscle: 'chest', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'advanced', sets: 3, reps: 8, weight: 0, cueZh: '單側重心下壓，另一手伸直輔助。', cueEn: 'Shift load to one arm while extending the other.', stepsZh: ['雙手寬距撐地，重心移向左側彎曲手肘下降。', '右側手臂保持伸直滑出輔助，推起後換邊。'], stepsEn: ['Take a wide stance; bend one arm to lower toward that hand.', 'Keep opposite arm straight for balance, then alternate sides.'] },

    // Back (7)
    { id: 'ex_superman', nameZh: '超人背伸展 Superman Hold', nameEn: 'Superman Hold', muscle: 'back', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 3, reps: 15, weight: 0, cueZh: '夾緊肩胛與臀部，強化下背。', cueEn: 'Squeeze upper back and glutes, lift smoothly.', stepsZh: ['俯臥伸直雙手雙腳，視線望向地面保護頸椎。', '同時輕抬胸口與大腿離地，頂峰停 1-2 秒。'], stepsEn: ['Lie face down, gaze at floor to keep neck neutral.', 'Lift chest and legs gently together, pause 1–2s at top.'] },
    { id: 'ex_snow_angel', nameZh: '俯臥天使劃背 Prone Snow Angel', nameEn: 'Prone Y-T-W Angel', muscle: 'back', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 12, weight: 0, cueZh: '手臂貼近水平劃半圓，激活中下斜方肌。', cueEn: 'Sweep arms overhead to sides to wake mid-back.', stepsZh: ['俯臥微抬上胸，雙手由頭頂呈 Y 字慢掃向臀部兩側。', '全程保持肩膊遠離耳朵。'], stepsEn: ['Hover chest slightly; sweep arms from overhead Y to sides.', 'Keep shoulders depressed away from ears throughout.'] },
    { id: 'ex_inv_row', nameZh: '桌底反向划船 Inverted Row', nameEn: 'Inverted Row', muscle: 'back', equipmentFree: true, equipmentZh: '穩固桌子/低槓', equipmentEn: 'Sturdy Table / Low Bar', difficulty: 'intermediate', sets: 3, reps: 10, weight: 0, cueZh: '身體保持筆直，胸口拉向桌緣。', cueEn: 'Pull chest toward bar with rigid plank body.', stepsZh: ['仰臥於穩固桌下，正手握實邊緣。', '收緊臀腹，發力夾背將胸口拉近桌面，慢放還原。'], stepsEn: ['Lie beneath a sturdy table/bar and grip slightly wider than shoulders.', 'Drive elbows back to bring chest to bar, then lower slowly.'] },
    { id: 'ex_pullup', nameZh: '引體上升 Pull-up', nameEn: 'Pull-up', muscle: 'back', equipmentFree: false, equipmentZh: '單槓 Pull-up Bar', equipmentEn: 'Pull-up Bar', difficulty: 'advanced', sets: 3, reps: 6, weight: 0, cueZh: '胸口拉向單槓，控制下放。', cueEn: 'Drive elbows down, chest toward bar, controlled negative.', stepsZh: ['雙手比肩略寬正握單槓，先沉肩啟動背闊肌。', '手肘向下後方拉至下巴過槓，控制 2 秒落返原位。'], stepsEn: ['Grip bar slightly wider than shoulders and depress scapulae.', 'Pull chest toward bar, then lower with a 2-second control.'] },
    { id: 'ex_chinup', nameZh: '反手引體 Chin-up', nameEn: 'Chin-up', muscle: 'back', equipmentFree: false, equipmentZh: '單槓 Pull-up Bar', equipmentEn: 'Pull-up Bar', difficulty: 'intermediate', sets: 3, reps: 7, weight: 0, cueZh: '掌心向自己，二頭肌與背闊肌協同發力。', cueEn: 'Supinated grip engaging lats and biceps.', stepsZh: ['雙手與肩同寬反手握槓，身體保持微前傾。', '拉起至鎖骨近槓，頂峰夾背 1 秒。'], stepsEn: ['Take shoulder-width underhand grip without swinging.', 'Pull collarbone toward bar and pause briefly at top.'] },
    { id: 'ex_row_db', nameZh: '單臂啞鈴划船 Dumbbell Row', nameEn: 'Dumbbell Row', muscle: 'back', equipmentFree: false, equipmentZh: '啞鈴 + 凳子', equipmentEn: 'Dumbbell + Bench', difficulty: 'beginner', sets: 3, reps: 12, weight: 12, cueZh: '手肘貼近身體拉向髖部。', cueEn: 'Pull elbow toward hip, keep torso square.', stepsZh: ['一手一膝撐穩凳面，背部平直。', '將啞鈴沿弧線拉向腰側褲袋位，勿轉動軀幹。'], stepsEn: ['Brace one hand and knee on bench with a flat spine.', 'Row dumbbell toward hip pocket without twisting torso.'] },
    { id: 'ex_band_pull', nameZh: '彈力帶面拉 Face Pull', nameEn: 'Band Face Pull', muscle: 'back', equipmentFree: false, equipmentZh: '彈力帶 Resistance Band', equipmentEn: 'Resistance Band', difficulty: 'beginner', sets: 3, reps: 15, weight: 0, cueZh: '拉向額頭高度並外旋雙手，改善圓肩。', cueEn: 'Pull toward forehead with external rotation for posture.', stepsZh: ['將彈力帶固定於胸至眼高位置。', '向臉部兩側拉開並保持手肘高於手腕，夾緊後肩。'], stepsEn: ['Anchor band at face height and step back for tension.', 'Pull hands toward ears with elbows high, squeezing rear delts.'] },

    // Legs (8)
    { id: 'ex_squat', nameZh: '徒手深蹲 Bodyweight Squat', nameEn: 'Bodyweight Squat', muscle: 'legs', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 4, reps: 15, weight: 0, cueZh: '膝蓋對齊腳尖，臀部向後坐。', cueEn: 'Sit hips back, track knees over toes.', stepsZh: ['雙腳略寬於肩、腳尖微外展。', '髖膝同時屈曲坐落至大腿平行地面，腳跟發力站起。'], stepsEn: ['Stand shoulder-width, toes turned slightly out.', 'Lower until thighs are parallel, keeping heels planted.'] },
    { id: 'ex_lunge', nameZh: '弓箭步蹲 Reverse Lunge', nameEn: 'Reverse Lunge', muscle: 'legs', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 12, weight: 0, cueZh: '軀幹直立，後膝輕觸近地面。', cueEn: 'Step back cleanly, keep front shin steady.', stepsZh: ['單腳向後退一大步，重心保持於前腳掌及腳跟。', '下蹲至前後膝呈約 90 度，前腳推地起身。'], stepsEn: ['Step back into a split stance with upright torso.', 'Lower until both knees hit ~90°, drive through front heel.'] },
    { id: 'ex_calf', nameZh: '站姿提踵 Calf Raise', nameEn: 'Calf Raise', muscle: 'legs', equipmentFree: true, equipmentZh: '徒手/台階邊緣', equipmentEn: 'Step / Bodyweight', difficulty: 'beginner', sets: 3, reps: 20, weight: 0, cueZh: '頂峰停頓 1 秒再慢落。', cueEn: 'Full ankle extension with a 1-sec top pause.', stepsZh: ['雙腳前掌踩於地面或台階邊。', '踮起至最高點停 1 秒，控制 2 秒落返最低點。'], stepsEn: ['Press onto balls of feet to full height.', 'Pause 1s at peak contraction before lowering slowly.'] },
    { id: 'ex_glute', nameZh: '臀橋 Glute Bridge', nameEn: 'Glute Bridge', muscle: 'legs', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 3, reps: 16, weight: 0, cueZh: '腳跟發力推起骨盆，頂峰夾緊臀部。', cueEn: 'Drive through heels, squeeze glutes without hyperextending.', stepsZh: ['仰臥屈膝踩實地面，雙腳與臀同寬。', '呼氣夾臀抬起髖部至肩髖膝成直線，停 1 秒放下。'], stepsEn: ['Lie on back with knees bent and feet hip-width.', 'Drive through heels to align shoulders, hips, and knees.'] },
    { id: 'ex_split_squat', nameZh: '保加利亞分腿蹲 Bulgarian Split Squat', nameEn: 'Bulgarian Split Squat', muscle: 'legs', equipmentFree: true, equipmentZh: '椅子/矮凳', equipmentEn: 'Chair / Bench', difficulty: 'intermediate', sets: 3, reps: 10, weight: 0, cueZh: '後腳背置於凳面，前腳垂直下蹲。', cueEn: 'Rear foot elevated, deep single-leg drive.', stepsZh: ['背對椅子站立，將一隻腳背放於椅面。', '軀幹微前傾，前腳下蹲至大腿平行後推起。'], stepsEn: ['Rest rear laces on a bench behind you.', 'Drop straight down on front leg, then press through mid-foot.'] },
    { id: 'ex_wall_sit', nameZh: '靠牆靜蹲 Wall Sit (秒)', nameEn: 'Wall Sit (sec)', muscle: 'legs', equipmentFree: true, equipmentZh: '牆壁 Wall', equipmentEn: 'Wall', difficulty: 'beginner', sets: 3, reps: 45, weight: 0, cueZh: '背部貼實牆壁，膝蓋維持 90 度。', cueEn: 'Hold 90° knee bend with back pressed to wall.', stepsZh: ['背靠牆滑落至大腿與地面平行，小腿垂直地面。', '均勻呼吸維持秒數，雙手唔好撐大腿。'], stepsEn: ['Slide down wall until thighs are parallel to floor.', 'Keep hands off thighs and breathe steadily.'] },
    { id: 'ex_goblet', nameZh: '高腳杯深蹲 Goblet Squat', nameEn: 'Goblet Squat', muscle: 'legs', equipmentFree: false, equipmentZh: '啞鈴/壺鈴', equipmentEn: 'Dumbbell / Kettlebell', difficulty: 'intermediate', sets: 4, reps: 12, weight: 14, cueZh: '雙手托住啞鈴於胸前，挺胸下蹲。', cueEn: 'Hold weight at chest, elbows inside knees at bottom.', stepsZh: ['雙手垂直捧住啞鈴上端貼胸口。', '深蹲至手肘輕觸膝蓋內側，保持脊柱中立起身。'], stepsEn: ['Cup dumbbell at collarbone with elbows tucked.', 'Squat deep so elbows brush inner knees, then stand tall.'] },
    { id: 'ex_rdl', nameZh: '羅馬尼亞硬舉 Dumbbell RDL', nameEn: 'Dumbbell RDL', muscle: 'legs', equipmentFree: false, equipmentZh: '啞鈴 Dumbbells', equipmentEn: 'Dumbbells', difficulty: 'intermediate', sets: 3, reps: 12, weight: 16, cueZh: '髖關節摺疊向後推，感受膕繩肌拉伸。', cueEn: 'Hinge hips back with soft knees and flat spine.', stepsZh: ['雙手握啞鈴放於大腿前，膝微曲鎖定角度。', '臀部向牆後推，啞鈴貼小腿滑落至膝下後夾臀起身。'], stepsEn: ['Keep knees softly bent and shins vertical.', 'Push hips back, gliding weights along thighs to mid-shin, then stand.'] },

    // Shoulders (6)
    { id: 'ex_pike', nameZh: '派克俯臥撐 Pike Push-up', nameEn: 'Pike Push-up', muscle: 'shoulders', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'intermediate', sets: 3, reps: 10, weight: 0, cueZh: '臀部抬高呈倒 V，鍛鍊三角肌。', cueEn: 'Inverted-V pike stance targeting front/mid delts.', stepsZh: ['撐地抬高臀部呈倒 V 字，雙手比肩略寬。', '頭頂向前下方三角位置落低近地再推返起。'], stepsEn: ['Form an inverted V with high hips.', 'Lower crown of head forward of hands, then press back up.'] },
    { id: 'ex_ohp_db', nameZh: '啞鈴肩推 Overhead Press', nameEn: 'Overhead Press', muscle: 'shoulders', equipmentFree: false, equipmentZh: '啞鈴 Dumbbells', equipmentEn: 'Dumbbells', difficulty: 'intermediate', sets: 3, reps: 10, weight: 10, cueZh: '肋骨內收，垂直向上推舉。', cueEn: 'Brace ribs down, press weights vertically overhead.', stepsZh: ['站姿或坐姿將啞鈴舉至耳側，手肘微向前 30 度。', '核心收緊唔好反腰，垂直推上頭頂上方。'], stepsEn: ['Hold dumbbells at ear level with elbows slightly forward.', 'Keep ribs stacked over pelvis and press overhead.'] },
    { id: 'ex_lat_raise', nameZh: '側平舉 Lateral Raise', nameEn: 'Lateral Raise', muscle: 'shoulders', equipmentFree: false, equipmentZh: '啞鈴 Dumbbells', equipmentEn: 'Dumbbells', difficulty: 'beginner', sets: 3, reps: 14, weight: 6, cueZh: '手肘微曲，向兩側延伸抬起。', cueEn: 'Lead with elbows out to shoulder height.', stepsZh: ['雙手微曲握輕啞鈴放於身側。', '向兩側遠處延伸舉至肩高，慢放落回唔好甩動。'], stepsEn: ['Raise arms smoothly outward to shoulder height.', 'Avoid shrugging traps; control the descent.'] },
    { id: 'ex_front_raise', nameZh: '啞鈴前平舉 Front Raise', nameEn: 'Dumbbell Front Raise', muscle: 'shoulders', equipmentFree: false, equipmentZh: '啞鈴 Dumbbells', equipmentEn: 'Dumbbells', difficulty: 'beginner', sets: 3, reps: 12, weight: 6, cueZh: '穩定軀幹，單臂或雙臂平舉至視線高度。', cueEn: 'Raise cleanly to eye level without torso swing.', stepsZh: ['雙腳與肩同寬站穩，啞鈴置於大腿前。', '控制速度舉至肩同高停半秒再慢放。'], stepsEn: ['Stand tall and raise weights in front to shoulder height.', 'Pause briefly, then lower without leaning back.'] },
    { id: 'ex_rear_fly', nameZh: '俯身後三角飛鳥 Rear Delt Fly', nameEn: 'Rear Delt Fly', muscle: 'shoulders', equipmentFree: false, equipmentZh: '啞鈴 Dumbbells', equipmentEn: 'Dumbbells', difficulty: 'intermediate', sets: 3, reps: 14, weight: 5, cueZh: '髖摺疊俯身，向兩側打開強化後肩。', cueEn: 'Hinge torso and sweep arms out to hit rear delts.', stepsZh: ['屈髖俯身約 45–60 度，背部保持平直。', '微曲手肘向兩側外展舉起啞鈴，集中後肩發力。'], stepsEn: ['Hinge hips to ~45° with flat back.', 'Sweep dumbbells wide to squeeze rear shoulders.'] },
    { id: 'ex_shoulder_tap', nameZh: '平板摸肩 Plank Shoulder Tap', nameEn: 'Plank Shoulder Tap', muscle: 'shoulders', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 20, weight: 0, cueZh: '雙腳略開穩定骨盆，交替輕拍對側肩膊。', cueEn: 'Keep hips rock-steady while alternating shoulder taps.', stepsZh: ['高平板撐姿，雙腳分開略闊過肩以防晃動。', '右手慢拍左肩停一拍後放返地面，換邊重複。'], stepsEn: ['Hold a high plank with feet slightly wide.', 'Tap opposite shoulder gently without shifting hips.'] },

    // Arms (6)
    { id: 'ex_dips', nameZh: '椅邊臂屈伸 Bench Dips', nameEn: 'Bench Dips', muscle: 'arms', equipmentFree: true, equipmentZh: '穩固椅子/長凳', equipmentEn: 'Bench / Chair', difficulty: 'beginner', sets: 3, reps: 12, weight: 0, cueZh: '手肘向後收，感受三頭肌發力。', cueEn: 'Tuck elbows back, keep torso close to bench edge.', stepsZh: ['雙手撐於椅緣指尖向前，背部貼近椅邊。', '屈肘下放至上臂近水平，推起伸直。'], stepsEn: ['Grip bench edge behind you with close elbows.', 'Lower smoothly to ~90° elbow bend, then press up.'] },
    { id: 'ex_w_push', nameZh: '鑽石掌上壓 Diamond Push-up', nameEn: 'Diamond Push-up', muscle: 'arms', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'intermediate', sets: 3, reps: 10, weight: 0, cueZh: '雙手食指拇指相觸，強化三頭與內胸。', cueEn: 'Close triangle grip targeting triceps.', stepsZh: ['雙手拇指與食指於胸正下方拼成三角。', '手肘貼近身體兩側下降，感受三頭肌推起。'], stepsEn: ['Form a diamond under chest with thumbs and index fingers.', 'Keep elbows close as you lower and press back up.'] },
    { id: 'ex_curl_db', nameZh: '啞鈴二頭彎舉 Bicep Curl', nameEn: 'Bicep Curl', muscle: 'arms', equipmentFree: false, equipmentZh: '啞鈴 Dumbbells', equipmentEn: 'Dumbbells', difficulty: 'beginner', sets: 3, reps: 12, weight: 8, cueZh: '大臂固定，避免借力晃動。', cueEn: 'Pin elbows to ribs and curl cleanly.', stepsZh: ['大臂夾緊身側，掌心向前握啞鈴。', '彎舉至肩前擠壓二頭肌，慢速落返幾乎伸直。'], stepsEn: ['Pin upper arms at sides and curl weights smoothly.', 'Squeeze biceps at top, lower under full control.'] },
    { id: 'ex_hammer_curl', nameZh: '錘式彎舉 Hammer Curl', nameEn: 'Hammer Curl', muscle: 'arms', equipmentFree: false, equipmentZh: '啞鈴 Dumbbells', equipmentEn: 'Dumbbells', difficulty: 'beginner', sets: 3, reps: 12, weight: 9, cueZh: '掌心相對垂直彎舉，兼顧前臂同肱肌。', cueEn: 'Neutral grip curl building biceps & forearm thickness.', stepsZh: ['雙手拳眼朝上（掌心相對）握啞鈴。', '手肘固定原地向上彎舉至肩前，慢放還原。'], stepsEn: ['Hold dumbbells with palms facing each other.', 'Curl upward with steady elbows and controlled descent.'] },
    { id: 'ex_oh_tri', nameZh: '頭頂臂屈伸 Overhead Tricep Ext.', nameEn: 'Overhead Tricep Extension', muscle: 'arms', equipmentFree: false, equipmentZh: '單隻啞鈴', equipmentEn: '1 Dumbbell', difficulty: 'intermediate', sets: 3, reps: 12, weight: 10, cueZh: '雙手托舉啞鈴於腦後伸展三頭肌。', cueEn: 'Keep elbows narrow overhead for full tricep stretch.', stepsZh: ['雙手捧實一隻啞鈴舉過頭頂，手肘夾向耳旁。', '屈肘落向後頸再向上推直。'], stepsEn: ['Hold one dumbbell overhead with elbows tucked in.', 'Lower behind head for a deep stretch, then extend up.'] },
    { id: 'ex_bw_tri_ext', nameZh: '跪姿三頭撐體 Bodyweight Tricep Ext.', nameEn: 'Floor Tricep Extension', muscle: 'arms', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'intermediate', sets: 3, reps: 10, weight: 0, cueZh: '前臂撐地推起成平板，純粹以三頭肌做功。', cueEn: 'Press from forearms to palms using triceps.', stepsZh: ['採平板或跪姿前臂撐地，雙手掌平貼地面。', '同時用三頭肌發力伸直雙肘撐起，再慢放回前臂。'], stepsEn: ['Start in forearm plank (or knees) with palms flat.', 'Extend both elbows simultaneously to press up, then lower.'] },

    // Core (6)
    { id: 'ex_plank', nameZh: '平板支撐 Plank (秒)', nameEn: 'Plank (sec)', muscle: 'core', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 3, reps: 45, weight: 0, cueZh: '骨盆微後傾，避免塌腰。', cueEn: 'Tuck pelvis slightly, brace abs and glutes.', stepsZh: ['前臂撐於肩正下方，雙腳併攏或略分開。', '夾緊臀部與腹部，保持耳肩髖膝成一直線。'], stepsEn: ['Forearms under shoulders, squeeze abs and glutes.', 'Hold a straight line without sagging hips.'] },
    { id: 'ex_hollow', nameZh: '死蟲式 Dead Bug', nameEn: 'Dead Bug', muscle: 'core', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 3, reps: 14, weight: 0, cueZh: '下背全程貼實地板。', cueEn: 'Press lower back flat into floor while extending limbs.', stepsZh: ['仰臥雙手伸向天花、雙膝屈曲抬起 90 度。', '對側手腳慢伸近地同時呼氣，下背絕唔離地。'], stepsEn: ['Lie supine with arms up and knees bent 90°.', 'Extend opposite arm and leg slowly while keeping low back glued down.'] },
    { id: 'ex_crunch', nameZh: '單車捲腹 Bicycle Crunch', nameEn: 'Bicycle Crunch', muscle: 'core', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 3, reps: 20, weight: 0, cueZh: '慢速控制轉體，不要拉扯頸部。', cueEn: 'Rotate ribs toward opposite knee smoothly.', stepsZh: ['雙手輕扶耳旁唔好用手指扯頸。', '轉動胸椎令手肘迎向對側膝蓋，另一腳伸直。'], stepsEn: ['Fingertips lightly behind ears, never pulling neck.', 'Rotate chest toward opposite knee with controlled tempo.'] },
    { id: 'ex_side_plank', nameZh: '側平板支撐 Side Plank (秒)', nameEn: 'Side Plank (sec)', muscle: 'core', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'intermediate', sets: 3, reps: 30, weight: 0, cueZh: '側腹撐高骨盆，強化腹斜肌同腰側穩定。', cueEn: 'Lift hips high to target obliques and lateral stability.', stepsZh: ['單側前臂撐於肩正下方，雙腳疊放或前後交錯。', '收緊腰側把髖部推離地面，兩邊輪流。'], stepsEn: ['Stack forearm under shoulder and feet staggered or stacked.', 'Lift hips into a straight diagonal line and hold per side.'] },
    { id: 'ex_hollow_hold', nameZh: '船式核心靜撐 Hollow Body Hold (秒)', nameEn: 'Hollow Body Hold (sec)', muscle: 'core', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'advanced', sets: 3, reps: 30, weight: 0, cueZh: '下背壓實地面，肩腿微離地呈香蕉弧形。', cueEn: 'Low back anchored, ribs tucked, hold banana curve.', stepsZh: ['仰臥壓實下背，微抬雙肩同伸直雙腳離地約 15cm。', '如感腰部浮起可屈一隻膝降低難度。'], stepsEn: ['Anchor lower back; lift shoulder blades and legs slightly.', 'Tuck one knee if lower back begins to arch.'] },
    { id: 'ex_russian_twist', nameZh: '俄羅斯轉體 Russian Twist', nameEn: 'Russian Twist', muscle: 'core', equipmentFree: false, equipmentZh: '徒手或輕啞鈴', equipmentEn: 'Bodyweight / Dumbbell', difficulty: 'intermediate', sets: 3, reps: 20, weight: 6, cueZh: '挺直脊柱微後仰，用軀幹帶動左右轉。', cueEn: 'Long spine leaned back, rotate torso side to side.', stepsZh: ['坐姿微後傾保持胸口打開，雙腳可貼地或微抬。', '雙手合十或持輕重量左右輕觸腰側。'], stepsEn: ['Lean back slightly with a proud chest.', 'Rotate torso from ribs side to side under control.'] },

    // Cardio (6)
    { id: 'ex_burpee', nameZh: '波比跳 Burpee', nameEn: 'Burpee', muscle: 'cardio', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'intermediate', sets: 3, reps: 12, weight: 0, cueZh: '保持呼吸節奏，落地輕盈。', cueEn: 'Rhythmic breathing and soft, quiet landings.', stepsZh: ['深蹲撐地後跳成平板，收腹跳返深蹲位再輕跳起。', '初學者可改為逐隻腳後踏代替跳躍。'], stepsEn: ['Squat, hands down, step or hop to plank, return and jump softly.', 'Step back instead of jumping for a low-impact option.'] },
    { id: 'ex_jj', nameZh: '開合跳 Jumping Jacks', nameEn: 'Jumping Jacks', muscle: 'cardio', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 35, weight: 0, cueZh: '快速熱身提升心率。', cueEn: 'Brisk warm-up rhythm on balls of feet.', stepsZh: ['前腳掌輕盈彈跳開合，雙手同時揮過頭頂拍合。', '膝蓋保持微曲吸震。'], stepsEn: ['Bounce lightly on balls of feet as arms sweep overhead.', 'Keep knees soft to absorb each landing.'] },
    { id: 'ex_mtn', nameZh: '登山跑 Mountain Climbers', nameEn: 'Mountain Climbers', muscle: 'cardio', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 30, weight: 0, cueZh: '雙手撐實，膝蓋交替快速提向胸口。', cueEn: 'Solid plank shoulders, drive knees swiftly toward chest.', stepsZh: ['高平板撐穩肩膊，保持臀部唔好彈太高。', '交替快速提膝向胸口，維持均勻呼氣。'], stepsEn: ['Lock shoulders over wrists in a strong high plank.', 'Drive knees toward chest briskly without bouncing hips.'] },
    { id: 'ex_high_knees', nameZh: '原地高抬腿 High Knees', nameEn: 'High Knees', muscle: 'cardio', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'beginner', sets: 3, reps: 40, weight: 0, cueZh: '提膝至髖關節高度，擺臂配合節奏。', cueEn: 'Drive knees to hip height with crisp arm swing.', stepsZh: ['前腳掌快速交替原地跑，膝蓋輪流提至腰高。', '上身保持直立勿後仰。'], stepsEn: ['Sprint in place lifting knees to hip level.', 'Pump arms actively with upright posture.'] },
    { id: 'ex_jump_squat', nameZh: '深蹲跳 Jump Squat', nameEn: 'Jump Squat', muscle: 'cardio', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'intermediate', sets: 3, reps: 12, weight: 0, cueZh: '爆發跳起，落地順勢緩衝回到深蹲。', cueEn: 'Explode upward and land quietly into a soft squat.', stepsZh: ['下蹲約半蹲至平行位，雙臂後擺蓄力。', '爆發向上跳起，前腳掌先落地並即時屈膝緩衝。'], stepsEn: ['Drop into a controlled squat and explode upward.', 'Land softly toe-to-heel directly into the next rep.'] },
    { id: 'ex_skater', nameZh: '滑冰側跳 Skater Hops', nameEn: 'Skater Hops', muscle: 'cardio', equipmentFree: true, equipmentZh: '徒手 Bodyweight', equipmentEn: 'Bodyweight', difficulty: 'intermediate', sets: 3, reps: 20, weight: 0, cueZh: '左右橫向跳躍穩定單腳重心，強化心肺與敏捷。', cueEn: 'Lateral bounds landing stably on one leg.', stepsZh: ['由右腳向左側橫向跳出，左腳落地微屈膝穩住。', '右腳輕點後方保持平衡，再跳返右側。'], stepsEn: ['Bound laterally from foot to foot like a speed skater.', 'Stick each single-leg landing softly before rebounding.'] },

    // Mobility (6)
    { id: 'ex_cat_cow', nameZh: '貓牛式脊柱流動 Cat-Cow Flow', nameEn: 'Cat-Cow Flow', muscle: 'mobility', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 2, reps: 12, weight: 0, cueZh: '配合吸呼氣逐節活動胸椎與骨盆。', cueEn: 'Sync breath with smooth spinal flexion and extension.', stepsZh: ['四足跪姿，手腕於肩下、膝蓋於髖下。', '吸氣微沉腹抬胸看前方，呼氣拱背推地低頭。'], stepsEn: ['Set hands under shoulders and knees under hips.', 'Inhale to lift chest (Cow); exhale to round spine (Cat).'] },
    { id: 'ex_worlds_greatest', nameZh: '世界最佳伸展 World’s Greatest Stretch', nameEn: 'World’s Greatest Stretch', muscle: 'mobility', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 2, reps: 8, weight: 0, cueZh: '同時打開髖屈肌、膕繩肌與胸椎轉動。', cueEn: 'All-in-one hip flexor, hamstring & thoracic opener.', stepsZh: ['弓步前跨，內側手肘下探近前腳踝。', '再將該側手臂旋轉打開望向天花，伸直前腳拉後腿。'], stepsEn: ['Step into a deep lunge, drop inside elbow toward ankle.', 'Rotate chest and reach arm skyward, then alternate sides.'] },
    { id: 'ex_9090_hip', nameZh: '90/90 髖關節切換 90/90 Hip Switch', nameEn: '90/90 Hip Switch', muscle: 'mobility', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 2, reps: 10, weight: 0, cueZh: '改善久坐導致的髖內外旋僵硬。', cueEn: 'Unlock tight sitting hips through internal/external rotation.', stepsZh: ['坐姿雙腳前後屈膝各呈 90 度。', '挺直上身，左右擺動雙膝切換方向（初學可用手撐後）。'], stepsEn: ['Sit with front and back knees bent at 90 degrees.', 'Rotate knees smoothly from side to side keeping torso tall.'] },
    { id: 'ex_thoracic_open', nameZh: '側臥胸椎打開 Thoracic Open Book', nameEn: 'Thoracic Open Book', muscle: 'mobility', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 2, reps: 10, weight: 0, cueZh: '膝蓋固定於地面，打開上胸紓緩肩頸繃緊。', cueEn: 'Anchor top knee and rotate upper back wide open.', stepsZh: ['側臥屈膝 90 度，下方手臂向前伸直。', '上方手臂像翻書般慢慢打開轉向另一側，呼氣停留 2 秒。'], stepsEn: ['Lie on side with knees bent 90° and arms stacked forward.', 'Sweep top arm open like a book while keeping knees anchored.'] },
    { id: 'ex_down_dog', nameZh: '下犬式小腿踩踏 Down-Dog Calf Pedal', nameEn: 'Down-Dog Calf Pedal', muscle: 'mobility', equipmentFree: true, equipmentZh: '徒手/瑜珈墊', equipmentEn: 'Mat / Bodyweight', difficulty: 'beginner', sets: 2, reps: 16, weight: 0, cueZh: '拉伸小腿、足底與背闊肌。', cueEn: 'Decompress shoulders and lengthen calves & hamstrings.', stepsZh: ['推高臀部成倒 V，手掌均勻壓實地面。', '左右腳跟輪流輕踩向地面，感受小腿後側延展。'], stepsEn: ['Press hips up and back into an inverted V.', 'Pedal heels alternately toward floor to lengthen calves.'] },
    { id: 'ex_shoulder_disloc', nameZh: '長毛巾肩關節繞環 Band/Towel Pass-Through', nameEn: 'Shoulder Pass-Through', muscle: 'mobility', equipmentFree: true, equipmentZh: '毛巾或彈力帶', equipmentEn: 'Towel / Band', difficulty: 'beginner', sets: 2, reps: 12, weight: 0, cueZh: '寬握毛巾緩慢繞過頭頂至後方，打開前胸與肩關節。', cueEn: 'Wide-grip overhead pass-through to open chest & shoulders.', stepsZh: ['雙手寬握長毛巾或彈力帶，手臂全程伸直。', '慢速從體前舉過頭頂繞向身後再繞回。'], stepsEn: ['Grip a towel or band wide with straight elbows.', 'Arc arms slowly overhead and behind, then back forward.'] }
  ];

  const WORKOUT_TEMPLATES = [
    { id: 'wt_zero', nameZh: '零器材全身喚醒 (20 分鐘)', nameEn: 'Zero-Gear Full Body (20m)', items: ['ex_jj', 'ex_pushup', 'ex_squat', 'ex_inv_row', 'ex_plank', 'ex_worlds_greatest'] },
    { id: 'wt_upper', nameZh: '上肢力量推動與拉背', nameEn: 'Upper Push & Pull', items: ['ex_bench_db', 'ex_row_db', 'ex_ohp_db', 'ex_band_pull', 'ex_hammer_curl', 'ex_dips'] },
    { id: 'wt_lower', nameZh: '下肢與核心穩定', nameEn: 'Lower & Core Power', items: ['ex_goblet', 'ex_rdl', 'ex_split_squat', 'ex_glute', 'ex_hollow'] },
    { id: 'wt_hiit', nameZh: '高強度燃脂 HIIT', nameEn: 'Bodyweight HIIT Burn', items: ['ex_burpee', 'ex_mtn', 'ex_jump_squat', 'ex_skater', 'ex_crunch'] },
    { id: 'wt_quick', nameZh: '早安 10 分鐘啟動', nameEn: '10-Min Morning Ignition', items: ['ex_incline_pushup', 'ex_squat', 'ex_shoulder_tap', 'ex_cat_cow', 'ex_plank'] },
    { id: 'wt_core_armor', nameZh: '核心鐵甲循環', nameEn: 'Core Armor Circuit', items: ['ex_plank', 'ex_hollow', 'ex_side_plank', 'ex_crunch', 'ex_russian_twist'] },
    { id: 'wt_mobility', nameZh: '久坐舒緩與關節流動 (12 分鐘)', nameEn: 'Mobility & Posture Reset (12m)', items: ['ex_cat_cow', 'ex_worlds_greatest', 'ex_9090_hip', 'ex_thoracic_open', 'ex_down_dog', 'ex_shoulder_disloc'] }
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
      id: 'bk_1', category: 'habits', readMin: 4,
      titleZh: '微習慣複合效應 (原創精要)', titleEn: 'Compounding Micro-Habits',
      themeZh: '行為設計', themeEn: 'Behavior Design',
      summaryZh: '改變人生唔靠單日爆發，而係將好習慣縮細到「唔可能失敗」嘅門檻，配合環境提示與身份認同（「我係一個每日會運動嘅人」），令 1% 嘅累積喺 66 日後產生複利。',
      summaryEn: 'Lasting change relies on shrinking habits below the friction threshold, pairing cues with identity shifts so 1% daily gains compound over 66 days.',
      takeawaysZh: ['把新習慣縮小到 2 分鐘內可以啟動，先求出現再求完美。', '用「舊習慣＋新提示＋即時回饋」設計自動迴路。', '身份認同勝過單次目標：用每日行動為自己投票。'],
      takeawaysEn: ['Shrink any new habit under a 2-minute launch barrier.', 'Anchor cues to existing routines and reward immediately.', 'Vote for your identity daily through small kept promises.'],
      actionZh: '為今日最難嘅一個任務設計「兩分鐘啟動版本」。',
      actionEn: 'Define a 2-minute starter version for your hardest quest today.'
    },
    {
      id: 'bk_2', category: 'focus', readMin: 5,
      titleZh: '深度工作心流法則 (原創精要)', titleEn: 'Deep Work Architecture',
      themeZh: '專注力', themeEn: 'Deep Focus',
      summaryZh: '頻繁切換手機同訊息會留低「注意力殘留」，令大腦效率暴跌。設定固定無通知時段、明確產出目標，以及每日關機儀式，先至可以搶回思考深度。',
      summaryEn: 'Context-switching leaves attention residue. Protect distraction-free blocks, define concrete outputs, and build a clear daily shutdown ritual.',
      takeawaysZh: ['每次睇訊息再返去工作，注意力需要十幾分鐘先能完全歸位。', '將難度最高嘅思考工作放喺每日精力最清澈嘅 90 分鐘。', '收工前寫低明日第一件事，減少大腦背景焦慮。'],
      takeawaysEn: ['Every context switch leaves heavy attention residue.', 'Protect your sharpest 90-minute block for high-value craft.', 'Close each day with a written plan for tomorrow’s first step.'],
      actionZh: '開一次 25 分鐘 Focus Lock，期間唔睇任何社交訊息。',
      actionEn: 'Run one 25-min Focus Lock block without checking feeds.'
    },
    {
      id: 'bk_3', category: 'focus', readMin: 4,
      titleZh: '多巴胺平衡指南 (原創精要)', titleEn: 'Dopamine Balance Protocol',
      themeZh: '自律與神經科學', themeEn: 'Neuroscience',
      summaryZh: '高刺激短片同無止境刷屏會拉高大腦獎賞基線，令閱讀、運動變得無聊。刻意容許適度悶氣，先做困難任務再享樂，可以重建對真實努力嘅滿足感。',
      summaryEn: 'High-stimulation feeds spike your reward baseline and make real effort feel dull. Embrace boredom and earn leisure after hard work.',
      takeawaysZh: ['高頻快感會壓低隨後嘅動力基線，令正經事顯得枯燥。', '將娛樂擺喺完成核心任務之後，讓多巴胺配合真實產出。', '留白散步與無手機時段可以令大腦恢復敏感度。'],
      takeawaysEn: ['Cheap high-spike feeds blunt motivation for real effort.', 'Sequence leisure after effort rather than before.', 'Intentional screen-free boredom resets reward sensitivity.'],
      actionZh: '朝早頭 30 分鐘唔睇短片，先完成第一個核心任務。',
      actionEn: 'Avoid short-form video for your first 30 waking minutes.'
    },
    {
      id: 'bk_4', category: 'health', readMin: 4,
      titleZh: '清晨睡眠重設術 (原創精要)', titleEn: 'Circadian Reset Playbook',
      themeZh: '恢復與能量', themeEn: 'Recovery',
      summaryZh: '穩定嘅起床時間比補眠更重要。朝早接觸自然光、下午控制咖啡因、夜晚調暗螢幕亮度，能直接提升日間專注力同運動表現。',
      summaryEn: 'A fixed wake time anchors your body clock better than sleeping in. Morning daylight and evening dim light sharply lift daytime energy.',
      takeawaysZh: ['起身後 30 分鐘內接觸室外自然光，幫助校正生理時鐘。', '睡前 8 小時避免咖啡因，睡前 1 小時調暗冷白光。', '週末起床時間相差不超過 1 小時，避免「社交時差」。'],
      takeawaysEn: ['Get outdoor daylight within 30 minutes of waking.', 'Cut caffeine ~8 hours and bright screens ~1 hour before bed.', 'Keep wake times consistent within an hour even on weekends.'],
      actionZh: '記錄今日實際睡眠時數，並預定今晚放低手機時間。',
      actionEn: 'Log last night’s sleep and set tonight’s screen curfew.'
    },
    {
      id: 'bk_5', category: 'mindset', readMin: 5,
      titleZh: '斯多葛抗逆思維 (原創精要)', titleEn: 'Stoic Field Manual',
      themeZh: '心態與抗壓', themeEn: 'Mindset',
      summaryZh: '將精力集中喺「控制二分法」：自己嘅選擇、態度同今日行動屬於可控；他人評價同突發天氣屬於不可控。唔好為咗可控之外嘅事內耗。',
      summaryEn: 'Split reality into what you control—your choices, effort, and response—and what you do not. Stop burning energy on noise.',
      takeawaysZh: ['遭遇挫折時先問：「邊部分係我今日仍可選擇？」', '情緒係訊號唔係命令，停頓三秒再決定點回應。', '預演可能出現嘅阻礙，反而令臨場保持冷靜。'],
      takeawaysEn: ['Ask immediately: what piece of this remains under my control?', 'Treat emotion as data, pause three seconds, then choose.', 'Rehearsing friction ahead of time lowers panic in the moment.'],
      actionZh: '喺日記寫低一件你今日決定放手唔再糾結嘅事。',
      actionEn: 'Journal one worry you choose to release today.'
    },
    {
      id: 'bk_6', category: 'health', readMin: 4,
      titleZh: '運動員復原原則 (原創精要)', titleEn: 'Consistency Over Ego',
      themeZh: '體能訓練', themeEn: 'Training',
      summaryZh: '新手最常犯錯係頭幾日練到傷而中斷。漸進超負荷講求「做完仲有餘力下次再嚟」，穩定紀錄組數重量，勝過偶爾一次力竭。',
      summaryEn: 'Sustainable strength beats ego lifting. Leave one rep in reserve, log your sets honestly, and prioritize showing up next session.',
      takeawaysZh: ['留 1–2 下餘力，確保動作質素與下一次訓練準時出現。', '用筆記追蹤總組數同重量，進步係靠微幅疊加。', '睡眠同蛋白質攝取決定你恢復得有幾快。'],
      takeawaysEn: ['Leave 1–2 reps in reserve to protect form and next-day readiness.', 'Track sets and loads honestly to steer steady progression.', 'Recovery happens during sleep and protein-rich meals.'],
      actionZh: '打開訓練分頁完成一組基礎動作並記錄重量或次數。',
      actionEn: 'Log a controlled workout session with honest reps.'
    },
    {
      id: 'bk_7', category: 'learning', readMin: 5,
      titleZh: '刻意練習飛輪 (原創精要)', titleEn: 'Deliberate Skill Loop',
      themeZh: '學習方法', themeEn: 'Learning',
      summaryZh: '單純重複唔會變強；真正進步嚟自「清晰弱點目標＋即時反饋＋走出舒適圈 10%」。每次練習後花兩分鐘檢討，效率倍增。',
      summaryEn: 'Mindless repetition plateaus quickly. Improvement requires targeting a specific edge, getting feedback, and adjusting fast.',
      takeawaysZh: ['把大目標拆成單一可測量嘅小技巧逐個擊破。', '搵到比自己快半步嘅即時回饋機制（錄音、測驗、紀錄）。', '練習結束立即寫低「邊個位仲卡住」。'],
      takeawaysEn: ['Break broad skills into one measurable sub-skill per block.', 'Create fast feedback loops via self-tests or recordings.', 'End each session noting one specific bottleneck to fix next.'],
      actionZh: '寫低你呢個星期最想改善嘅一個具體小技能。',
      actionEn: 'Note one specific skill bottleneck to target this week.'
    },
    {
      id: 'bk_8', category: 'mindset', readMin: 4,
      titleZh: '信心建立實戰法 (原創精要)', titleEn: 'Evidence-Based Confidence',
      themeZh: '自我效能', themeEn: 'Confidence',
      summaryZh: '真正嘅自信唔係對鏡叫口號，而係「向自己承諾過、而且有證據做到咗」嘅紀錄疊加。每完成一個任務，你都在為自己投票。',
      summaryEn: 'Real confidence is built from undeniable receipts of kept promises to yourself. Every completed quest is a vote for who you are.',
      takeawaysZh: ['唔好同自己講空洞承諾；定細少少但 100% 兌現。', '定期回看已完成任務與訓練紀錄，建立客觀證據庫。', '失敗一次唔會歸零，重點係下一日即刻接返軌道。'],
      takeawaysEn: ['Make smaller promises to yourself and honor them consistently.', 'Review logged wins so confidence rests on evidence, not hype.', 'A single slip does not erase your proof—resume the next rep.'],
      actionZh: '重溫自己過去幾日完成過嘅紀錄，認可自己嘅投入。',
      actionEn: 'Review your recent completed quests and own the proof.'
    },
    {
      id: 'bk_9', category: 'mindset', readMin: 5,
      titleZh: '沉思錄：內心堡壘 (古典原創精要)', titleEn: 'Meditations: Inner Citadel',
      themeZh: '古典哲學 · 馬可奧勒留', themeEn: 'Classical Philosophy',
      summaryZh: '羅馬皇帝馬可奧勒留喺戰場帳篷寫低每日自省：外在混亂永唔會停，但人可以隨時退返去自己理性與品格嘅內心堡壘，專注做好眼前當盡嘅本分。',
      summaryEn: 'Written in Marcus Aurelius’s private notebooks: external chaos never pauses, yet you can always return to your inner citadel and act with clarity.',
      takeawaysZh: ['朝早先預想今日可能會遇到急躁或懶惰嘅人，提前保持平靜。', '唔好抱怨環境，把「阻礙本身」當成鍛鍊品格嘅材料。', '每日臨睡前用兩分鐘檢視自己今日有冇守住原則。'],
      takeawaysEn: ['Expect friction before the day starts so you respond calmly.', 'Turn obstacles into the very material for practicing virtue.', 'Audit your actions briefly every night without self-pity.'],
      actionZh: '遇上今日第一個煩躁位時，默念「呢個正係練習冷靜嘅機會」。',
      actionEn: 'Treat today’s first annoyance as a live composure rep.'
    },
    {
      id: 'bk_10', category: 'habits', readMin: 5,
      titleZh: '富蘭克林十三美德表 (古典原創精要)', titleEn: 'Franklin’s 13 Virtues Ledger',
      themeZh: '自我修養 · 富蘭克林', themeEn: 'Self-Mastery',
      summaryZh: '富蘭克林年輕時設計咗一張十三美德追蹤表，每次只集中一週修正一個習慣（例如節制、秩序、專注、誠實），用黑點紀錄失誤，令品格改善變成可量化工程。',
      summaryEn: 'Benjamin Franklin turned character building into an engineering loop: focus on one virtue per week and track daily slips in a simple grid.',
      takeawaysZh: ['唔好一次改十個壞習慣，每週鎖定一個最重要嘅弱點。', '白紙黑字紀錄失誤比靠腦記誠實十倍。', '順序循環練習，長遠會見到整體失誤率明顯下跌。'],
      takeawaysEn: ['Target one focal habit per week instead of fixing everything at once.', 'Written tracking reveals blind spots memory conveniently hides.', 'Steady weekly cycles compress errors over months.'],
      actionZh: '揀一個你最常甩漏嘅每日任務，今日零失誤完成佢。',
      actionEn: 'Pick your weakest recurring quest and clear it cleanly today.'
    },
    {
      id: 'bk_11', category: 'focus', readMin: 5,
      titleZh: '孫子兵法：勝於未戰 (古典原創精要)', titleEn: 'The Art of War: Win Before Battle',
      themeZh: '策略思維 · 古典兵法', themeEn: 'Strategic Clarity',
      summaryZh: '兵法最高境界唔係硬碰硬苦戰，而係開打前已經佈好局面：「先為不可勝，以待敵之可勝」。放到日常自律，就係先搞掂睡眠、環境與時間表。',
      summaryEn: 'Mastery is won in preparation before friction hits: arrange sleep, environment, and calendar so victory becomes the default outcome.',
      takeawaysZh: ['唔好靠臨場意志力硬撐，提前一晚執好書桌與運動衫。', '避開無謂消耗精力嘅拉鋸戰，集中兵力攻下最核心 2 件事。', '知彼知己：認識自己最易分心嘅時段並提前設防。'],
      takeawaysEn: ['Prep clothes and workspace the night before instead of relying on willpower.', 'Concentrate effort on your top 2 decisive quests.', 'Map your highest-distraction hour and block it in advance.'],
      actionZh: '今晚訓前將明日要用嘅水樽、筆記或運動鞋擺喺視線第一眼位置。',
      actionEn: 'Stage tomorrow’s water bottle, notes, or gear before bed tonight.'
    },
    {
      id: 'bk_12', category: 'learning', readMin: 4,
      titleZh: '論語學思並重法 (古典原創精要)', titleEn: 'Analects: Study & Reflection',
      themeZh: '修身與學習 · 經典', themeEn: 'Wisdom & Learning',
      summaryZh: '「學而不思則罔，思而不學則殆。」只係瘋狂吸資訊唔消化會迷失，只靠空想唔學習會虛浮。每日學完一個概念，必須配合即時筆記同實際應用。',
      summaryEn: 'Input without reflection breeds confusion; reflection without study breeds illusion. Pair every reading block with written synthesis.',
      takeawaysZh: ['睇完書或影片後合埋頁面，用自己說話講出三個重點。', '日省三身：今日有冇邊個承諾做漏咗？可以點修正？', '見賢思齊，把欣賞嘅優點轉化成自己明日嘅具體行動。'],
      takeawaysEn: ['Close the page and summarize three takeaways in your own words.', 'Run a brief daily audit on honesty, follow-through, and study.', 'Translate admiration for others into one concrete habit of your own.'],
      actionZh: '喺下面筆記欄用自己說話寫低兩句今日最受用嘅提醒。',
      actionEn: 'Write two own-words takeaways in the notes box below.'
    },
    {
      id: 'bk_13', category: 'focus', readMin: 4,
      titleZh: '少即是多：精要主義 (原創精要)', titleEn: 'Essentialism: Less But Better',
      themeZh: '優先次序', themeEn: 'Prioritization',
      summaryZh: '精力有限嘅情況下，乜都想要就等於乜都做唔深。學識對「幾好」嘅事講唔好，先有空間將全部火力集中去「真正關鍵」嗰 20% 任務。',
      summaryEn: 'Saying yes to everything dilutes your best work. Decline good-enough distractions so energy flows strictly into the vital few.',
      takeawaysZh: ['如果唔係明確嘅「絕對要」，就應該視為「暫時唔做」。', '每日清晨先選出 1 件就算其他事都做唔晒都要完成嘅關鍵任務。', '留出緩衝時間應付突發狀況，日程表唔好塞到 100% 滿。'],
      takeawaysEn: ['If it is not a clear essential, treat it as a polite no.', 'Pick one non-negotiable anchor task every morning.', 'Leave buffer space in your schedule rather than booking 100% full.'],
      actionZh: '檢視今日任務清單，標記出最優先要打底完成嘅頭兩項。',
      actionEn: 'Identify your top two non-negotiable quests for today.'
    },
    {
      id: 'bk_14', category: 'habits', readMin: 5,
      titleZh: '系統勝過目標法則 (原創精要)', titleEn: 'Systems Over Isolated Goals',
      themeZh: '長期系統', themeEn: 'Systems Thinking',
      summaryZh: '淨係盯住考試分數或體重目標，達標前好易焦慮、達標後又好易反彈。真正改變來自建立一個「只要跟住跑就必然進步」嘅每日系統。',
      summaryEn: 'Fixating on outcomes triggers stress before the finish and relapse after. Build a repeatable daily system that guarantees growth by default.',
      takeawaysZh: ['把「考高分 / 減肥」翻譯成「每日 25 分鐘溫習＋15 分鐘運動」。', '系統成功睇嘅係「連續出現率」，唔係某一日特別神勇。', '系統失靈時調整門檻與流程，而唔係怪責自己性格。'],
      takeawaysEn: ['Translate outcome goals into daily repeatable input behaviors.', 'Measure system health by attendance rate, not lucky peaks.', 'Fix friction in your workflow when a streak dips instead of self-blame.'],
      actionZh: '如果最近覺得太吃力，用首頁「自適應校準」調整任務難度節奏。',
      actionEn: 'If overloaded, calibrate your daily load using Adaptive Check-in.'
    },
    {
      id: 'bk_15', category: 'health', readMin: 4,
      titleZh: '精力管理四維模型 (原創精要)', titleEn: 'Full-Energy Management',
      themeZh: '體能與節奏', themeEn: 'Energy & Pacing',
      summaryZh: '時間永遠只有 24 小時，但精力可以放大或耗盡。透過體能（飲食睡眠運動）、情緒（平靜感）、專注（單任務）同意義感四個維度定期充放電，先可以持久輸出。',
      summaryEn: 'Time is fixed, yet energy is renewable. Balance physical fuel, emotional calm, single-task focus, and purpose through deliberate recovery waves.',
      takeawaysZh: ['每專注 60–90 分鐘安排 5–10 分鐘離屏呼吸或行兩步。', '脫水與高糖午餐係下午昏沉嘅頭號元兇。', '高壓出力後必須配對明確恢復儀式，精力先會越練越大。'],
      takeawaysEn: ['Cycle 60–90m focus waves with 5–10m screen-free recovery.', 'Hydration and steady protein prevent afternoon energy crashes.', 'Oscillating stress and true rest builds higher capacity over time.'],
      actionZh: '完成一節專注後企起身飲杯水並做 1 分鐘深呼吸。',
      actionEn: 'Stand, hydrate, and breathe for 60s after your next focus block.'
    },
    {
      id: 'bk_16', category: 'learning', readMin: 5,
      titleZh: '主動回憶與費曼學習法 (原創精要)', titleEn: 'Active Recall & Feynman Loop',
      themeZh: '高效學習', themeEn: 'Memory & Mastery',
      summaryZh: '反覆重讀筆記只會製造「好熟」嘅錯覺。迫自己合埋書本提取答案（主動回憶），並用中學生都聽得明嘅語言講解一次，先係真真正正學入腦。',
      summaryEn: 'Passive rereading creates an illusion of mastery. Force retrieval from memory and explain concepts simply to expose gaps fast.',
      takeawaysZh: ['閱讀 20 分鐘不如「讀 12 分鐘＋合書默寫重點 8 分鐘」。', '解釋唔順口嘅位，正正就係你未真正理解嘅盲點。', '間隔 1 日、3 日、7 日重溫一次，記憶留存率倍增。'],
      takeawaysEn: ['Trade passive highlighting for blank-page memory retrieval.', 'Any step you cannot explain simply marks a real knowledge gap.', 'Space short reviews at Days 1, 3, and 7 for durable retention.'],
      actionZh: '讀書或溫習後合埋資料，寫低 3 條你記得嘅核心重點。',
      actionEn: 'Close your study material and recall 3 key points from memory.'
    },
    {
      id: 'bk_17', category: 'mindset', readMin: 5,
      titleZh: '反脆弱心態：壓力變養分 (原創精要)', titleEn: 'Antifragile Growth Mindset',
      themeZh: '逆境成長', themeEn: 'Resilience',
      summaryZh: '玻璃受壓會碎，石頭頂得住唔變，而「反脆弱」事物（例如肌肉同免疫系統）經過適度壓力與恢復後會變得比之前更強。小挫折正係升級觸發器。',
      summaryEn: 'Fragile things break under stress; antifragile systems—like muscle and grit—grow stronger from calibrated challenge plus recovery.',
      takeawaysZh: ['保留安全底線，同時主動承擔細規模、可承受風險嘅新挑戰。', '將「失敗紀錄」改寫為「數據回饋」，搵出下一次調整方向。', '唔好躲喺零壓力溫室，適度不適感先會觸發適應升級。'],
      takeawaysEn: ['Protect your baseline while taking small, reversible challenges.', 'Reframe setbacks as diagnostic data rather than verdicts.', 'Controlled discomfort triggers adaptation when paired with recovery.'],
      actionZh: '揀一件平時少少抗拒但有價值嘅小事，今日即刻做 5 分鐘。',
      actionEn: 'Step into one mild-discomfort task for just 5 minutes today.'
    },
    {
      id: 'bk_18', category: 'communication', readMin: 4,
      titleZh: '深度聆聽與同理溝通 (原創精要)', titleEn: 'Active Listening Craft',
      themeZh: '溝通與自信', themeEn: 'Communication',
      summaryZh: '多數人聽人講嘢時只係喺度等自己插嘴。放低手機、複述確認對方重點、並先理解感受再提出建議，唔單止減少衝突，仲會大幅提升你嘅社交氣場與信任度。',
      summaryEn: 'Most listeners wait for their turn to speak. Put devices away, reflect back key points, and validate before advising to build instant trust.',
      takeawaysZh: ['對話時收起手機，眼神專注係最快建立尊重嘅訊號。', '先用「你意思係咪指……」確認對方原意，再講自己睇法。', '表達立場時講具體觀察同感受，少用指責字眼。'],
      takeawaysEn: ['Pocket your phone during conversations—undivided attention is rare.', 'Paraphrase what you heard before offering your own view.', 'Speak from concrete observations rather than sweeping labels.'],
      actionZh: '今日同家人或朋友傾偈時，全程放低手機並多問一條關心問題。',
      actionEn: 'Have one phone-free conversation today and ask one thoughtful follow-up.'
    }
  ];

  const CARDS = [
    // Wisdom (8)
    { id: 'c_w1', stat: 'wisdom', rarity: 'common', titleZh: '問題比答案更值錢', titleEn: 'Better Questions', quoteZh: '聰明人急住講答案，智者先問清楚邊件事先真正重要。', quoteEn: 'Ask what truly matters before rushing to act.' },
    { id: 'c_w2', stat: 'wisdom', rarity: 'common', titleZh: '每日十頁複利', titleEn: 'Ten Pages a Day', quoteZh: '一日讀少少好似無感，一年後你就多咗十幾本書嘅視野。', quoteEn: 'Small daily reading silently rewires how you see the world.' },
    { id: 'c_w3', stat: 'wisdom', rarity: 'rare', titleZh: '覆盤即加速', titleEn: 'Reflection Multiplies', quoteZh: '經驗唔會自動變智慧，反思過嘅經驗先會。', quoteEn: 'Experience teaches little until you reflect on it.' },
    { id: 'c_w4', stat: 'wisdom', rarity: 'rare', titleZh: '控制二分法', titleEn: 'Control Filter', quoteZh: '將九成精力放返喺自己雙手控制到嘅選擇之上。', quoteEn: 'Pour energy strictly into what rests within your hands.' },
    { id: 'c_w5', stat: 'wisdom', rarity: 'epic', titleZh: '長期主義視角', titleEn: 'Long Horizon', quoteZh: '用六十六日同五年嘅尺度做決定，今日嘅誘惑會自動縮小。', quoteEn: 'Measure today against Day 66 and trivial distractions shrink.' },
    { id: 'c_w6', stat: 'wisdom', rarity: 'common', titleZh: '簡明輸出', titleEn: 'Teach to Learn', quoteZh: '講得俾人明，先算真正屬於你嘅知識。', quoteEn: 'What you can explain simply is truly yours.' },
    { id: 'c_w7', stat: 'wisdom', rarity: 'epic', titleZh: '雜訊過濾器', titleEn: 'Signal Over Noise', quoteZh: '每日睇少十條八卦，你就多出半個鐘思考自己人生方向。', quoteEn: 'Cut trivial noise to hear your own direction clearly.' },
    { id: 'c_leg_w', stat: 'wisdom', rarity: 'legendary', source: 'boss', titleZh: '真理之燈 · 破曉典籍', titleEn: 'Lantern of Clarity', quoteZh: '世界越嘈雜，越要喺心入面點起一盞清醒同好奇心嘅燈。', quoteEn: 'In the loudest storm, keep a quiet lantern of clarity burning.' },

    // Confidence (8)
    { id: 'c_c1', stat: 'confidence', rarity: 'common', titleZh: '兌現小承諾', titleEn: 'Kept Promises', quoteZh: '每次你講到做到，自信就厚實一分。', quoteEn: 'Every kept promise to yourself builds quiet certainty.' },
    { id: 'c_c2', stat: 'confidence', rarity: 'common', titleZh: '先做再完美', titleEn: 'Action Before Polish', quoteZh: '粗糙地開始，永遠贏過喺腦入面完美地拖延。', quoteEn: 'An imperfect start beats a flawless plan never launched.' },
    { id: 'c_c3', stat: 'confidence', rarity: 'rare', titleZh: '證據勝過口號', titleEn: 'Proof Over Hype', quoteZh: '你唔需要說服自己好勁，你只需要睇返自己做過嘅紀錄。', quoteEn: 'You do not need hype when you have logged receipts.' },
    { id: 'c_c4', stat: 'confidence', rarity: 'rare', titleZh: '直視難題', titleEn: 'Face the Friction', quoteZh: '你一直避開嗰件事，通常就係最能令你升級嗰件事。', quoteEn: 'The task you avoid most often hides your next level.' },
    { id: 'c_c5', stat: 'confidence', rarity: 'epic', titleZh: '破曉姿態', titleEn: 'Sunrise Posture', quoteZh: '抬頭行前一步，今日嘅你已經超越尋日猶豫嘅自己。', quoteEn: 'Step forward tall; today outgrows yesterday’s hesitation.' },
    { id: 'c_c6', stat: 'confidence', rarity: 'common', titleZh: '穩住呼吸先開口', titleEn: 'Grounded Voice', quoteZh: '慢半拍呼吸再表達，你嘅聲音會多一份篤定力量。', quoteEn: 'One calm breath before speaking turns nerves into poise.' },
    { id: 'c_c7', stat: 'confidence', rarity: 'rare', titleZh: '比較昨日自己', titleEn: 'Yesterday’s Benchmark', quoteZh: '唯一公平嘅對手，永遠只係尋日未行動前嘅自己。', quoteEn: 'Your only fair rival is who you were yesterday.' },
    { id: 'c_leg_c', stat: 'confidence', rarity: 'legendary', source: 'boss', titleZh: '王者之證 · 不屈榮光', titleEn: 'Sovereign Proof', quoteZh: '踏過無數次想放棄嘅夜晚依然企喺度，呢份本身就係傳奇。', quoteEn: 'Standing tall after every night you wanted to quit is proof enough.' },

    // Strength (9)
    { id: 'c_s1', stat: 'strength', rarity: 'common', titleZh: '重力唔會講大話', titleEn: 'Honest Gravity', quoteZh: '每次掌上壓同深蹲，都係對身體最誠實嘅投資。', quoteEn: 'Reps never lie; every set compounds into resilience.' },
    { id: 'c_s2', stat: 'strength', rarity: 'common', titleZh: '十分鐘熱身法則', titleEn: 'Just Start Moving', quoteZh: '唔想郁嗰日，只要換好衫做 5 分鐘，狀態自然會跟上。', quoteEn: 'On low-energy days, commit to 5 minutes and momentum follows.' },
    { id: 'c_s3', stat: 'strength', rarity: 'rare', titleZh: '呼吸與核心', titleEn: 'Brace & Breathe', quoteZh: '穩住呼吸同核心，唔只撐起重量，仲撐起成日精神。', quoteEn: 'A braced core and steady breath carry you through heavy days.' },
    { id: 'c_s4', stat: 'strength', rarity: 'rare', titleZh: '休養亦是訓練', titleEn: 'Recover to Grow', quoteZh: '充足睡眠同蛋白質，係令努力真正轉化成肌肉嘅關鍵。', quoteEn: 'Sleep and fuel turn effort into real strength.' },
    { id: 'c_s5', stat: 'strength', rarity: 'epic', titleZh: '鋼鐵耐力', titleEn: 'Iron Endurance', quoteZh: '當你想停低數到三，再多做一下標準動作。', quoteEn: 'When fatigue speaks, answer with one more clean rep.' },
    { id: 'c_s6', stat: 'strength', rarity: 'common', titleZh: '姿勢決定能量', titleEn: 'Posture Fuels Power', quoteZh: '打開胸口、收緊肩胛，疲憊感會瞬間少一半。', quoteEn: 'Open shoulders and stacked spine restore energy fast.' },
    { id: 'c_s_pack1', stat: 'strength', rarity: 'rare', source: 'season', titleZh: '賽季限定 · 鐵血破曉', titleEn: 'Season: Iron Dawn', quoteZh: '流過嘅汗唔會蒸發，佢會悄悄刻入你嘅線條同精神。', quoteEn: 'Every drop of effort settles into quiet physical armor.' },
    { id: 'c_s_pack2', stat: 'strength', rarity: 'epic', source: 'season', titleZh: '賽季限定 · 蒼穹行者', titleEn: 'Season: Sky Strider', quoteZh: '跑過自己以為極限嘅路段，視野會突然闊晒。', quoteEn: 'Push past your imagined limit and the horizon widens.' },
    { id: 'c_leg_s', stat: 'strength', rarity: 'legendary', titleZh: '不朽體魄 · 泰坦之心', titleEn: 'Titan Core', quoteZh: '將身體鍛鍊成承載夢想與風浪嘅堅實戰甲。', quoteEn: 'Forge a body strong enough to carry every ambition through storm.' },

    // Discipline (9)
    { id: 'c_d1', stat: 'discipline', rarity: 'common', titleZh: '心情唔係老闆', titleEn: 'Mood Is Not Boss', quoteZh: '等有動力先做只係業餘；跟清單如期行動先係專業。', quoteEn: 'Amateurs wait for motivation; professionals follow the checklist.' },
    { id: 'c_d2', stat: 'discipline', rarity: 'common', titleZh: '兩次法則', titleEn: 'Never Miss Twice', quoteZh: '偶爾失手唔緊要，絕唔俾自己連續兩日放棄。', quoteEn: 'Slip once if human, never twice in a row.' },
    { id: 'c_d3', stat: 'discipline', rarity: 'rare', titleZh: '清晨第一勝', titleEn: 'Win the Morning', quoteZh: '贏咗朝早頭一個鐘，成日嘅節奏就掌握喺你手。', quoteEn: 'Win the first waking hour and the day bends your way.' },
    { id: 'c_d4', stat: 'discipline', rarity: 'rare', titleZh: '環境設計', titleEn: 'Design Friction', quoteZh: '把手機放遠一米，把水樽放喺面前，自律會輕鬆十倍。', quoteEn: 'Put friction on distractions and ease on good habits.' },
    { id: 'c_d5', stat: 'discipline', rarity: 'epic', titleZh: '硬核誓約', titleEn: 'Iron Oath', quoteZh: '真正自由唔係想做咩就做咩，而係有能力叫停唔想做嘅壞習慣。', quoteEn: 'Discipline is the freedom to say no to short-term impulses.' },
    { id: 'c_d6', stat: 'discipline', rarity: 'common', titleZh: '兩分鐘起跑線', titleEn: 'Two-Minute Gate', quoteZh: '最難係著鞋出門口嗰兩分鐘，過咗就順晒。', quoteEn: 'Cross the two-minute threshold and momentum handles the rest.' },
    { id: 'c_d_pack1', stat: 'discipline', rarity: 'rare', source: 'season', titleZh: '賽季限定 · 夜城守望', titleEn: 'Season: Night Watch', quoteZh: '當全城入睡仍守住自己底線嘅人，明日會走得最遠。', quoteEn: 'Those who keep their standard in silence outrun the crowd.' },
    { id: 'c_d_pack2', stat: 'discipline', rarity: 'epic', source: 'season', titleZh: '賽季限定 · 破曉刻度', titleEn: 'Season: Dawn Calibration', quoteZh: '唔靠一時熱血，靠精準同穩定嘅每日刻度前進。', quoteEn: 'Not bursts of hype, but calibrated daily precision wins.' },
    { id: 'c_leg_d', stat: 'discipline', rarity: 'legendary', source: 'boss', titleZh: '66日誓約 · 永恆秩序', titleEn: 'The 66-Day Covenant', quoteZh: '六十六日唔係終點，而係你同全新自己簽下嘅長期契約。', quoteEn: 'Day 66 is not the end—it is the covenant with your new standard.' },

    // Focus (8)
    { id: 'c_f1', stat: 'focus', rarity: 'common', titleZh: '單任務力量', titleEn: 'One Tab, One Task', quoteZh: '同時開十個分頁，不如專心做完眼前一件事。', quoteEn: 'One clear target beats ten half-started tabs.' },
    { id: 'c_f2', stat: 'focus', rarity: 'common', titleZh: '廿五分鐘結界', titleEn: '25-Minute Shield', quoteZh: '只要頂住頭 5 分鐘抗拒，個腦就會入到心流狀態。', quoteEn: 'Survive the first 5 minutes of resistance and flow arrives.' },
    { id: 'c_f3', stat: 'focus', rarity: 'rare', titleZh: '靜音即是超能力', titleEn: 'Silence Is Power', quoteZh: '關掉紅點通知，就等於每日多返兩個鐘完整時間。', quoteEn: 'Mute the pings to reclaim hours of unbroken clarity.' },
    { id: 'c_f4', stat: 'focus', rarity: 'rare', titleZh: '完成先過完美', titleEn: 'Finish the Block', quoteZh: '喺計時器響之前，唔好轉換方向。', quoteEn: 'Stay on the single track until the timer rings.' },
    { id: 'c_f5', stat: 'focus', rarity: 'epic', titleZh: '雷射心流', titleEn: 'Laser Flow State', quoteZh: '所有雜音退場，只剩低你同眼前最關鍵嘅目標。', quoteEn: 'Noise fades away; only you and the craft remain.' },
    { id: 'c_f6', stat: 'focus', rarity: 'common', titleZh: '視線清場', titleEn: 'Clean Horizon', quoteZh: '書桌乾淨一寸，思緒就清晰一分。', quoteEn: 'Clear your desk to clear the mental static.' },
    { id: 'c_f7', stat: 'focus', rarity: 'epic', titleZh: '深海潛行', titleEn: 'Deep Dive Mode', quoteZh: '唔睇反應、唔追熱搜，連續深潛一小時嘅產出抵過散亂一日。', quoteEn: 'One unbroken deep hour outweighs eight distracted ones.' },
    { id: 'c_leg_f', stat: 'focus', rarity: 'legendary', titleZh: '星辰焦點 · 無界心流', titleEn: 'Astral Focus', quoteZh: '心無旁騖之時，時間會站喺你嗰邊，將微光聚成烈焰。', quoteEn: 'When attention gathers into a single beam, ordinary hours ignite.' },

    // v7 expansion (+18 = 60 cards)
    { id: 'c_w8', stat: 'wisdom', rarity: 'common', titleZh: '寫低先諗得清', titleEn: 'Write to Think', quoteZh: '腦入面打結嘅事，寫成三行字通常就解開一半。', quoteEn: 'Tangled thoughts untie once written in three lines.' },
    { id: 'c_w9', stat: 'wisdom', rarity: 'rare', titleZh: '慢即是快', titleEn: 'Slow Is Smooth', quoteZh: '做啱一次，勝過做錯三次再補鑊。', quoteEn: 'Doing it right once beats redoing it three times.' },
    { id: 'c_w10', stat: 'wisdom', rarity: 'epic', titleZh: '第二層思考', titleEn: 'Second-Order Thinking', quoteZh: '唔只問下一步會點，仲要問再下一步會點。', quoteEn: 'Ask not only what happens next, but what happens after that.' },
    { id: 'c_c8', stat: 'confidence', rarity: 'common', titleZh: '唔使等批准', titleEn: 'No Permission Needed', quoteZh: '你嘅進步唔需要任何人點頭先開始。', quoteEn: 'Your growth needs no one’s approval to begin.' },
    { id: 'c_c9', stat: 'confidence', rarity: 'rare', titleZh: '失敗係數據', titleEn: 'Failure Is Data', quoteZh: '一次唔得唔代表你唔得，只代表呢個方法唔得。', quoteEn: 'One failed attempt indicts the method, not you.' },
    { id: 'c_c10', stat: 'confidence', rarity: 'epic', titleZh: '企喺自己嗰邊', titleEn: 'On Your Own Side', quoteZh: '用同朋友講嘢嘅語氣同自己講嘢，你會行得更遠。', quoteEn: 'Speak to yourself like a friend and you will go further.' },
    { id: 'c_s7', stat: 'strength', rarity: 'common', titleZh: '行多一步', titleEn: 'One More Step', quoteZh: '唔使跑贏全世界，行多一步已經贏緊尋日。', quoteEn: 'You only need one more step than yesterday.' },
    { id: 'c_s8', stat: 'strength', rarity: 'rare', titleZh: '汗水係收據', titleEn: 'Sweat Receipts', quoteZh: '每一滴汗都係你俾未來自己嘅收據。', quoteEn: 'Every drop of sweat is a receipt for your future self.' },
    { id: 'c_s9', stat: 'strength', rarity: 'epic', titleZh: '身體係基地', titleEn: 'Body Is Base Camp', quoteZh: '所有野心都要有個強壯嘅身體做基地先攻得上。', quoteEn: 'Every ambition needs a strong body as its base camp.' },
    { id: 'c_d7', stat: 'discipline', rarity: 'common', titleZh: '清單唔會呃人', titleEn: 'The List Is Honest', quoteZh: '跟清單做，唔跟心情做，日子自然穩陣。', quoteEn: 'Follow the list, not the mood, and days stay steady.' },
    { id: 'c_d8', stat: 'discipline', rarity: 'rare', titleZh: '早五分鐘', titleEn: 'Five Minutes Early', quoteZh: '所有事早五分鐘準備，焦慮會少一半。', quoteEn: 'Prepare five minutes early and anxiety halves.' },
    { id: 'c_d9', stat: 'discipline', rarity: 'epic', titleZh: '守約者', titleEn: 'Oath Keeper', quoteZh: '對自己守約嘅人，時間會慢慢企喺佢嗰邊。', quoteEn: 'Time sides with those who keep promises to themselves.' },
    { id: 'c_f8', stat: 'focus', rarity: 'common', titleZh: '一件事做完先', titleEn: 'Finish One Thing', quoteZh: '完成一件細事嘅滿足感，勝過開十件大事。', quoteEn: 'Finishing one small thing beats starting ten big ones.' },
    { id: 'c_f9', stat: 'focus', rarity: 'rare', titleZh: '通知係稅', titleEn: 'Notifications Are Tax', quoteZh: '每一次彈出通知，都係向你專注力收稅。', quoteEn: 'Every ping taxes your attention.' },
    { id: 'c_f10', stat: 'focus', rarity: 'epic', titleZh: '靜水深流', titleEn: 'Still Water Runs Deep', quoteZh: '表面平靜、底下全速，先係高手嘅專注。', quoteEn: 'Calm on the surface, full speed underneath.' },
    { id: 'c_leg_w2', stat: 'wisdom', rarity: 'legendary', source: 'boss', titleZh: '星圖學者 · 萬象歸一', titleEn: 'Star Chart Sage', quoteZh: '將散落嘅知識連成星圖，你先睇得清自己條路。', quoteEn: 'Connect scattered knowledge into a chart and your path appears.' },
    { id: 'c_leg_s2', stat: 'strength', rarity: 'legendary', source: 'boss', titleZh: '不滅引擎 · 心臟轟鳴', titleEn: 'Undying Engine', quoteZh: '心跳聲就係你體內永不停機嘅引擎聲。', quoteEn: 'Your heartbeat is an engine that never switches off.' },
    { id: 'c_leg_c2', stat: 'confidence', rarity: 'legendary', source: 'season', titleZh: '賽季傳奇 · 破曉旗手', titleEn: 'Season Legend: Dawn Standard', quoteZh: '舉起自己面旗行前，後面嘅人自然會跟上。', quoteEn: 'Raise your own standard and others will follow.' }
  ];

  const BREATH_PATTERNS = [
    { id: 'box', nameZh: '箱式呼吸 4-4-4-4', nameEn: 'Box Breathing 4-4-4-4', phases: [['inhale', 4, '吸氣 Inhale'], ['hold', 4, '屏息 Hold'], ['exhale', 4, '呼氣 Exhale'], ['hold', 4, '屏息 Hold']] },
    { id: '478', nameZh: '4-7-8 放鬆呼吸', nameEn: '4-7-8 Relax Breath', phases: [['inhale', 4, '吸氣 Inhale'], ['hold', 7, '屏息 Hold'], ['exhale', 8, '慢呼 Exhale']] },
    { id: 'coherent', nameZh: '平衡呼吸 5-5', nameEn: 'Coherent 5-5', phases: [['inhale', 5, '吸氣 Inhale'], ['exhale', 5, '呼氣 Exhale']] }
  ];

  const AMBIENT_LAYERS = [
    { id: 'none', nameZh: '靜音', nameEn: 'Silence', iconName: 'volume-x' },
    { id: 'rain', nameZh: '細雨聲', nameEn: 'Rain', iconName: 'droplet' },
    { id: 'ocean', nameZh: '海浪潮汐', nameEn: 'Ocean Swell', iconName: 'wind' },
    { id: 'forest', nameZh: '林間鳥鳴', nameEn: 'Forest Birds', iconName: 'sunrise' },
    { id: 'crickets', nameZh: '夏夜蟲鳴', nameEn: 'Night Crickets', iconName: 'moon' },
    { id: 'bowl', nameZh: '頌缽共鳴', nameEn: 'Singing Bowl', iconName: 'sparkles' }
  ];

  const MEDITATION_PROGRAMS = [
    {
      id: 'breath_basics',
      nameZh: '呼吸基礎覺察',
      nameEn: 'Breath Basics',
      descZh: '建立穩定呼吸錨點，收攏飄散思緒。',
      descEn: 'Anchor attention on steady breathing and quiet mental chatter.',
      defaultPatternId: 'box',
      defaultAmbientId: 'rain',
      defaultMin: 3,
      cues: [
        { atPct: 0, zh: '挺直背脊放鬆雙肩，將注意力輕放喺鼻尖嘅呼吸起伏。', en: 'Sit tall, soften your shoulders, and rest attention on the breath.' },
        { atPct: 22, zh: '吸氣感受胸腹自然擴張，唔使刻意用力控制節奏。', en: 'Notice each inhale gently expanding chest and belly without forcing.' },
        { atPct: 48, zh: '當雜念浮現，只係默默認出佢，然後溫柔帶返去呼吸。', en: 'When thoughts drift, gently notice them and return to the breath.' },
        { atPct: 74, zh: '延長每次呼氣，釋放眉心、下顎同頸肩多餘緊繃。', en: 'Lengthen every exhale, releasing tension in jaw, neck, and brow.' },
        { atPct: 92, zh: '保持呢份平靜清澈，準備好再緩緩回到眼前任務。', en: 'Carry this steady clarity back into your next action.' }
      ]
    },
    {
      id: 'body_scan',
      nameZh: '全身掃描放鬆',
      nameEn: 'Body Scan Release',
      descZh: '由頭頂至腳尖逐段掃描，卸下累積疲勞。',
      descEn: 'Progressive head-to-toe scan releasing physical tension.',
      defaultPatternId: 'coherent',
      defaultAmbientId: 'bowl',
      defaultMin: 5,
      cues: [
        { atPct: 0, zh: '閉上或微垂雙眼，感覺身體重量完全交托俾座椅或地面。', en: 'Soften your gaze and let the chair or floor support your full weight.' },
        { atPct: 20, zh: '掃描額頭、眼周同牙關，跟住呼氣逐一鬆開緊咬感。', en: 'Scan forehead, eyes, and jaw—soften them on the next exhale.' },
        { atPct: 45, zh: '把覺察移去雙肩、上背同雙手，感受重力帶走酸軟。', en: 'Bring awareness to shoulders, upper back, and hands—let them drop.' },
        { atPct: 70, zh: '覺察胸口起伏、腹部柔軟，一路向下放鬆至腰髖與雙腿。', en: 'Sense chest, belly, hips, and legs settling into stillness.' },
        { atPct: 90, zh: '感受由頭到腳連成一體嘅安穩，輕輕活動手指準備結束。', en: 'Feel the whole body grounded as one calm whole before returning.' }
      ]
    },
    {
      id: 'focus_reset',
      nameZh: '高壓專注重置',
      nameEn: 'Focus Reset',
      descZh: '工作學習前 3 分鐘清零腦內分心雜訊。',
      descEn: 'Three-minute cognitive reset before deep study or work.',
      defaultPatternId: 'box',
      defaultAmbientId: 'forest',
      defaultMin: 3,
      cues: [
        { atPct: 0, zh: '暫時放低手機同未完清單，呢幾分鐘只屬於清理注意力。', en: 'Step back from pings and open tabs—this block resets attention.' },
        { atPct: 25, zh: '跟隨 4-4-4-4 箱式呼吸，穩住心率同前額葉清晰度。', en: 'Follow the box cadence to steady heart rate and mental clarity.' },
        { atPct: 55, zh: '喺心入面定好完成冥想後唯一要推進嘅單一目標。', en: 'Choose the single priority you will execute right after this reset.' },
        { atPct: 82, zh: '深吸一口氣儲備動能，慢呼出所有猶豫與拖延感。', en: 'Inhale sharp intention; exhale hesitation and friction.' }
      ]
    },
    {
      id: 'sleep_winddown',
      nameZh: '睡前慢波降噪',
      nameEn: 'Sleep Wind-Down',
      descZh: '慢長呼氣配夜聲降頻，幫神經系統切換休息模式。',
      descEn: 'Slow exhale pacing to downshift the nervous system for sleep.',
      defaultPatternId: '478',
      defaultAmbientId: 'crickets',
      defaultMin: 5,
      cues: [
        { atPct: 0, zh: '調暗螢幕並放下今日成敗評估，允許自己正式下線休息。', en: 'Dim the day’s unfinished scorecards and give yourself permission to rest.' },
        { atPct: 25, zh: '吸氣四拍、輕屏七拍、慢長呼氣八拍，啟動副交感神經。', en: 'Inhale 4, hold 7, exhale slowly for 8 to cue deep recovery.' },
        { atPct: 55, zh: '想像今日所有待辦都安全放入明日盒子，今晚無需再解決。', en: 'Place tomorrow’s tasks in a closed box—nothing needs solving tonight.' },
        { atPct: 82, zh: '保持呼吸細長輕柔，跟住環境聲慢慢沉入深層平靜。', en: 'Let the breath grow quiet and effortless into restful stillness.' }
      ]
    }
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
        bedTime: '23:30',
        intensity: 'balanced',
        goals: ['focus', 'discipline'],
        onboardingAnswers: {
          ageGroup: '18-24',
          lifestyle: 'student',
          bodyGoal: 'maintain',
          heightCm: 170,
          weightKg: 62,
          activityLevel: 'light',
          trainingVenue: 'home_none',
          dietHabit: 'irregular',
          waterCups: 5,
          bedTime: '23:30',
          studyGoal: 'reading_habit',
          socialConfidence: 'growing',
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
        damageDealt: {},
        phaseReached: {},
        activeBossId: 'boss_7',
        unlockedGearIds: []
      },
      gear: {
        equipped: {} // { slot: gearId }
      },
      adaptive: {
        level: 'normal', // relaxed | normal | intense
        lastEvaluatedDate: null,
        lastDismissedDate: null,
        lastAppliedDate: null,
        lastSnapshot: null
      },
      unlockedAchievementIds: [],
      claimedAchievementXpIds: [],
      metrics: {
        earlyQuests: 0,
        socialSyncCount: 0
      },
      season: {
        claimedRewards: [],
        friends: [], // { id, name, classId, xp, streak, level, addedAt }
        cosmetics: { frameId: null, wallpaperId: null, titleId: null },
        challenges: [] // { id, title, type, durationDays, target, rewardXp, startDate, endDate, createdBy, oppName, oppValue, oppUpdatedAt, rewardClaimed, createdAt }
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
        meditationMinutes: 0,
        meditationLogs: [],
        meditationLastXpAt: 0,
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
        reminders: {
          morning: { enabled: false, time: '08:00' },
          afternoon: { enabled: false, time: '14:00' },
          evening: { enabled: false, time: '21:00' },
          unfinishedAlert: { enabled: true, time: '20:30' },
          streakRiskAlert: { enabled: true, time: '22:00' },
          lastSent: {}
        },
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
    qeDifficulty: 'medium',
    justCompletedQuestId: null,
    nudgeQuestId: null,
    navDir: 'fade',
    lastScreenKey: '',
    onboardStep: 0,
    onboardDraft: null,
    editingQuestId: null,
    workoutSearch: '',
    workoutMuscle: 'all',
    workoutDiff: 'all',
    workoutEquipFree: false,
    builderName: '',
    builderItems: ['ex_pushup', 'ex_squat', 'ex_plank'],
    foodSearch: '',
    caloriePhotoPreview: '',
    journalSearch: '',
    journalMoodFilter: 'all',
    journalPhotoPreview: '',
    journalPhotos: [],
    journalTags: [],
    journalTagFilter: 'all',
    journalVoiceNote: '',
    journalRecording: false,
    editingJournalId: null,
    cardFilter: 'all',
    cardRarityFilter: 'all',
    cardFlipping: false,
    selectedBookId: null,
    bookCategory: 'all',
    bookSearch: '',
    insightPeriod: 14,
    friendCodeInput: '',
    exportedInviteCode: '',
    seasonTab: 'league',
    chCreateType: 'streak',
    chCreateDays: 7,
    exportedChallengeCode: '',
    exportedChallengeId: '',
    exportedChallengeKind: '',
    challengeCodeInput: '',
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
    pendingSyncState: null,
    lastNotifStatus: ''
  };

  const timers = {
    pomodoro: { running: false, mode: 'work', workMin: 25, breakMin: 5, remainingSec: 1500 },
    meditation: { running: false, patternId: 'box', programId: 'breath_basics', ambientId: 'rain', volume: 0.45, durationMin: 3, remainingSec: 180, elapsedSec: 0, startedAt: 0, voice: false, phaseIdx: 0, phaseSecLeft: 4, cueIdx: 0 },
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
        clone.journal = clone.journal.map((j) => Object.assign({}, j, { photoDataUrl: '', photos: [], voiceNote: '' }));
      }
    }
    return clone;
  }

  function migrateLoadedState(parsed) {
    const merged = deepMerge(createEmptyState(), parsed);
    if (merged.onboarded && parsed.paywallUnlocked === undefined) {
      merged.paywallUnlocked = true;
    }
    if (parsed.settings && !parsed.settings.reminders && merged.settings.reminders && merged.settings.reminders.evening) {
      merged.settings.reminders.evening.enabled = Boolean(parsed.settings.reminderEnabled);
      if (parsed.settings.reminderTime) {
        merged.settings.reminders.evening.time = String(parsed.settings.reminderTime);
      }
    }
    if (merged.settings && merged.settings.reminders && !merged.settings.reminders.lastSent) {
      merged.settings.reminders.lastSent = {};
    }
    if (!merged.bosses || typeof merged.bosses !== 'object') {
      merged.bosses = { defeatedIds: [], damageDealt: {}, phaseReached: {}, activeBossId: 'boss_7', unlockedGearIds: [] };
    }
    if (!merged.bosses.phaseReached || typeof merged.bosses.phaseReached !== 'object') merged.bosses.phaseReached = {};
    if (!Array.isArray(merged.bosses.unlockedGearIds)) merged.bosses.unlockedGearIds = [];
    if (!merged.bosses.activeBossId || merged.bosses.defeatedIds.includes(merged.bosses.activeBossId)) {
      const nextBoss = BOSSES.find((b) => !merged.bosses.defeatedIds.includes(b.id));
      merged.bosses.activeBossId = nextBoss ? nextBoss.id : BOSSES[BOSSES.length - 1].id;
    }
    if (!merged.adaptive || typeof merged.adaptive !== 'object') {
      merged.adaptive = { level: 'normal', lastEvaluatedDate: null, lastDismissedDate: null, lastAppliedDate: null, lastSnapshot: null };
    }
    if (!merged.metrics || typeof merged.metrics !== 'object') {
      merged.metrics = { earlyQuests: 0, socialSyncCount: 0 };
    }
    merged.metrics.earlyQuests = Math.max(0, Number(merged.metrics.earlyQuests) || 0);
    merged.metrics.socialSyncCount = Math.max(0, Number(merged.metrics.socialSyncCount) || 0);
    // v10: concrete quest copy sync for untouched default quests
    const QUEST_TITLE_SYNC = {
      '完成體能訓練時段': ['完成 25 分鐘體能訓練', 'Train for 25 minutes'],
      '無干擾深度專注時段': ['完成 1 節 25 分鐘無干擾專注', 'One 25-min focus block, no phone'],
      '每日閱讀書籍頁數': ['閱讀 15 頁書', 'Read 15 pages'],
      '每日戶外步行打卡': ['行 7,000 步', 'Walk 7,000 steps'],
      '完成掌上壓累積組數': ['做 20 下掌上壓', 'Do 20 push-ups'],
      '戶外慢跑 / 心肺耐力跑': ['跑 3 公里', 'Run 3 km'],
      '補充足夠飲水量': ['飲 8 杯水', 'Drink 8 cups of water'],
      '靜坐冥想與呼吸練習': ['冥想 10 分鐘', 'Meditate for 10 minutes']
    };
    if (Array.isArray(merged.quests)) {
      merged.quests.forEach((q) => {
        const sync = q && QUEST_TITLE_SYNC[q.titleZh];
        if (sync) { q.titleZh = sync[0]; q.titleEn = sync[1]; }
      });
    }
    if (!merged.tools || typeof merged.tools !== 'object') {
      merged.tools = createEmptyState().tools;
    }
    merged.tools.meditationSessions = Math.max(0, Number(merged.tools.meditationSessions) || 0);
    if (typeof parsed.tools?.meditationMinutes !== 'number') {
      merged.tools.meditationMinutes = merged.tools.meditationSessions * 3;
    } else {
      merged.tools.meditationMinutes = Math.max(0, Number(parsed.tools.meditationMinutes) || 0);
    }
    if (!Array.isArray(merged.tools.meditationLogs)) merged.tools.meditationLogs = [];
    merged.tools.meditationLastXpAt = Math.max(0, Number(merged.tools.meditationLastXpAt) || 0);
    if (!Array.isArray(parsed.unlockedAchievementIds)) {
      merged.unlockedAchievementIds = merged.onboarded ? Array.from(evaluateAchievements(merged)) : [];
    }
    if (!Array.isArray(parsed.claimedAchievementXpIds)) {
      merged.claimedAchievementXpIds = merged.unlockedAchievementIds.slice();
    }
    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      const migrated = migrateLoadedState(parsed);
      const needsUpgrade = (migrated.onboarded && parsed.paywallUnlocked === undefined)
        || !parsed.settings || !parsed.settings.reminders
        || !parsed.season || !parsed.season.cosmetics || !parsed.season.challenges
        || !parsed.adaptive || !parsed.bosses || !parsed.bosses.phaseReached
        || !Array.isArray(parsed.unlockedAchievementIds)
        || !Array.isArray(parsed.claimedAchievementXpIds)
        || !parsed.metrics
        || !parsed.tools || !Array.isArray(parsed.tools.meditationLogs);
      if (needsUpgrade) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated)); } catch (e) { /* ignore quota */ }
      }
      return migrated;
    } catch (e) {
      return createEmptyState();
    }
  }

  let stateChannel = null;
  try { if (typeof BroadcastChannel !== 'undefined') stateChannel = new BroadcastChannel('life-reset-state'); } catch (e) {}
  if (stateChannel) {
    stateChannel.onmessage = () => {
      try { state = loadState(); render(); updateAppBadge(); } catch (e) {}
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateAppBadge();
      if (stateChannel) { try { stateChannel.postMessage('saved'); } catch (e) {} }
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

  function codeImportLink(text) {
    try {
      const code = String(text || '').trim();
      if (!/^(LR1-|LRC1-|LRU1-|LRS[12]-)/.test(code)) return text;
      const base = window.location.origin + window.location.pathname;
      return code + '\n' + (isZh() ? '撳連結即刻匯入：' : 'Tap to import instantly: ') + base + '?code=' + encodeURIComponent(code);
    } catch (e) { return text; }
  }

  async function shareText(title, text) {
    text = codeImportLink(text);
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

  function getStatRating(statKey, st = state) {
    const base = (st && st.baselineStats && st.baselineStats[statKey]) || 28;
    const sxp = (st && st.statXp && st.statXp[statKey]) || 0;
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
      state.dayLogs[dateStr] = { completedIds: [], skippedIds: [], perfectDayAwarded: false, xpNet: 0, progress: {}, earnedXp: {}, earnedStatXp: {}, bossDmg: {} };
    }
    const log = state.dayLogs[dateStr];
    if (!log.progress || typeof log.progress !== 'object') log.progress = {};
    if (!log.earnedXp || typeof log.earnedXp !== 'object') log.earnedXp = {};
    if (!log.earnedStatXp || typeof log.earnedStatXp !== 'object') log.earnedStatXp = {};
    if (!log.bossDmg || typeof log.bossDmg !== 'object') log.bossDmg = {};
    return log;
  }

  function getQuestTarget(q) {
    return Math.max(1, Number(q && q.target) || 1);
  }

  function getQuestStep(q) {
    return Math.max(1, Number(q && q.step) || 1);
  }

  function getQuestDifficulty(q) {
    if (q && ['easy', 'medium', 'hard'].includes(q.difficulty)) return q.difficulty;
    const xp = Number(q && q.xp) || 25;
    if (xp <= 20) return 'easy';
    if (xp <= 45) return 'medium';
    return 'hard';
  }

  function isQualifyingDay(dateStr, st = state) {
    const log = st.dayLogs && st.dayLogs[dateStr];
    if (log && (log.completedIds || []).length >= 2) return true;
    if (st.settings && st.settings.hardMode && st.hardMode && st.hardMode.lastSkipDate === dateStr) return true;
    return false;
  }

  function getQualifyingDaysCount(st = state) {
    return Object.keys((st && st.dayLogs) || {}).filter((d) => isQualifyingDay(d, st)).length;
  }

  function getStreak(st = state, ignoreShield = false) {
    const today = todayStr();
    const startDate = (st && st.programStartDate) || today;
    const hardMode = Boolean(st && st.settings && st.settings.hardMode);
    let shieldsLeft = (!ignoreShield && !hardMode && st === state) ? (getActiveGearEffects(st).streakShield || 0) : 0;
    let streak = 0;
    let cursor = isQualifyingDay(today, st) ? today : addDays(today, -1);
    while (cursor >= startDate) {
      if (isQualifyingDay(cursor, st)) {
        streak += 1;
        cursor = addDays(cursor, -1);
      } else if (shieldsLeft > 0) {
        shieldsLeft -= 1;
        streak += 1;
        cursor = addDays(cursor, -1);
      } else {
        break;
      }
    }
    return streak;
  }

  function getBestStreak(st = state) {
    const keys = Object.keys((st && st.dayLogs) || {}).filter((d) => isQualifyingDay(d, st)).sort();
    let best = 0;
    let run = 0;
    let prev = null;
    keys.forEach((d) => {
      if (prev && diffDays(prev, d) === 1) run += 1;
      else run = 1;
      if (run > best) best = run;
      prev = d;
    });
    return Math.max(best, getStreak(st, true));
  }

  function isGearUnlocked(item, st = state) {
    if (!item || !st) return false;
    if (st.bosses && Array.isArray(st.bosses.unlockedGearIds) && st.bosses.unlockedGearIds.includes(item.id)) return true;
    const lv = getLevelInfo(st.totalXp || 0).level;
    const streak = getStreak(st, true);
    const qualDays = getQualifyingDaysCount(st);
    if (item.reqType === 'level') return lv >= item.reqVal;
    if (item.reqType === 'streak') return streak >= item.reqVal || qualDays >= item.reqVal;
    if (item.reqType === 'xp') return (st.totalXp || 0) >= item.reqVal;
    if (item.reqType === 'workouts') return ((st.workouts && st.workouts.history) || []).length >= item.reqVal;
    if (item.reqType === 'journals') return (st.journal || []).length >= item.reqVal;
    if (item.reqType === 'bosses') return ((st.bosses && st.bosses.defeatedIds) || []).length >= item.reqVal;
    if (item.reqType === 'focus') {
      const f = (st.tools && st.tools.focusSessions) || 0;
      const b = ((st.tools && st.tools.booksRead) || []).length;
      return (f + b) >= item.reqVal;
    }
    return false;
  }

  function getActiveGearEffects(st = state) {
    const out = {
      allXpPct: 0,
      statXpPct: { wisdom: 0, confidence: 0, strength: 0, discipline: 0, focus: 0 },
      skipPenaltyRedPct: 0,
      perfectDayBonusPct: 0,
      focusToolXpPct: 0,
      workoutXpPct: 0,
      bossDmgPct: 0,
      streakShield: 0,
      equippedItems: []
    };
    const equipped = (st && st.gear && st.gear.equipped) || {};
    Object.values(equipped).forEach((gearId) => {
      const item = GEAR_ITEMS.find((g) => g.id === gearId);
      if (!item || !item.effect || !isGearUnlocked(item, st)) return;
      out.equippedItems.push(item);
      const ef = item.effect;
      if (ef.allXpPct) out.allXpPct += ef.allXpPct;
      if (ef.skipPenaltyRedPct) out.skipPenaltyRedPct += ef.skipPenaltyRedPct;
      if (ef.perfectDayBonusPct) out.perfectDayBonusPct += ef.perfectDayBonusPct;
      if (ef.focusToolXpPct) out.focusToolXpPct += ef.focusToolXpPct;
      if (ef.workoutXpPct) out.workoutXpPct += ef.workoutXpPct;
      if (ef.bossDmgPct) out.bossDmgPct += ef.bossDmgPct;
      if (ef.streakShield) out.streakShield += ef.streakShield;
      if (ef.statXpPct) {
        STAT_KEYS.forEach((k) => {
          if (ef.statXpPct[k]) out.statXpPct[k] += ef.statXpPct[k];
        });
      }
    });
    out.skipPenaltyRedPct = clamp(out.skipPenaltyRedPct, 0, 75);
    return out;
  }

  function previewQuestXp(q) {
    const baseXp = Number(q && q.xp) || 25;
    const fx = getActiveGearEffects();
    const bonusPct = fx.allXpPct + (fx.statXpPct[q.stat] || 0);
    const finalXp = Math.max(1, Math.round(baseXp * (1 + bonusPct / 100)));
    return { baseXp, finalXp, bonusPct };
  }

  function isBossUnlocked(boss) {
    if (!boss) return false;
    const progDay = getProgramDay();
    const xpGate = Math.ceil(boss.maxHp * 0.25);
    return boss.unlockDay <= 1 || progDay >= boss.unlockDay || state.totalXp >= xpGate;
  }

  function getBossPhaseInfo(boss, dmg = 0) {
    const hpLeft = Math.max(0, boss.maxHp - dmg);
    const hpPct = Math.round((hpLeft / boss.maxHp) * 100);
    const phases = boss.phases || [
      { minPct: 66, nameZh: '覺醒態', nameEn: 'Awakened' },
      { minPct: 31, nameZh: '狂暴態', nameEn: 'Enraged' },
      { minPct: 0, nameZh: '背水終態', nameEn: 'Final Stand' }
    ];
    let phaseIdx = 1;
    let phase = phases[0];
    if (hpPct <= 30) {
      phaseIdx = 3;
      phase = phases[2] || phases[phases.length - 1];
    } else if (hpPct <= 65) {
      phaseIdx = 2;
      phase = phases[1] || phases[0];
    }
    return { hpLeft, hpPct, phaseIdx, phase };
  }

  function getActiveBoss() {
    if (!state.bosses) state.bosses = { defeatedIds: [], damageDealt: {}, phaseReached: {}, activeBossId: 'boss_7', unlockedGearIds: [] };
    const preferred = BOSSES.find((b) => b.id === state.bosses.activeBossId);
    if (preferred && !state.bosses.defeatedIds.includes(preferred.id) && isBossUnlocked(preferred)) {
      return preferred;
    }
    const next = BOSSES.find((b) => !state.bosses.defeatedIds.includes(b.id) && isBossUnlocked(b));
    if (next) state.bosses.activeBossId = next.id;
    return next || null;
  }

  function dealBossDamage(rawDmg, opts = {}) {
    const targetBoss = opts.bossId ? BOSSES.find((b) => b.id === opts.bossId) : getActiveBoss();
    if (!targetBoss || state.bosses.defeatedIds.includes(targetBoss.id) || !isBossUnlocked(targetBoss)) return null;
    if (!state.bosses.phaseReached) state.bosses.phaseReached = {};
    if (!state.bosses.unlockedGearIds) state.bosses.unlockedGearIds = [];

    const fx = getActiveGearEffects();
    const dealt = Math.max(1, Math.round(rawDmg * (1 + fx.bossDmgPct / 100)));
    const prevDmg = state.bosses.damageDealt[targetBoss.id] || 0;
    const prevPhase = getBossPhaseInfo(targetBoss, prevDmg);
    const nextDmg = Math.min(targetBoss.maxHp, prevDmg + dealt);
    state.bosses.damageDealt[targetBoss.id] = nextDmg;
    const nextPhase = getBossPhaseInfo(targetBoss, nextDmg);
    const prevRecorded = state.bosses.phaseReached[targetBoss.id] || 1;
    const phaseChanged = nextPhase.phaseIdx > Math.max(prevPhase.phaseIdx, prevRecorded) && nextDmg < targetBoss.maxHp;
    state.bosses.phaseReached[targetBoss.id] = Math.max(prevRecorded, nextPhase.phaseIdx);

    if (opts.questLog && opts.questId) {
      opts.questLog.bossDmg[opts.questId] = { bossId: targetBoss.id, dmg: dealt };
    }

    let defeated = false;
    const rewards = [];
    if (nextDmg >= targetBoss.maxHp) {
      defeated = true;
      state.bosses.defeatedIds.push(targetBoss.id);
      grantXp(targetBoss.rewardXp, targetBoss.rewardStat || 'confidence', 35);
      rewards.push(`+${targetBoss.rewardXp} XP`);
      if (targetBoss.rewardGearId) {
        if (!state.bosses.unlockedGearIds.includes(targetBoss.rewardGearId)) {
          state.bosses.unlockedGearIds.push(targetBoss.rewardGearId);
        }
        const gItem = GEAR_ITEMS.find((g) => g.id === targetBoss.rewardGearId);
        if (gItem) rewards.push(isZh() ? gItem.nameZh : gItem.nameEn);
      }
      if (targetBoss.rewardCardId) {
        if (!state.cards.collectedIds.includes(targetBoss.rewardCardId)) {
          state.cards.collectedIds.push(targetBoss.rewardCardId);
        }
        const card = CARDS.find((c) => c.id === targetBoss.rewardCardId);
        if (card) rewards.push(isZh() ? card.titleZh : card.titleEn);
      }
      const nextBoss = BOSSES.find((b) => !state.bosses.defeatedIds.includes(b.id) && isBossUnlocked(b));
      state.bosses.activeBossId = nextBoss ? nextBoss.id : targetBoss.id;
    }

    return { boss: targetBoss, dealt, phaseChanged, newPhase: nextPhase, defeated, rewards };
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


  // ===== v9: Journey map, streak milestones, evolution, water, share card =====
  const STREAK_MILESTONES = [7, 14, 33, 47, 66, 96, 132];
  const EVOLUTION_STAGES = [
    { minLevel: 1, nameZh: '覺醒者', nameEn: 'Awakened', descZh: '破曉第一步，系統已啟動', descEn: 'First dawn step, system online' },
    { minLevel: 3, nameZh: '夜行者', nameEn: 'Night Walker', descZh: '喺夜城入面穩定前行', descEn: 'Moving steady through the night city' },
    { minLevel: 5, nameZh: '破曉騎士', nameEn: 'Dawn Knight', descZh: '自律成為你嘅武器', descEn: 'Discipline is now your weapon' },
    { minLevel: 8, nameZh: '系統主宰', nameEn: 'System Sovereign', descZh: '習慣已經自動運轉', descEn: 'Habits now run on autopilot' },
    { minLevel: 12, nameZh: '重生傳說', nameEn: 'Reborn Legend', descZh: '66 日之後嘅全新身份', descEn: 'A new identity beyond Day 66' }
  ];
  function getEvolutionStage(level) {
    let cur = EVOLUTION_STAGES[0], next = null;
    EVOLUTION_STAGES.forEach((st) => { if (level >= st.minLevel) cur = st; else if (!next) next = st; });
    return { cur, next };
  }
  function renderJourneyMapCard() {
    const zh = isZh();
    const today = todayStr();
    const start = state.programStartDate || today;
    const progDay = Math.max(1, Math.min(66, diffDays(start, today) + 1));
    const lv = getLevelInfo();
    const evo = getEvolutionStage(lv.level);
    let cells = '';
    for (let d = 1; d <= 66; d++) {
      const dateStr = addDays(start, d - 1);
      const log = state.dayLogs[dateStr];
      let cls = 'journey-cell';
      if (dateStr > today) cls += ' future';
      else if (log && log.perfectDayAwarded) cls += ' perfect';
      else if (isQualifyingDay(dateStr)) cls += ' qualified';
      else if (log && (log.completedIds.length || log.skippedIds.length)) cls += ' partial';
      else if (dateStr < today) cls += ' missed';
      if (dateStr === today) cls += ' today';
      if (dateStr === state.selectedDate) cls += ' selected';
      cells += `<button type="button" class="${cls}" data-action="select-date" data-date="${dateStr}" aria-label="Day ${d} ${dateStr}" title="Day ${d} · ${dateStr}">${d}</button>`;
    }
    const nextMs = STREAK_MILESTONES.find((m) => getStreak() < m);
    return `
      <section class="card journey-card">
        <img src="./assets-v2/character-evolution.jpg" alt="" style="width:100%;height:110px;object-fit:cover;border-radius:10px;margin-bottom:10px;" decoding="async" loading="lazy">
        <div class="row-between">
          <div>
            <div class="eyebrow eyebrow-brand">${zh ? '66 日旅程地圖' : '66-DAY JOURNEY MAP'}</div>
            <div style="font-weight:900;font-size:16px;margin-top:2px;">${zh ? `第 ${progDay} 日 · 仲有 ${Math.max(0, 66 - progDay)} 日` : `Day ${progDay} · ${Math.max(0, 66 - progDay)} days left`}</div>
          </div>
          <button class="btn btn-sm" data-action="share-progress-card">${icon('share', 14)} ${zh ? '分享圖' : 'Share'}</button>
        </div>
        <div class="journey-grid">${cells}</div>
        <div class="journey-legend">
          <span><i class="jl perfect"></i>${zh ? '完美日' : 'Perfect'}</span>
          <span><i class="jl qualified"></i>${zh ? '達標 ≥2' : 'Qualified'}</span>
          <span><i class="jl partial"></i>${zh ? '有進度' : 'Partial'}</span>
          <span><i class="jl missed"></i>${zh ? '未達標' : 'Missed'}</span>
          <span><i class="jl future"></i>${zh ? '未來' : 'Future'}</span>
        </div>
        <div class="row-between" style="margin-top:10px;gap:8px;flex-wrap:wrap;">
          <span class="badge-pill badge-accent">${icon('flame', 12)} ${getStreak()}D ${zh ? '連勝' : 'Streak'}${nextMs ? (zh ? ` · 下個里程碑 ${nextMs} 日` : ` · Next milestone ${nextMs}D`) : ''}</span>
          <span class="badge-pill">${zh ? '進化形態' : 'Evolution'}：${zh ? evo.cur.nameZh : evo.cur.nameEn}${evo.next ? ` → LV.${evo.next.minLevel} ${zh ? evo.next.nameZh : evo.next.nameEn}` : ''}</span>
        </div>
      </section>`;
  }
  function maybeCelebrateStreakMilestone() {
    const streak = getStreak();
    if (!STREAK_MILESTONES.includes(streak)) return false;
    if (!Array.isArray(state.celebratedStreakMilestones)) state.celebratedStreakMilestones = [];
    if (state.celebratedStreakMilestones.includes(streak)) return false;
    state.celebratedStreakMilestones.push(streak);
    const bonus = streak >= 66 ? 200 : streak >= 33 ? 120 : streak >= 14 ? 60 : 30;
    state.totalXp += bonus;
    saveState();
    const zh = isZh();
    playSfx('perfect');
    openFullscreenModal(`
      <img class="modal-fs-bg" src="./assets-v2/achievement-sunrise.jpg" alt="" decoding="async">
      <div class="modal-fs-grad"></div>
      ${renderParticlesHtml()}
      <div class="row-between">
        <span class="img-chip">${icon('flame', 13)} STREAK MILESTONE</span>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <div class="card-stack" style="gap:10px;align-items:center;">
        <div class="eyebrow eyebrow-brand">${zh ? '連勝里程碑達成' : 'STREAK MILESTONE'}</div>
        <div class="big-num" style="font-size:64px;color:var(--brand);">${streak}D</div>
        <h2 class="screen-title">${zh ? `連續 ${streak} 日達標！` : `${streak} days in a row!`}</h2>
        <p class="sub-text" style="max-width:300px;margin:0;">${zh ? '習慣正在變成你嘅身份，唔好斷鏈。' : 'The habit is becoming your identity. Do not break the chain.'}</p>
        <div class="badge-pill badge-success">+${bonus} XP ${zh ? '里程碑獎勵' : 'Milestone bonus'}</div>
      </div>
      <button class="cta-primary" data-action="close-modal">${zh ? '繼續連勝' : 'Keep the streak'}</button>
    `);
    return true;
  }
  function rerollQuest(questId) {
    const zh = isZh();
    if (state.settings.hardMode) { showToast(zh ? '硬核模式鎖定任務，唔可以重抽' : 'Hard Mode locks quests'); return; }
    const idx = state.quests.findIndex((q) => q.id === questId);
    if (idx < 0) return;
    const today = todayStr();
    const log = getDayLog(today);
    if (log.completedIds.includes(questId) || log.skippedIds.includes(questId)) {
      showToast(zh ? '今日已處理嘅任務唔可以重抽' : 'Already handled today'); return;
    }
    const cur = state.quests[idx];
    const usedTitles = new Set(state.quests.map((q) => q.titleZh));
    let pool = QUEST_BLUEPRINTS.filter((b) => !usedTitles.has(b.titleZh) && b.stat === cur.stat);
    if (!pool.length) pool = QUEST_BLUEPRINTS.filter((b) => !usedTitles.has(b.titleZh));
    if (!pool.length) { showToast(zh ? '任務庫已用晒' : 'Quest library exhausted'); return; }
    const bp = pool[Math.floor(Math.random() * pool.length)];
    state.quests[idx] = Object.assign({}, cur, {
      titleZh: bp.titleZh, titleEn: bp.titleEn, stat: bp.stat, difficulty: bp.difficulty || 'medium',
      xp: bp.xp, statXp: bp.statXp, target: bp.target || 1, step: bp.step || 1,
      unitZh: bp.unitZh || '次', unitEn: bp.unitEn || 'done', blueprintId: bp.id
    });
    ui.questMenuId = null;
    saveState(); render();
    showToast(zh ? `已重抽新任務：${bp.titleZh}` : `New quest: ${bp.titleEn}`);
  }
  function getWaterToday() {
    if (!state.tools.waterLogs || typeof state.tools.waterLogs !== 'object') state.tools.waterLogs = {};
    return state.tools.waterLogs[todayStr()] || 0;
  }
  function renderWaterTool() {
    const zh = isZh();
    const cups = getWaterToday();
    const goal = state.tools.waterGoal || 8;
    const pct = Math.min(100, Math.round((cups / goal) * 100));
    const drops = Array.from({ length: goal }, (_, i) =>
      `<span class="water-drop ${i < cups ? 'filled' : ''}">${icon('droplet', 22)}</span>`).join('');
    return `
      ${renderToolHeader(zh ? '飲水追蹤' : 'Water Tracker')}
      <section class="card card-stack" style="align-items:center;text-align:center;">
        <div class="eyebrow eyebrow-brand">HYDRATION</div>
        <div class="big-num" style="font-size:56px;">${cups}<span style="font-size:24px;color:var(--ink-2);"> / ${goal} ${zh ? '杯' : 'cups'}</span></div>
        <div class="water-drops">${drops}</div>
        <div class="progress-track" style="width:100%;"><div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#38bdf8,#2563eb);"></div></div>
        <p class="sub-text" style="margin:0;">${cups >= goal ? (zh ? '今日飲水達標，身體系統運作良好。' : 'Hydration goal reached today.') : (zh ? `仲差 ${goal - cups} 杯達標（每杯約 250ml）` : `${goal - cups} cups to go (~250ml each)`)}</p>
        <div class="row-start" style="gap:10px;">
          <button class="btn" data-action="water-remove" aria-label="-1">−1</button>
          <button class="cta-primary" style="width:auto;padding:12px 28px;" data-action="water-add">${icon('droplet', 16)} ${zh ? '飲一杯' : 'Drink a cup'}</button>
        </div>
        <div class="row-start" style="gap:6px;flex-wrap:wrap;justify-content:center;">
          <span class="muted-text" style="font-size:12px;">${zh ? '每日目標' : 'Daily goal'}:</span>
          ${[6, 8, 10, 12].map((g) => `<button class="btn btn-sm ${g === goal ? 'btn-active' : ''}" data-action="water-goal" data-goal="${g}">${g} ${zh ? '杯' : ''}</button>`).join('')}
        </div>
        <p class="muted-text" style="font-size:11px;margin:0;">${zh ? '達標當日 +15 XP（每日一次）' : '+15 XP on reaching goal (once daily)'}</p>
      </section>`;
  }
  function shareProgressCard() {
    const zh = isZh();
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 1350);
    grad.addColorStop(0, '#141417'); grad.addColorStop(1, '#070708');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = '#FF6A00'; ctx.fillRect(0, 0, 1080, 14);
    const lv = getLevelInfo();
    const progDay = Math.max(1, Math.min(66, diffDays(state.programStartDate || todayStr(), todayStr()) + 1));
    const evo = getEvolutionStage(lv.level);
    ctx.fillStyle = '#FF6A00'; ctx.font = '700 34px sans-serif';
    ctx.fillText('LIFE RESET · 66 DAY HABIT', 72, 120);
    ctx.fillStyle = '#F3EDE2'; ctx.font = 'italic 900 220px sans-serif';
    ctx.fillText('DAY ' + progDay, 64, 360);
    ctx.font = '700 44px sans-serif'; ctx.fillStyle = '#9a958c';
    ctx.fillText('/ 66', 72, 440);
    const rows = [
      [zh ? '連勝' : 'STREAK', getStreak() + (zh ? ' 日' : ' days')],
      [zh ? '等級' : 'LEVEL', 'LV.' + lv.level + ' · ' + (zh ? evo.cur.nameZh : evo.cur.nameEn)],
      [zh ? '總經驗' : 'TOTAL XP', String(state.totalXp) + ' XP'],
      [zh ? '今日任務' : 'TODAY', (getDayLog(todayStr()).completedIds.length) + ' / ' + state.quests.length]
    ];
    rows.forEach((r, i) => {
      const y = 580 + i * 150;
      ctx.fillStyle = '#1A1A1E'; ctx.fillRect(72, y - 70, 936, 120);
      ctx.strokeStyle = '#2A2A2F'; ctx.strokeRect(72, y - 70, 936, 120);
      ctx.fillStyle = '#9a958c'; ctx.font = '700 32px sans-serif'; ctx.fillText(r[0], 108, y);
      ctx.fillStyle = '#F3EDE2'; ctx.font = '900 52px sans-serif';
      ctx.textAlign = 'right'; ctx.fillText(r[1], 972, y + 6); ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#FF6A00'; ctx.font = '700 34px sans-serif';
    ctx.fillText(zh ? '唔好斷鏈 · 繼續破曉' : 'Do not break the chain', 72, 1260);
    canvas.toBlob(async (blob) => {
      if (!blob) { showToast(zh ? '生成分享圖失敗' : 'Share card failed'); return; }
      const file = new File([blob], 'life-reset-progress.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'Life Reset' }); return; } catch (e) { /* fall through */ }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'life-reset-progress.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      showToast(zh ? '分享圖已下載' : 'Progress card downloaded');
    }, 'image/png');
  }


  function renderSleepTool() {
    const zh = isZh();
    if (!state.tools.sleepLogs || typeof state.tools.sleepLogs !== 'object') state.tools.sleepLogs = {};
    const today = todayStr();
    const cur = state.tools.sleepLogs[today] || { hours: 0, quality: 0 };
    const goalH = state.tools.sleepGoalHours || 8;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(today, -i);
      const rec = state.tools.sleepLogs[d];
      days.push({ d, h: rec ? Number(rec.hours) || 0 : 0 });
    }
    const logged = days.filter((x) => x.h > 0);
    const avg = logged.length ? (logged.reduce((a, x) => a + x.h, 0) / logged.length) : 0;
    const hourChips = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10].map((h) =>
      `<button class="btn btn-sm ${cur.hours === h ? 'btn-active' : ''}" data-action="sleep-set-hours" data-hours="${h}">${h}h</button>`).join('');
    const qualityChips = [1, 2, 3, 4, 5].map((q) =>
      `<button class="btn btn-sm ${cur.quality === q ? 'btn-active' : ''}" data-action="sleep-set-quality" data-quality="${q}" aria-label="${q} ${zh ? '星' : 'stars'}"><span class="row-start" style="gap:2px;">${Array(q).fill(icon('star', 11)).join('')}</span></button>`).join('');
    const bars = days.map((x) => {
      const pct = Math.min(100, Math.round((x.h / 10) * 100));
      const hit = x.h >= goalH;
      return `<div style="flex:1;text-align:center;">
        <div style="height:90px;display:flex;align-items:flex-end;justify-content:center;">
          <div style="width:22px;height:${Math.max(4, pct)}%;border-radius:6px 6px 0 0;background:${hit ? 'linear-gradient(180deg,#FF8A3D,#FF6A00)' : 'linear-gradient(180deg,#6366f1,#3730a3)'};"></div>
        </div>
        <div class="muted-text" style="font-size:10px;margin-top:4px;">${x.d.slice(5)}</div>
        <div style="font-size:11px;font-weight:800;">${x.h ? x.h + 'h' : '—'}</div>
      </div>`;
    }).join('');
    return `
      ${renderToolHeader(zh ? '睡眠追蹤' : 'Sleep Tracker')}
      <section class="card" style="padding:0;overflow:hidden;">
        <img src="./assets-v2/sleep-night.jpg" alt="" style="width:100%;height:150px;object-fit:cover;display:block;" decoding="async">
        <div class="card-stack" style="padding:14px;align-items:center;text-align:center;">
          <div class="eyebrow eyebrow-brand">SLEEP RECOVERY</div>
          <div class="big-num" style="font-size:52px;">${cur.hours || '—'}<span style="font-size:22px;color:var(--ink-2);"> / ${goalH} ${zh ? '小時' : 'hrs'}</span></div>
          <p class="sub-text" style="margin:0;">${cur.hours >= goalH ? (zh ? '昨晚睡眠達標，恢復完成。' : 'Sleep goal reached. Fully recovered.') : (zh ? '記錄昨晚瞓咗幾多個鐘，達標 +15 XP（每日一次）' : 'Log last night sleep. Hit goal for +15 XP (once daily)')}</p>
          <div class="row-start" style="gap:6px;flex-wrap:wrap;justify-content:center;">${hourChips}</div>
          <div class="row-start" style="gap:6px;flex-wrap:wrap;justify-content:center;">
            <span class="muted-text" style="font-size:12px;">${zh ? '睡眠質素' : 'Quality'}:</span>${qualityChips}
          </div>
          <div class="row-start" style="gap:6px;flex-wrap:wrap;justify-content:center;">
            <span class="muted-text" style="font-size:12px;">${zh ? '每晚目標' : 'Nightly goal'}:</span>
            ${[7, 7.5, 8, 8.5, 9].map((g) => `<button class="btn btn-sm ${g === goalH ? 'btn-active' : ''}" data-action="sleep-goal" data-goal="${g}">${g}h</button>`).join('')}
          </div>
        </div>
      </section>
      <section class="card card-stack">
        <div class="row-between">
          <strong>${zh ? '最近 7 晚' : 'Last 7 nights'}</strong>
          <span class="badge-pill badge-accent">${zh ? '平均' : 'Avg'} ${avg ? avg.toFixed(1) + 'h' : '—'}</span>
        </div>
        <div style="display:flex;gap:6px;align-items:flex-end;">${bars}</div>
        <p class="muted-text" style="font-size:11px;margin:0;">${zh ? '橙色 = 達標夜晚。瞓得夠，聽日嘅任務先有力完成。' : 'Orange = goal reached. Sleep fuels tomorrow quests.'}</p>
      </section>`;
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

  function stepQuestProgress(dateStr, questId, direction) {
    const today = todayStr();
    if (dateStr > today) {
      showToast(t('futureNotice'));
      return;
    }
    const quest = state.quests.find((q) => q.id === questId);
    if (!quest) return;
    const log = getDayLog(dateStr);
    const target = getQuestTarget(quest);
    const step = getQuestStep(quest);
    const cur = clamp(Number(log.progress[questId]) || 0, 0, target);
    const next = clamp(cur + direction * step, 0, target);

    if (next === cur) return;

    const wasDone = log.completedIds.includes(questId);
    if (wasDone && next < target) {
      // Uncomplete cleanly first so exact earned XP is reversed, then keep updated count
      toggleQuestComplete(dateStr, questId);
      const refreshed = getDayLog(dateStr);
      refreshed.progress[questId] = next;
      saveState();
      render();
      return;
    }

    log.progress[questId] = next;
    ui.nudgeQuestId = null;

    if (!wasDone && next >= target) {
      toggleQuestComplete(dateStr, questId);
      return;
    }

    triggerHaptic([10]);
    saveState();
    render();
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
    const target = getQuestTarget(quest);

    if (doneIdx >= 0) {
      // Uncomplete and reverse exact awarded XP, stat XP, perfect day bonus, and non-defeated boss damage
      const revXp = (log.earnedXp && typeof log.earnedXp[questId] === 'number') ? log.earnedXp[questId] : quest.xp;
      const revStatXp = (log.earnedStatXp && typeof log.earnedStatXp[questId] === 'number')
        ? log.earnedStatXp[questId]
        : Math.max(1, Math.round(quest.statXp * (quest.xp > 0 ? revXp / quest.xp : 1)));
      log.completedIds.splice(doneIdx, 1);
      delete log.earnedXp[questId];
      if (log.earnedStatXp) delete log.earnedStatXp[questId];
      state.totalXp = Math.max(0, state.totalXp - revXp);
      state.statXp[quest.stat] = Math.max(0, (state.statXp[quest.stat] || 0) - revStatXp);
      log.xpNet = (log.xpNet || 0) - revXp;

      if (log.bossDmg && log.bossDmg[questId]) {
        const bd = log.bossDmg[questId];
        if (bd && bd.bossId && !state.bosses.defeatedIds.includes(bd.bossId)) {
          state.bosses.damageDealt[bd.bossId] = Math.max(0, (state.bosses.damageDealt[bd.bossId] || 0) - (bd.dmg || 0));
          const bObj = BOSSES.find((b) => b.id === bd.bossId);
          if (bObj && state.bosses.phaseReached) {
            state.bosses.phaseReached[bd.bossId] = getBossPhaseInfo(bObj, state.bosses.damageDealt[bd.bossId]).phaseIdx;
          }
        }
        delete log.bossDmg[questId];
      }

      if (log.perfectDayAwarded) {
        const revPerfect = (typeof log.perfectDayXp === 'number') ? log.perfectDayXp : PERFECT_DAY_BONUS;
        log.perfectDayAwarded = false;
        delete log.perfectDayXp;
        state.totalXp = Math.max(0, state.totalXp - revPerfect);
        log.xpNet = (log.xpNet || 0) - revPerfect;
      }
      saveState();
      render();
      return;
    }

    const actual = clamp(Number(log.progress[questId]) || 0, 0, target);
    if (target > 1 && actual <= 0) {
      ui.nudgeQuestId = questId;
      render();
      setTimeout(() => { if (ui.nudgeQuestId === questId) ui.nudgeQuestId = null; }, 1200);
      showToast(isZh()
        ? '請先按 + 記錄完成量（達標獲 100% XP，未達標按比例計 XP）'
        : 'Tap + to log quantity first (100% at target, proportional if partial)');
      return;
    }

    let baseAwardXp = quest.xp;
    let baseStatXp = quest.statXp;
    let partialPct = 100;
    if (target > 1 && actual < target) {
      const ratio = actual / target;
      partialPct = Math.max(1, Math.round(ratio * 100));
      baseAwardXp = Math.max(5, Math.round(quest.xp * ratio));
      baseStatXp = Math.max(4, Math.round(quest.statXp * ratio));
    } else if (target <= 1) {
      log.progress[questId] = 1;
    }

    const fx = getActiveGearEffects();
    const xpBonusPct = fx.allXpPct + (fx.statXpPct[quest.stat] || 0);
    const awardXp = Math.max(1, Math.round(baseAwardXp * (1 + xpBonusPct / 100)));
    const awardStatXp = Math.max(1, Math.round(baseStatXp * (1 + xpBonusPct / 100)));

    // Remove skipped marker if user comes back to complete it
    if (skipIdx >= 0) {
      log.skippedIds.splice(skipIdx, 1);
    }

    log.completedIds.push(questId);
    log.earnedXp[questId] = awardXp;
    log.earnedStatXp[questId] = awardStatXp;
    state.totalXp += awardXp;
    state.statXp[quest.stat] = (state.statXp[quest.stat] || 0) + awardStatXp;
    log.xpNet = (log.xpNet || 0) + awardXp;
    if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
    if (new Date().getHours() < 9 && (!log.earlyCountedIds || !log.earlyCountedIds.includes(questId))) {
      if (!Array.isArray(log.earlyCountedIds)) log.earlyCountedIds = [];
      log.earlyCountedIds.push(questId);
      state.metrics.earlyQuests = (state.metrics.earlyQuests || 0) + 1;
    }
    if (state.settings.hardMode && isQualifyingDay(dateStr)) {
      log.hardModeQualified = true;
    }

    // Deal automatic Boss damage from completing quest
    const bossRes = dealBossDamage(Math.max(12, Math.round(awardXp * 1.1)), { questLog: log, questId });

    // Check Perfect Day (all active quests completed on this date)
    let perfectTriggered = false;
    let perfectBonus = PERFECT_DAY_BONUS;
    if (state.quests.length > 0 && state.quests.every((q) => log.completedIds.includes(q.id)) && !log.perfectDayAwarded) {
      perfectBonus = Math.round(PERFECT_DAY_BONUS * (1 + fx.perfectDayBonusPct / 100));
      log.perfectDayAwarded = true;
      log.perfectDayXp = perfectBonus;
      state.totalXp += perfectBonus;
      log.xpNet += perfectBonus;
      perfectTriggered = true;
    }

    ui.justCompletedQuestId = questId;
    setTimeout(() => { if (ui.justCompletedQuestId === questId) ui.justCompletedQuestId = null; }, 560);

    const newLv = getLevelInfo().level;
    saveState();
    render();
    checkNewAchievementUnlocks();

    if (newLv > prevLv) {
      playSfx('levelup');
      openLevelUpModal(newLv, perfectTriggered, perfectBonus);
    } else if (perfectTriggered) {
      playSfx('perfect');
      openPerfectDayModal(perfectBonus);
    } else if (maybeCelebrateStreakMilestone()) {
      spawnFloatingXp(awardXp);
    } else {
      playSfx('quest');
      spawnFloatingXp(awardXp);
      if (bossRes && bossRes.defeated) {
        showToast(isZh()
          ? `+${awardXp} XP · 擊敗 ${bossRes.boss.nameZh}！(${bossRes.rewards.join(' · ')})`
          : `+${awardXp} XP · Defeated ${bossRes.boss.nameEn}! (${bossRes.rewards.join(' · ')})`);
      } else if (bossRes && bossRes.phaseChanged) {
        showToast(isZh()
          ? `+${awardXp} XP · Boss 進入 Phase ${bossRes.newPhase.phaseIdx}：${bossRes.newPhase.phase.nameZh}`
          : `+${awardXp} XP · Boss Phase ${bossRes.newPhase.phaseIdx}: ${bossRes.newPhase.phase.nameEn}`);
      } else {
        const bonusNote = xpBonusPct > 0 ? ` (+${xpBonusPct}%)` : '';
        const dmgNote = bossRes ? (isZh() ? ` · Boss -${bossRes.dealt}` : ` · Boss -${bossRes.dealt}`) : '';
        showToast(partialPct < 100
          ? (isZh() ? `按比例完成 (${partialPct}%) · +${awardXp} XP${dmgNote}` : `Partial (${partialPct}%) · +${awardXp} XP${dmgNote}`)
          : `+${awardXp} XP${bonusNote} · ${STAT_META[quest.stat].en} +${awardStatXp}${dmgNote}`);
      }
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

    const basePenalty = state.settings.hardMode ? HARD_SKIP_PENALTY : NORMAL_SKIP_PENALTY;
    const fx = getActiveGearEffects();
    const penalty = fx.skipPenaltyRedPct > 0
      ? Math.max(5, Math.round(basePenalty * (1 - fx.skipPenaltyRedPct / 100)))
      : basePenalty;
    log.skippedIds.push(questId);
    state.totalXp = Math.max(0, state.totalXp - penalty);
    log.xpNet = (log.xpNet || 0) - penalty;
    saveState();
    playSfx('skip');
    render();
    showToast(fx.skipPenaltyRedPct > 0
      ? (isZh() ? `已跳過任務 (-${penalty} XP · 裝備減傷 -${fx.skipPenaltyRedPct}%)` : `Quest skipped (-${penalty} XP · Gear -${fx.skipPenaltyRedPct}%)`)
      : (isZh() ? `已跳過任務 (-${penalty} XP)` : `Quest skipped (-${penalty} XP)`));
  }

  function strikeBoss(bossId) {
    const boss = BOSSES.find((b) => b.id === bossId);
    if (!boss) return;
    if (state.bosses.defeatedIds.includes(bossId)) return;

    const xpGate = Math.ceil(boss.maxHp * 0.25);
    if (!isBossUnlocked(boss)) {
      showToast(isZh() ? `需要到達 Day ${boss.unlockDay} 或累積 ${xpGate} XP 先可以挑戰！` : `Reach Day ${boss.unlockDay} or ${xpGate} XP to challenge.`);
      return;
    }

    state.bosses.activeBossId = bossId;
    const power = Math.max(40, Math.round(getOverallRating() * 2.2 + getStreak() * 12 + getLevelInfo().level * 15));
    const res = dealBossDamage(power, { bossId });
    saveState();
    render();
    checkNewAchievementUnlocks();

    if (res && res.defeated) {
      playSfx('perfect');
      showToast(isZh()
        ? `擊敗 ${boss.nameZh}！獎勵：${res.rewards.join(' · ')}`
        : `Defeated ${boss.nameEn}! Rewards: ${res.rewards.join(' · ')}`);
    } else if (res && res.phaseChanged) {
      playSfx('levelup');
      showToast(isZh()
        ? `造成 ${res.dealt} 傷害！Boss 進入 Phase ${res.newPhase.phaseIdx}：${res.newPhase.phase.nameZh}`
        : `Dealt ${res.dealt} DMG! Phase ${res.newPhase.phaseIdx}: ${res.newPhase.phase.nameEn}`);
    } else if (res) {
      playSfx('quest');
      showToast(isZh() ? `造成 ${res.dealt} 點傷害！` : `Dealt ${res.dealt} DMG!`);
    }
  }

  function toggleEquipGear(gearId) {
    const item = GEAR_ITEMS.find((g) => g.id === gearId);
    if (!item || !isGearUnlocked(item)) return;
    const zh = isZh();
    if (state.gear.equipped[item.slot] === gearId) {
      delete state.gear.equipped[item.slot];
      showToast(zh ? `已卸下 ${item.nameZh}` : `Unequipped ${item.nameEn}`);
    } else {
      state.gear.equipped[item.slot] = gearId;
      playSfx('card');
      showToast(zh ? `已裝備 ${item.nameZh} · ${item.effectZh}` : `Equipped ${item.nameEn} · ${item.effectEn}`);
    }
    saveState();
    render();
    checkNewAchievementUnlocks();
  }

  function getAchievementStatsSnapshot(st = state) {
    const logEntries = Object.entries((st && st.dayLogs) || {});
    const logs = logEntries.map(([, v]) => v);
    const totalCompleted = logs.reduce((acc, l) => acc + (l.completedIds ? l.completedIds.length : 0), 0);
    const perfectCount = logs.filter((l) => l.perfectDayAwarded).length;
    const qualDays = getQualifyingDaysCount(st);
    const streak = getStreak(st);
    const bestStreak = getBestStreak(st);
    const totalXp = Math.max(0, Number((st && st.totalXp) || 0));
    const lv = getLevelInfo(totalXp).level;
    const workouts = ((st && st.workouts && st.workouts.history) || []).length;
    const journals = ((st && st.journal) || []).length;
    const collectedIds = (st && st.cards && st.cards.collectedIds) || [];
    const cards = collectedIds.length;
    const legendaryCards = CARDS.filter((c) => c.rarity === 'legendary' && collectedIds.includes(c.id)).length;
    const focus = (st && st.tools && st.tools.focusSessions) || 0;
    const meditation = (st && st.tools && st.tools.meditationSessions) || 0;
    const bosses = ((st && st.bosses && st.bosses.defeatedIds) || []).length;
    const books = ((st && st.tools && st.tools.booksRead) || []).length;
    const gearUnlocked = GEAR_ITEMS.filter((g) => isGearUnlocked(g, st)).length;
    const equippedMap = (st && st.gear && st.gear.equipped) || {};
    const gearEquipped = Object.keys(equippedMap).filter((slot) => {
      const gid = equippedMap[slot];
      const item = GEAR_ITEMS.find((g) => g.id === gid);
      return item && isGearUnlocked(item, st);
    }).length;
    const calories = ((st && st.tools && st.tools.calorieEntries) || []).length;
    const checkIns = Object.keys((st && st.checkIns) || {}).length;
    const maxStatRating = Math.max(...STAT_KEYS.map((k) => getStatRating(k, st)));
    const challengesWon = ((st && st.season && st.season.challenges) || []).filter((ch) => Boolean(ch.rewardClaimed)).length;
    const socialSyncCount = Math.max(
      Number((st && st.metrics && st.metrics.socialSyncCount) || 0),
      ((st && st.season && st.season.friends) || []).length,
      ((st && st.season && st.season.challenges) || []).length
    );
    const hardModeDays = logs.filter((l) => Boolean(l && l.hardModeQualified)).length;
    const earlyQuests = Math.max(0, Number((st && st.metrics && st.metrics.earlyQuests) || 0));
    return {
      totalCompleted, perfectCount, qualDays, streak, bestStreak, lv, totalXp,
      workouts, journals, cards, legendaryCards, focus, meditation, bosses, books,
      gearUnlocked, gearEquipped, calories, checkIns, maxStatRating,
      challengesWon, socialSyncCount, hardModeDays, earlyQuests
    };
  }

  function getAchievementProgress(achId, st = state) {
    const s = getAchievementStatsSnapshot(st);
    const bestRun = Math.max(s.streak, s.bestStreak, s.qualDays);
    const map = {
      ach_first: [s.totalCompleted, 1],
      ach_streak3: [bestRun, 3],
      ach_streak7: [bestRun, 7],
      ach_perfect: [s.perfectCount, 1],
      ach_lv5: [s.lv, 5],
      ach_workout: [s.workouts, 1],
      ach_journal: [s.journals, 3],
      ach_cards: [s.cards, 5],
      ach_focus: [s.focus, 2],
      ach_boss: [s.bosses, 1],
      ach_book: [s.books, 3],
      ach_day21: [s.qualDays, 21],
      ach_quests10: [s.totalCompleted, 10],
      ach_quests50: [s.totalCompleted, 50],
      ach_quests100: [s.totalCompleted, 100],
      ach_streak14: [bestRun, 14],
      ach_streak30: [bestRun, 30],
      ach_lv10: [s.lv, 10],
      ach_lv20: [s.lv, 20],
      ach_boss3: [s.bosses, 3],
      ach_gear3: [s.gearUnlocked, 3],
      ach_workout5: [s.workouts, 5],
      ach_book8: [s.books, 8],
      ach_cards15: [s.cards, 15],
      ach_cards30: [s.cards, 30],
      ach_perfect3: [s.perfectCount, 3],
      ach_quests250: [s.totalCompleted, 250],
      ach_perfect7: [s.perfectCount, 7],
      ach_day33: [s.qualDays, 33],
      ach_day47: [s.qualDays, 47],
      ach_day66: [s.qualDays, 66],
      ach_early_bird: [s.earlyQuests, 3],
      ach_boss8: [s.bosses, 8],
      ach_gear_equip: [s.gearEquipped, 2],
      ach_gear8: [s.gearUnlocked, 8],
      ach_workout15: [s.workouts, 15],
      ach_book15: [s.books, 15],
      ach_card_legend: [s.legendaryCards, 1],
      ach_journal10: [s.journals, 10],
      ach_focus10: [s.focus, 10],
      ach_meditate1: [s.meditation, 1],
      ach_meditate10: [s.meditation, 10],
      ach_calorie5: [s.calories, 5],
      ach_checkin5: [s.checkIns, 5],
      ach_stat60: [s.maxStatRating, 60],
      ach_stat80: [s.maxStatRating, 80],
      ach_league_gold: [s.totalXp, 1000],
      ach_duel_win: [s.challengesWon, 1],
      ach_sync_social: [s.socialSyncCount, 1],
      ach_hardmode3: [s.hardModeDays, 3]
    };
    const [cur, target] = map[achId] || [0, 1];
    return { current: Math.min(cur, target), target, pct: clamp(Math.round((cur / Math.max(1, target)) * 100), 0, 100) };
  }

  function evaluateAchievements(st = state) {
    const unlocked = new Set();
    ACHIEVEMENTS.forEach((a) => {
      const p = getAchievementProgress(a.id, st);
      if (p.current >= p.target) unlocked.add(a.id);
    });
    return unlocked;
  }

  function showAchievementToast(ach, count = 1) {
    if (!ach || typeof document === 'undefined') return;
    const root = document.getElementById('toast-root');
    if (!root) return;
    const existing = root.querySelector('.ach-toast');
    if (existing) existing.remove();
    const zh = isZh();
    const rewardXp = Number(ach.rewardXp) || 0;
    const extraTxt = count > 1 ? (zh ? ` · 另有 ${count - 1} 項` : ` · +${count - 1} more`) : '';
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'ach-toast';
    node.dataset.action = 'ach-detail';
    node.dataset.id = ach.id;
    node.innerHTML = `
      <span class="ach-toast-icon">${icon('trophy', 16)}</span>
      <span style="min-width:0;text-align:left;flex:1;">
        <span class="eyebrow eyebrow-gold" style="display:block;">${zh ? '成就解鎖' : 'ACHIEVEMENT UNLOCKED'}${rewardXp ? ` · +${rewardXp} XP` : ''}${extraTxt}</span>
        <strong style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(zh ? ach.titleZh : ach.titleEn)}</strong>
      </span>
    `;
    root.appendChild(node);
    setTimeout(() => { node.remove(); }, 4200);
  }

  let checkingAchievements = false;
  function checkNewAchievementUnlocks() {
    if (!state.onboarded || checkingAchievements) return [];
    checkingAchievements = true;
    const newly = [];
    try {
      if (!Array.isArray(state.unlockedAchievementIds)) state.unlockedAchievementIds = [];
      if (!Array.isArray(state.claimedAchievementXpIds)) state.claimedAchievementXpIds = [];
      const currentSet = evaluateAchievements(state);
      const known = new Set(state.unlockedAchievementIds);
      const claimed = new Set(state.claimedAchievementXpIds);
      let bonusXpTotal = 0;

      ACHIEVEMENTS.forEach((a) => {
        if (currentSet.has(a.id) && !known.has(a.id)) {
          state.unlockedAchievementIds.push(a.id);
          known.add(a.id);
          newly.push(a);
          if (!claimed.has(a.id)) {
            claimed.add(a.id);
            state.claimedAchievementXpIds.push(a.id);
            bonusXpTotal += Number(a.rewardXp) || 0;
          }
        }
      });

      if (newly.length) {
        if (bonusXpTotal > 0) {
          const prevLv = getLevelInfo(state.totalXp).level;
          state.totalXp += bonusXpTotal;
          const log = getDayLog(state.selectedDate || todayStr());
          log.xpNet = (log.xpNet || 0) + bonusXpTotal;
          const newLv = getLevelInfo(state.totalXp).level;
          saveState();
          render();
          if (newLv > prevLv) openLevelUpModal(newLv);
        } else {
          saveState();
          render();
        }
        playSfx('card');
        showAchievementToast(newly[0], newly.length);
      }
    } finally {
      checkingAchievements = false;
    }
    return newly;
  }

  function computeAdaptiveStatus() {
    const today = todayStr();
    const start = state.programStartDate || today;
    const logs = state.dayLogs || {};
    const activeDatesLast7 = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(today, -i);
      const l = logs[d];
      if (l && ((l.completedIds && l.completedIds.length) || (l.skippedIds && l.skippedIds.length))) {
        activeDatesLast7.push(d);
      }
    }
    const spanFromStart = clamp(diffDays(start, today) + 1, 1, 7);
    const windowDays = activeDatesLast7.length >= 2 ? 7 : spanFromStart;
    const perDayQuests = Math.max(1, (state.quests || []).length);
    let totalCompleted = 0;
    let totalSkipped = 0;
    let qualifyingDays = 0;
    for (let i = 0; i < windowDays; i++) {
      const d = addDays(today, -i);
      const l = logs[d];
      if (l) {
        totalCompleted += Math.min(perDayQuests, (l.completedIds || []).length);
        totalSkipped += (l.skippedIds || []).length;
        if (isQualifyingDay(d)) qualifyingDays += 1;
      }
    }
    const totalPossible = Math.max(1, windowDays * perDayQuests);
    const completionRate = clamp(Math.round((totalCompleted / totalPossible) * 100), 0, 100);
    const ad = state.adaptive || { level: 'normal', lastEvaluatedDate: null, lastDismissedDate: null, lastAppliedDate: null, lastSnapshot: null };

    let tier = 'steady';
    if (windowDays === 1 && totalCompleted === 0 && totalSkipped < 2) {
      tier = 'steady';
    } else if (completionRate < 45) {
      tier = 'struggling';
    } else if (completionRate >= 80) {
      tier = 'thriving';
    }

    const dismissedRecently = ad.lastDismissedDate && diffDays(ad.lastDismissedDate, today) < 7;
    const appliedRecently = ad.lastAppliedDate && diffDays(ad.lastAppliedDate, today) < 7;
    const hasUndo = Boolean(ad.lastSnapshot && Array.isArray(ad.lastSnapshot.prevQuests));
    const showOnHome = !dismissedRecently && (!appliedRecently || hasUndo);

    return {
      windowDays,
      completionRate,
      totalCompleted,
      totalPossible,
      qualifyingDays,
      tier,
      level: ad.level || 'normal',
      hasUndo,
      appliedRecently,
      showOnHome
    };
  }

  function applyAdaptiveAdjustment(mode) {
    const zh = isZh();
    if (state.settings.hardMode) {
      showToast(zh ? '硬核模式已鎖定任務修改：請先於設定關閉 Hard Mode 先可套用。' : 'Hard Mode locks quest edits. Disable Hard Mode in Settings to apply.');
      return;
    }
    if (!state.adaptive || typeof state.adaptive !== 'object') {
      state.adaptive = { level: 'normal', lastEvaluatedDate: null, lastDismissedDate: null, lastAppliedDate: null, lastSnapshot: null };
    }
    state.adaptive.lastSnapshot = {
      appliedAt: todayStr(),
      prevLevel: state.adaptive.level || 'normal',
      prevQuests: JSON.parse(JSON.stringify(state.quests || []))
    };

    if (mode === 'relaxed') {
      state.quests.forEach((q) => {
        const target = getQuestTarget(q);
        const step = getQuestStep(q);
        if (target > 1) {
          const scaled = Math.max(step, Math.round((target * 0.75) / step) * step);
          q.target = scaled < target ? scaled : Math.max(step, target - step);
        }
        q.xp = clamp(Math.round(q.xp * 0.85), 10, 80);
        q.statXp = Math.max(8, Math.round(q.xp * 0.72));
        if (q.difficulty === 'hard') q.difficulty = 'medium';
        else if (q.difficulty === 'medium' && q.xp <= 20) q.difficulty = 'easy';
      });
      state.adaptive.level = 'relaxed';
    } else if (mode === 'intense') {
      state.quests.forEach((q) => {
        const target = getQuestTarget(q);
        const step = getQuestStep(q);
        if (target > 1) {
          const scaled = Math.max(target + step, Math.round((target * 1.25) / step) * step);
          q.target = scaled;
        }
        q.xp = clamp(Math.round(q.xp * 1.15), 10, 80);
        q.statXp = Math.max(8, Math.round(q.xp * 0.72));
        if (q.difficulty === 'easy') q.difficulty = 'medium';
        else if (q.difficulty === 'medium' && q.xp >= 45) q.difficulty = 'hard';
      });
      state.adaptive.level = 'intense';
    }

    state.adaptive.lastEvaluatedDate = todayStr();
    state.adaptive.lastAppliedDate = todayStr();
    saveState();
    playSfx('quest');
    render();
    showToast(mode === 'relaxed'
      ? (zh ? '已下調任務目標與節奏，先穩住每日達標！' : 'Scaled targets down to rebuild steady momentum!')
      : (zh ? '已提升任務挑戰度與 XP 獎勵！' : 'Scaled quest targets & XP up!'));
  }

  function undoAdaptiveAdjustment() {
    if (!state.adaptive || !state.adaptive.lastSnapshot || !Array.isArray(state.adaptive.lastSnapshot.prevQuests)) return;
    if (state.settings.hardMode) {
      showToast(isZh() ? '硬核模式已鎖定任務修改！' : 'Quest edits are locked in Hard Mode.');
      return;
    }
    state.quests = JSON.parse(JSON.stringify(state.adaptive.lastSnapshot.prevQuests));
    state.adaptive.level = state.adaptive.lastSnapshot.prevLevel || 'normal';
    state.adaptive.lastSnapshot = null;
    state.adaptive.lastAppliedDate = null;
    saveState();
    render();
    showToast(isZh() ? '已還原任務調整' : 'Adaptive adjustment undone');
  }

  function declineAdaptiveCheckin() {
    if (!state.adaptive || typeof state.adaptive !== 'object') {
      state.adaptive = { level: 'normal', lastEvaluatedDate: null, lastDismissedDate: null, lastAppliedDate: null, lastSnapshot: null };
    }
    state.adaptive.lastDismissedDate = todayStr();
    state.adaptive.lastEvaluatedDate = todayStr();
    saveState();
    render();
    showToast(isZh() ? '已保留現有設定（7 日後再檢視）' : 'Kept current targets (re-checks in 7 days)');
  }

  function computeInsightAnalytics(periodDays = 14) {
    const today = todayStr();
    const n = clamp(Number(periodDays) || 14, 7, 28);
    const questCount = Math.max(1, (state.quests || []).length);
    const logs = state.dayLogs || {};

    let curCompleted = 0;
    let prevCompleted = 0;
    let curXp = 0;
    let prevXp = 0;
    let qualInPeriod = 0;
    const catDone = { wisdom: 0, confidence: 0, strength: 0, discipline: 0, focus: 0 };
    const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
    const dailyGrid = [];

    for (let i = n - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const l = logs[d];
      const doneArr = (l && Array.isArray(l.completedIds)) ? l.completedIds : [];
      curCompleted += doneArr.length;
      curXp += Math.max(0, (l && l.xpNet) || 0);
      if (isQualifyingDay(d)) qualInPeriod += 1;

      doneArr.forEach((qid) => {
        const q = state.quests.find((x) => x.id === qid) || QUEST_BLUEPRINTS.find((x) => x.id === qid);
        if (q && catDone[q.stat] !== undefined) catDone[q.stat] += 1;
      });

      const wd = parseLocalDate(d).getDay();
      weekdayTotals[wd] += doneArr.length;
      weekdayCounts[wd] += 1;

      const status = (l && l.perfectDayAwarded) ? 'perfect'
        : (isQualifyingDay(d) ? 'qual' : (doneArr.length > 0 ? 'partial' : 'none'));
      dailyGrid.push({ date: d, count: doneArr.length, status });
    }

    for (let i = n * 2 - 1; i >= n; i--) {
      const d = addDays(today, -i);
      const l = logs[d];
      const doneArr = (l && Array.isArray(l.completedIds)) ? l.completedIds : [];
      prevCompleted += doneArr.length;
      prevXp += Math.max(0, (l && l.xpNet) || 0);
    }

    const totalPossible = n * questCount;
    const curCompRate = clamp(Math.round((curCompleted / totalPossible) * 100), 0, 100);
    const prevCompRate = clamp(Math.round((prevCompleted / totalPossible) * 100), 0, 100);
    const compDelta = curCompRate - prevCompRate;
    const xpDelta = curXp - prevXp;

    const statRatings = {};
    STAT_KEYS.forEach((k) => { statRatings[k] = getStatRating(k); });
    const sortedStats = STAT_KEYS.slice().sort((a, b) => statRatings[a] - statRatings[b]);
    const weakestStat = sortedStats[0];
    const strongestStat = sortedStats[sortedStats.length - 1];

    const categoryRates = STAT_KEYS.map((k) => {
      const activeForStat = state.quests.filter((q) => q.stat === k).length;
      const denom = Math.max(1, activeForStat * n);
      const pct = activeForStat > 0 ? clamp(Math.round((catDone[k] / denom) * 100), 0, 100) : 0;
      return { stat: k, done: catDone[k], activeCount: activeForStat, pct };
    });

    // Compute best historical streak across dayLogs
    const sortedQualDates = Object.keys(logs).filter((d) => isQualifyingDay(d)).sort();
    let bestStreak = 0;
    let run = 0;
    let prevDate = '';
    sortedQualDates.forEach((d) => {
      if (prevDate && diffDays(prevDate, d) === 1) run += 1;
      else run = 1;
      if (run > bestStreak) bestStreak = run;
      prevDate = d;
    });
    const currentStreak = getStreak();
    if (currentStreak > bestStreak) bestStreak = currentStreak;

    let bestWdIdx = 0;
    let bestWdAvg = -1;
    for (let w = 0; w < 7; w++) {
      const avg = weekdayCounts[w] ? weekdayTotals[w] / weekdayCounts[w] : 0;
      if (avg > bestWdAvg) {
        bestWdAvg = avg;
        bestWdIdx = w;
      }
    }

    return {
      periodDays: n,
      curCompleted,
      prevCompleted,
      curCompRate,
      prevCompRate,
      compDelta,
      curXp,
      prevXp,
      xpDelta,
      statRatings,
      weakestStat,
      strongestStat,
      categoryRates,
      currentStreak,
      bestStreak,
      qualifyingRate: clamp(Math.round((qualInPeriod / n) * 100), 0, 100),
      bestWeekdayIdx: bestWdIdx,
      bestWeekdayAvg: Math.round(bestWdAvg * 10) / 10,
      dailyGrid
    };
  }

  function buildInsightRecommendations(analytics) {
    const zh = isZh();
    const wkNamesZh = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const wkNamesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const recs = [];
    const weak = analytics.weakestStat;
    const weakTips = {
      wisdom: zh ? `Wisdom (${analytics.statRatings.wisdom}) 暫時最低：去「書摘」完成 1 篇原創摘要，即時賺取 +30 XP。` : `Wisdom (${analytics.statRatings.wisdom}) trails your other stats: read 1 Book Summary for +30 XP.`,
      confidence: zh ? `Confidence (${analytics.statRatings.confidence}) 有突破空間：寫一篇覆盤日記或主動攻擊目前 Boss。` : `Confidence (${analytics.statRatings.confidence}) is lowest: publish a Journal entry or strike the active Boss.`,
      strength: zh ? `Strength (${analytics.statRatings.strength}) 偏低：去「訓練」揀一個 10–20 分鐘零器材課表完成。` : `Strength (${analytics.statRatings.strength}) lags behind: log a 10–20 min workout session.`,
      discipline: zh ? `Discipline (${analytics.statRatings.discipline}) 急需加固：開一節 15 分鐘 Focus Lock 守住節奏。` : `Discipline (${analytics.statRatings.discipline}) needs reinforcement: run a 15-min Focus Lock block.`,
      focus: zh ? `Focus (${analytics.statRatings.focus}) 最低：開啟番茄鐘完成 25 分鐘單任務深潛。` : `Focus (${analytics.statRatings.focus}) is lowest: complete one 25-min Pomodoro block.`
    };
    recs.push({ tag: STAT_META[weak].en, color: STAT_META[weak].color, text: weakTips[weak] });

    if (analytics.curCompleted > 0) {
      const dayLbl = zh ? wkNamesZh[analytics.bestWeekdayIdx] : wkNamesEn[analytics.bestWeekdayIdx];
      recs.push({
        tag: zh ? '節奏規律' : 'PATTERN',
        color: 'var(--brand)',
        text: zh
          ? `你近 ${analytics.periodDays} 日表現最好係 ${dayLbl}（日均 ${analytics.bestWeekdayAvg} 項）；把最難任務放喺呢段黃金節奏做更穩。`
          : `Your strongest day over ${analytics.periodDays}D is ${dayLbl} (${analytics.bestWeekdayAvg} quests/day). Anchor hard quests there.`
      });
    }

    const unequippedUnlocked = GEAR_ITEMS.filter((g) => isGearUnlocked(g) && !state.gear.equipped[g.slot]);
    if (unequippedUnlocked.length) {
      const g = unequippedUnlocked[0];
      recs.push({
        tag: zh ? '裝備加成' : 'GEAR',
        color: 'var(--gold)',
        text: zh
          ? `你有未裝備嘅解鎖裝備「${g.nameZh}」（${g.effectZh}），去 Character 分頁裝備即時生效。`
          : `Unlocked gear "${g.nameEn}" (${g.effectEn}) is unequipped—equip it on Character tab.`
      });
    }

    if (analytics.curCompRate < 50) {
      recs.push({
        tag: zh ? '自適應建議' : 'CALIBRATE',
        color: 'var(--up)',
        text: zh
          ? `近期完成率 ${analytics.curCompRate}%：可使用下方「自適應校準」把目標縮小 25% 先重建連勝。`
          : `Recent completion is ${analytics.curCompRate}%: use Adaptive Check-in to scale targets down 25% and rebuild streak.`
      });
    } else if (analytics.compDelta >= 10) {
      recs.push({
        tag: zh ? '上升動能' : 'MOMENTUM',
        color: 'var(--up)',
        text: zh
          ? `對比上一週期完成率升咗 +${analytics.compDelta}%！維持每日 ≥2 項即可穩定推進 70% 達標。`
          : `Completion rose +${analytics.compDelta}% vs prior period! Keep clearing ≥2 quests/day toward 70%.`
      });
    }

    return recs;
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
    const ageGroup = ans.ageGroup || '18-24';
    const activity = ans.activityLevel || 'light';
    const venue = ans.trainingVenue || 'home_none';
    const bodyGoal = ans.bodyGoal || 'maintain';
    const dietHabit = ans.dietHabit || 'irregular';
    const waterCups = Number(ans.waterCups) || 5;
    const studyGoal = ans.studyGoal || 'reading_habit';
    const social = ans.socialConfidence || 'growing';
    const bedTime = draft.bedTime || ans.bedTime || '23:30';
    const wakeTime = draft.wakeTime || '07:00';

    const sqMod = sq === 'good' ? { d: 4, f: 2 } : (sq === 'poor' ? { d: -3, f: -2 } : { d: 0, f: 0 });
    const exMod = (exStyle === 'gym' || exStyle === 'cardio') ? 4 : (exStyle === 'none' ? -2 : 1);
    const actMod = { sedentary: -4, light: 0, moderate: 3, active: 5 }[activity] || 0;
    const venueMod = { home_none: 0, home_dumbbells: 2, outdoor: 2, gym: 4 }[venue] || 0;
    const bodyMod = { lean: 1, muscle: 2, endurance: 2, maintain: 0 }[bodyGoal] || 0;
    const dietMod = { sugary_snacks: -3, irregular: -2, balanced: 2, high_protein: 4 }[dietHabit] || 0;
    const waterMod = waterCups >= 7 ? 2 : (waterCups <= 3 ? -2 : 0);
    const bedHour = Number(String(bedTime).split(':')[0]);
    const wakeHour = Number(String(wakeTime).split(':')[0]);
    const scheduleMod = (bedHour >= 21 && bedHour <= 23 ? 2 : (bedHour >= 0 && bedHour <= 2 ? -3 : 0))
      + (wakeHour >= 5 && wakeHour <= 7 ? 2 : (wakeHour >= 9 ? -2 : 0));
    const studyWisMod = { exam_grades: 3, coding_skill: 4, language: 3, reading_habit: 2 }[studyGoal] || 2;
    const studyFocMod = { exam_grades: 3, coding_skill: 3, language: 2, reading_habit: 1 }[studyGoal] || 1;
    const ageWisMod = { under18: 0, '18-24': 1, '25-34': 2, '35+': 3 }[ageGroup] || 1;
    const socialMod = { shy: -4, situational: -1, growing: 2, outgoing: 5 }[social] || 0;
    const blkMod = blocker === 'phone' ? { f: -2, d: 0 }
      : (blocker === 'procrastination' ? { f: 0, d: -2 }
      : (blocker === 'fatigue' ? { f: -1, d: -2 } : { f: 0, d: 0 }));

    const base = {
      wisdom: clamp(20 + Math.round((ans.readingMinutes || 10) * 0.42) + studyWisMod + ageWisMod + cls.bonus.wisdom, 16, 58),
      confidence: clamp(19 + (ans.confidenceLevel || 3) * 4 + socialMod + cls.bonus.confidence, 16, 58),
      strength: clamp(18 + (ans.exercisePerWeek || 2) * 3 + exMod + actMod + venueMod + bodyMod + cls.bonus.strength, 16, 58),
      discipline: clamp(17 + (ans.disciplineLevel || 3) * 4 + ((ans.sleepHours || 7) >= 7 ? 4 : -1) - Math.max(0, (ans.screenHours || 4) - 4) * 2 + sqMod.d + dietMod + waterMod + scheduleMod + blkMod.d + cls.bonus.discipline, 15, 58),
      focus: clamp(17 + (ans.focusLevel || 3) * 4 - Math.max(0, (ans.screenHours || 4) - 3) * 2 + sqMod.f + studyFocMod + blkMod.f + cls.bonus.focus, 15, 58)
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

    // Build tailored quest list from blueprint pool using all onboarding signals
    const count = draft.intensity === 'steady' ? 4 : (draft.intensity === 'balanced' ? 5 : 6);
    const orderedIds = ['q_morning'];

    if (blocker === 'phone') orderedIds.push('q_detox', 'q_no_phone_am', 'q_focus');
    else if (blocker === 'procrastination') orderedIds.push('q_posture', 'q_focus_lock', 'q_focus');
    else if (blocker === 'fatigue') orderedIds.push('q_walk', 'q_stretch', 'q_water');
    else orderedIds.push('q_journal', 'q_reading');

    if (dietHabit === 'sugary_snacks') orderedIds.push('q_no_sugar', 'q_water');
    else if (dietHabit === 'irregular') orderedIds.push('q_clean_meal', 'q_water');
    if (waterCups < 7) orderedIds.push('q_water');

    if (venue === 'gym') orderedIds.push('q_workout', 'q_squats');
    else if (venue === 'outdoor' || exStyle === 'cardio') orderedIds.push('q_run', 'q_walk');
    else if (venue === 'home_dumbbells') orderedIds.push('q_pushups', 'q_workout');
    else if (exStyle === 'none' || activity === 'sedentary') orderedIds.push('q_walk', 'q_stretch');
    else orderedIds.push('q_pushups', 'q_workout');

    if (sq === 'poor' || bedHour >= 0) orderedIds.push('q_bedtime', 'q_detox');

    if (studyGoal === 'coding_skill') orderedIds.push('q_skill_project', 'q_study_block');
    else if (studyGoal === 'language') orderedIds.push('q_vocab', 'q_reading');
    else if (studyGoal === 'exam_grades') orderedIds.push('q_study_block', 'q_review_notes');
    else orderedIds.push('q_reading', 'q_book_summary');

    if (social === 'shy' || social === 'situational') orderedIds.push('q_social_hi', 'q_comfort_zone');
    else orderedIds.push('q_journal', 'q_gratitude');

    if (draft.intensity === 'intense') {
      orderedIds.unshift('q_deep_90');
      orderedIds.push('q_cold_shower', 'q_run');
    }

    if (draft.goals.includes('focus')) orderedIds.push('q_focus', 'q_pomo_2');
    if (draft.goals.includes('fitness')) orderedIds.push('q_workout', 'q_pushups');
    if (draft.goals.includes('reading')) orderedIds.push('q_reading', 'q_deep_read');
    if (draft.goals.includes('discipline')) orderedIds.push('q_detox', 'q_bedtime');
    if (draft.goals.includes('confidence')) orderedIds.push('q_posture', 'q_journal');

    orderedIds.push('q_walk', 'q_workout', 'q_focus', 'q_reading', 'q_detox', 'q_journal', 'q_posture');

    const availableMap = {};
    QUEST_BLUEPRINTS.forEach((bp) => { availableMap[bp.id] = bp; });

    const uniqueIds = [];
    orderedIds.forEach((id) => {
      if (availableMap[id] && !uniqueIds.includes(id) && uniqueIds.length < count) {
        uniqueIds.push(id);
      }
    });

    const quests = uniqueIds.map((id) => {
      const bp = availableMap[id] || QUEST_BLUEPRINTS[0];
      return Object.assign({}, bp);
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
      avatar: AVATAR_OPTIONS.some((o) => o.id === d.avatar) ? d.avatar : 'male',
      wakeTime: d.wakeTime || '07:00',
      bedTime: d.bedTime || d.answers.bedTime || '23:30',
      intensity: d.intensity,
      goals: d.goals.slice(),
      onboardingAnswers: Object.assign({}, d.answers, {
        bedTime: d.bedTime || d.answers.bedTime || '23:30'
      }),
      healthBaseline: {
        steps: Number(d.healthSteps) || 5500,
        sleepHours: Number(d.answers.sleepHours) || 7,
        workoutsPerWeek: Number(d.answers.exercisePerWeek) || 2,
        source: 'manual',
        importedAt: null,
        dataDateRange: ''
      }
    };
    state.programStartDate = today;
    state.selectedDate = today;
    state.lastActiveDate = today;
    state.baselineStats = base;
    state.projectedStats = projected;
    state.quests = quests;
    state.settings.hardMode = Boolean(d.hardMode);
    const remTime = d.reminderTime || '21:00';
    const remEnabled = d.reminderEnabled !== false;
    state.settings.reminderTime = remTime;
    state.settings.reminderEnabled = remEnabled;
    if (state.settings.reminders && state.settings.reminders.evening) {
      state.settings.reminders.evening.time = remTime;
      state.settings.reminders.evening.enabled = remEnabled;
    }
    if (!state.cards.collectedIds.length) {
      state.cards.collectedIds.push(CARDS[0].id);
      state.cards.pinnedCardId = CARDS[0].id;
    }

    saveState();
    if (typeof scheduleReminders === 'function') scheduleReminders();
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
    const demoIds = ['q_morning', 'q_pushups', 'q_focus', 'q_reading', 'q_water'];
    s.quests = demoIds.map((id) => Object.assign({}, QUEST_BLUEPRINTS.find((q) => q.id === id) || QUEST_BLUEPRINTS[0]));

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
    s.tools.meditationMinutes = 8;
    s.tools.meditationLogs = [
      { id: uid('med'), date: addDays(today, -3), programId: 'breath_basics', programName: '呼吸基礎覺察', durationMin: 3, elapsedSec: 180, xpEarned: 30, reason: 'ok' },
      { id: uid('med'), date: addDays(today, -1), programId: 'focus_reset', programName: '高壓專注重置', durationMin: 5, elapsedSec: 300, xpEarned: 40, reason: 'ok' }
    ];
    s.metrics = { earlyQuests: 2, socialSyncCount: 0 };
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

    s.unlockedAchievementIds = Array.from(evaluateAchievements(s));
    s.claimedAchievementXpIds = s.unlockedAchievementIds.slice();
    state = s;
    if (typeof document !== 'undefined') {
      const tr = document.getElementById('toast-root');
      if (tr) tr.innerHTML = '';
    }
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

  const medAmbient = {
    active: false,
    layerId: 'none',
    nodes: [],
    intervals: [],
    masterGain: null
  };

  function createNoiseBuffer(ctx, pinkTilt = false) {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0; let b1 = 0; let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (pinkTilt) {
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
      } else {
        data[i] = white * 0.35;
      }
    }
    return buffer;
  }

  function stopMeditationAmbient() {
    medAmbient.intervals.forEach((id) => clearInterval(id));
    medAmbient.intervals = [];
    medAmbient.nodes.forEach((n) => {
      try { if (typeof n.stop === 'function') n.stop(); } catch (e) { /* ignore */ }
      try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (e) { /* ignore */ }
    });
    medAmbient.nodes = [];
    medAmbient.masterGain = null;
    medAmbient.active = false;
    medAmbient.layerId = 'none';
    if (typeof window !== 'undefined') {
      window.__lrMedAudioState = { active: false, layerId: 'none', volume: timers.meditation.volume };
    }
  }

  function setMeditationAmbientVolume(vol) {
    const clamped = clamp(Number(vol), 0, 1);
    timers.meditation.volume = clamped;
    if (medAmbient.masterGain && audioCtx) {
      try {
        medAmbient.masterGain.gain.setTargetAtTime(clamped * 0.55, audioCtx.currentTime, 0.05);
      } catch (e) { /* ignore */ }
    }
    if (typeof window !== 'undefined') {
      window.__lrMedAudioState = { active: medAmbient.active, layerId: medAmbient.layerId, volume: clamped };
    }
  }

  function startMeditationAmbient(layerId = timers.meditation.ambientId) {
    stopMeditationAmbient();
    if (!layerId || layerId === 'none') return false;
    const ctx = unlockAudioContext();
    if (!ctx) return false;
    try {
      const master = ctx.createGain();
      master.gain.setValueAtTime(clamp(timers.meditation.volume, 0, 1) * 0.55, ctx.currentTime);
      master.connect(ctx.destination);
      medAmbient.masterGain = master;
      medAmbient.nodes.push(master);

      if (layerId === 'rain') {
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, false);
        src.loop = true;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(380, ctx.currentTime);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1150, ctx.currentTime);
        bp.Q.setValueAtTime(0.65, ctx.currentTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.65, ctx.currentTime);
        src.connect(hp);
        hp.connect(bp);
        bp.connect(g);
        g.connect(master);
        src.start();
        medAmbient.nodes.push(src, hp, bp, g);
      } else if (layerId === 'ocean') {
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, true);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, ctx.currentTime);
        const swellGain = ctx.createGain();
        swellGain.gain.setValueAtTime(0.45, ctx.currentTime);
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.28, ctx.currentTime);
        const filterLfo = ctx.createGain();
        filterLfo.gain.setValueAtTime(220, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(swellGain.gain);
        lfo.connect(filterLfo);
        filterLfo.connect(lp.frequency);
        src.connect(lp);
        lp.connect(swellGain);
        swellGain.connect(master);
        src.start();
        lfo.start();
        medAmbient.nodes.push(src, lp, swellGain, lfo, lfoGain, filterLfo);
      } else if (layerId === 'forest') {
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, true);
        src.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(750, ctx.currentTime);
        bp.Q.setValueAtTime(0.7, ctx.currentTime);
        const bedGain = ctx.createGain();
        bedGain.gain.setValueAtTime(0.22, ctx.currentTime);
        src.connect(bp);
        bp.connect(bedGain);
        bedGain.connect(master);
        src.start();
        medAmbient.nodes.push(src, bp, bedGain);

        const chirpBird = () => {
          if (!medAmbient.active || medAmbient.layerId !== 'forest') return;
          const now = ctx.currentTime;
          [0, 0.24].forEach((off, idx) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            const f0 = idx === 0 ? 2200 : 2550;
            osc.frequency.setValueAtTime(f0, now + off);
            osc.frequency.exponentialRampToValueAtTime(f0 * 1.42, now + off + 0.08);
            osc.frequency.exponentialRampToValueAtTime(f0 * 0.96, now + off + 0.16);
            g.gain.setValueAtTime(0.0001, now + off);
            g.gain.exponentialRampToValueAtTime(0.14, now + off + 0.03);
            g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.17);
            osc.connect(g);
            g.connect(master);
            osc.start(now + off);
            osc.stop(now + off + 0.19);
          });
        };
        chirpBird();
        medAmbient.intervals.push(setInterval(chirpBird, 2400));
      } else if (layerId === 'crickets') {
        const src = ctx.createBufferSource();
        src.buffer = createNoiseBuffer(ctx, true);
        src.loop = true;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(280, ctx.currentTime);
        const bedGain = ctx.createGain();
        bedGain.gain.setValueAtTime(0.18, ctx.currentTime);
        src.connect(lp);
        lp.connect(bedGain);
        bedGain.connect(master);
        src.start();
        medAmbient.nodes.push(src, lp, bedGain);

        const chirpCricket = () => {
          if (!medAmbient.active || medAmbient.layerId !== 'crickets') return;
          const now = ctx.currentTime;
          [0, 0.09, 0.18, 0.27].forEach((off) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(4250, now + off);
            g.gain.setValueAtTime(0.0001, now + off);
            g.gain.exponentialRampToValueAtTime(0.09, now + off + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.065);
            osc.connect(g);
            g.connect(master);
            osc.start(now + off);
            osc.stop(now + off + 0.075);
          });
        };
        chirpCricket();
        medAmbient.intervals.push(setInterval(chirpCricket, 1650));
      } else if (layerId === 'bowl') {
        const strikeBowl = () => {
          if (!medAmbient.active || medAmbient.layerId !== 'bowl') return;
          const now = ctx.currentTime;
          [[220, 0.22, 5.2], [441.5, 0.1, 4.4], [659, 0.06, 3.6]].forEach(([freq, amp, dur]) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.exponentialRampToValueAtTime(amp, now + 0.06);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            osc.connect(g);
            g.connect(master);
            osc.start(now);
            osc.stop(now + dur + 0.05);
          });
        };
        strikeBowl();
        medAmbient.intervals.push(setInterval(strikeBowl, 6200));
      }

      medAmbient.active = true;
      medAmbient.layerId = layerId;
      if (typeof window !== 'undefined') {
        window.__lrMedAudioState = { active: true, layerId, volume: timers.meditation.volume };
      }
      return true;
    } catch (e) {
      stopMeditationAmbient();
      return false;
    }
  }

  function finishMeditationSession(earlyClick = false) {
    const m = timers.meditation;
    const now = Date.now();
    const totalTargetSec = Math.max(60, (m.durationMin || 3) * 60);
    const wallElapsed = m.startedAt ? Math.floor((now - m.startedAt) / 1000) : m.elapsedSec;
    const elapsedSec = clamp(Math.max(m.elapsedSec || 0, wallElapsed || 0), 0, totalTargetSec);

    m.running = false;
    m.startedAt = 0;
    m.elapsedSec = 0;
    m.remainingSec = totalTargetSec;
    m.cueIdx = 0;
    stopMeditationAmbient();
    try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    syncWakeLock();

    const zh = isZh();
    const prog = MEDITATION_PROGRAMS.find((p) => p.id === m.programId) || MEDITATION_PROGRAMS[0];
    if (elapsedSec < 60) {
      render();
      showToast(zh
        ? `靜坐時間不足 60 秒 (${elapsedSec}s)，未達防刷門檻，本次不計入紀錄與 XP。`
        : `Session under 60s (${elapsedSec}s) — anti-farm guard: not logged or rewarded.`);
      return;
    }

    const today = todayStr();
    const logs = Array.isArray(state.tools.meditationLogs) ? state.tools.meditationLogs : [];
    const rewardedToday = logs.filter((l) => l.date === today && l.xpEarned > 0).length;
    const cooldownOk = now - (state.tools.meditationLastXpAt || 0) >= 300000;

    let xpEarned = 0;
    let reason = 'ok';
    if (!cooldownOk || rewardedToday >= 4) {
      reason = 'cooldown';
    } else {
      const fx = getActiveGearEffects();
      const baseXp = clamp(20 + Math.floor(elapsedSec / 60) * 5, 20, 45);
      xpEarned = Math.round(baseXp * (1 + fx.focusToolXpPct / 100));
      const statGain = Math.round(xpEarned * 0.65 * (1 + (fx.statXpPct.discipline || 0) / 100));
      grantXp(xpEarned, 'discipline', statGain);
      state.tools.meditationLastXpAt = now;
      playSfx('quest');
    }

    const loggedMin = Math.max(1, Math.round(elapsedSec / 60));
    state.tools.meditationSessions = (state.tools.meditationSessions || 0) + 1;
    state.tools.meditationMinutes = (state.tools.meditationMinutes || 0) + loggedMin;
    state.tools.meditationLogs = [
      ...logs.slice(-19),
      {
        id: uid('med'),
        date: today,
        programId: prog.id,
        programName: zh ? prog.nameZh : prog.nameEn,
        durationMin: loggedMin,
        elapsedSec,
        xpEarned,
        reason
      }
    ];
    saveState();
    render();
    checkNewAchievementUnlocks();
    if (xpEarned > 0) {
      showToast(zh ? `冥想完成 (${loggedMin}m)！+${xpEarned} XP` : `Meditation logged (${loggedMin}m)! +${xpEarned} XP`);
    } else {
      showToast(zh
        ? `已記錄 ${loggedMin} 分鐘冥想（5 分鐘冷卻／每日上限防刷生效，本次 +0 XP）`
        : `Logged ${loggedMin}m meditation (cooldown/daily anti-farm cap active, +0 XP)`);
    }
  }

  function onSecondTick() {
    // 1. Pomodoro
    if (timers.pomodoro.running) {
      timers.pomodoro.remainingSec -= 1;
      if (timers.pomodoro.remainingSec <= 0) {
        timers.pomodoro.running = false;
        if (timers.pomodoro.mode === 'work') {
          const fx = getActiveGearEffects();
          const xp = Math.round(35 * (1 + fx.focusToolXpPct / 100));
          const sxp = Math.round(24 * (1 + (fx.statXpPct.focus || 0) / 100));
          state.tools.focusSessions += 1;
          grantXp(xp, 'focus', sxp);
          saveState();
          checkNewAchievementUnlocks();
          showToast(isZh() ? `番茄鐘完成！獲得 +${xp} XP & Focus +${sxp}` : `Focus session complete! +${xp} XP`);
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
      timers.meditation.elapsedSec = (timers.meditation.elapsedSec || 0) + 1;
      timers.meditation.phaseSecLeft -= 1;
      const pat = BREATH_PATTERNS.find((p) => p.id === timers.meditation.patternId) || BREATH_PATTERNS[0];
      if (timers.meditation.phaseSecLeft <= 0) {
        timers.meditation.phaseIdx = (timers.meditation.phaseIdx + 1) % pat.phases.length;
        const nextPhase = pat.phases[timers.meditation.phaseIdx];
        timers.meditation.phaseSecLeft = nextPhase[1];
        const orb = document.querySelector('[data-live="breath-orb"]');
        if (orb) {
          orb.className = `breath-orb ${nextPhase[0]}`;
        }
        updateLiveText('breath-phase', nextPhase[2]);
      }

      const prog = MEDITATION_PROGRAMS.find((p) => p.id === timers.meditation.programId) || MEDITATION_PROGRAMS[0];
      const totalSec = Math.max(1, (timers.meditation.durationMin || 3) * 60);
      const pctDone = clamp(Math.round((timers.meditation.elapsedSec / totalSec) * 100), 0, 100);
      let activeCueIdx = timers.meditation.cueIdx || 0;
      for (let i = 0; i < prog.cues.length; i++) {
        if (pctDone >= prog.cues[i].atPct) activeCueIdx = i;
      }
      if (activeCueIdx !== timers.meditation.cueIdx) {
        timers.meditation.cueIdx = activeCueIdx;
        const cueObj = prog.cues[activeCueIdx];
        const cueLine = isZh() ? cueObj.zh : cueObj.en;
        updateLiveText('med-cue', cueLine);
        updateLiveText('med-cue-step', `${activeCueIdx + 1}/${prog.cues.length}`);
        speakCue(cueLine);
      }

      if (timers.meditation.remainingSec <= 0) {
        finishMeditationSession(false);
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

    // 5. Reminder check (once per minute at :00 as fallback to setTimeout timers)
    if (new Date().getSeconds() === 0) {
      checkScheduledReminder();
    }
  }

  function updateLiveText(key, value) {
    const el = document.querySelector(`[data-live="${key}"]`);
    if (el) el.textContent = value;
  }

  const REMINDER_SLOTS = [
    { key: 'morning', zh: '早間啟動提醒', en: 'Morning Kickoff' },
    { key: 'afternoon', zh: '午間檢查提醒', en: 'Afternoon Check-in' },
    { key: 'evening', zh: '晚間日常提醒', en: 'Evening Reminder' },
    { key: 'unfinishedAlert', zh: '任務未完成提醒', en: 'Unfinished Quests Alert' },
    { key: 'streakRiskAlert', zh: '連勝危機警告 (<2項)', en: 'Streak Risk Alert (<2 done)' }
  ];

  let reminderTimerIds = [];

  function ensureRemindersShape() {
    if (!state.settings.reminders || typeof state.settings.reminders !== 'object') {
      state.settings.reminders = createEmptyState().settings.reminders;
    }
    const r = state.settings.reminders;
    if (!r.lastSent || typeof r.lastSent !== 'object') r.lastSent = {};
    const defaults = createEmptyState().settings.reminders;
    REMINDER_SLOTS.forEach((s) => {
      if (!r[s.key] || typeof r[s.key] !== 'object') {
        r[s.key] = Object.assign({}, defaults[s.key]);
      }
    });
    return r;
  }

  function scheduleReminders() {
    reminderTimerIds.forEach((id) => clearTimeout(id));
    reminderTimerIds = [];
    const r = ensureRemindersShape();
    const now = new Date();

    REMINDER_SLOTS.forEach((slot) => {
      const cfg = r[slot.key];
      if (!cfg || !cfg.enabled || !cfg.time) return;
      const parts = String(cfg.time).split(':');
      const hh = Number(parts[0]);
      const mm = Number(parts[1]);
      if (!Number.isFinite(hh) || !Number.isFinite(mm)) return;
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 1);
      }
      const delayMs = target.getTime() - now.getTime();
      if (delayMs > 0 && delayMs <= 86400000 + 60000) {
        const tid = setTimeout(() => {
          fireScheduledSlot(slot.key);
        }, delayMs);
        reminderTimerIds.push(tid);
      }
    });
  }

  function getNextReminderSummary() {
    const r = ensureRemindersShape();
    const now = new Date();
    let best = null;
    REMINDER_SLOTS.forEach((slot) => {
      const cfg = r[slot.key];
      if (!cfg || !cfg.enabled || !cfg.time) return;
      const [hh, mm] = String(cfg.time).split(':').map(Number);
      if (!Number.isFinite(hh) || !Number.isFinite(mm)) return;
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
      if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
      const diffMin = Math.max(1, Math.round((target.getTime() - now.getTime()) / 60000));
      if (!best || diffMin < best.diffMin) {
        best = { slot, time: cfg.time, diffMin };
      }
    });
    return best;
  }

  function fireScheduledSlot(slotKey) {
    if (!state.onboarded) return;
    const r = ensureRemindersShape();
    const today = todayStr();
    if (r.lastSent[slotKey] === today) return;

    const log = getDayLog(today);
    const doneCount = (log.completedIds || []).length;
    const totalCount = (state.quests || []).length;

    if (slotKey === 'unfinishedAlert' && totalCount > 0 && doneCount >= totalCount) return;
    if (slotKey === 'streakRiskAlert' && doneCount >= 2) return;

    r.lastSent[slotKey] = today;
    saveState();

    const zh = isZh();
    const msgs = {
      morning: [
        zh ? 'Life Reset · 早安啟動' : 'Life Reset · Morning Kickoff',
        zh ? '新一日開始！先完成頭 1-2 項微任務建立動能。' : 'New day started! Clear your first 1-2 quests for momentum.'
      ],
      afternoon: [
        zh ? 'Life Reset · 午間檢查' : 'Life Reset · Midday Check',
        zh ? `今日已完成 ${doneCount}/${totalCount} 項任務，繼續推進！` : `Progress today: ${doneCount}/${totalCount} quests cleared.`
      ],
      evening: [
        zh ? 'Life Reset · 晚間提醒' : 'Life Reset · Evening Check-in',
        zh ? `今日進度 ${doneCount}/${totalCount}，趁睡前收尾拎滿 XP！` : `${doneCount}/${totalCount} done today. Wrap up before bed for full XP!`
      ],
      unfinishedAlert: [
        zh ? 'Life Reset · 尚有未完成任務' : 'Life Reset · Unfinished Quests',
        zh ? `今日仲有 ${Math.max(0, totalCount - doneCount)} 項未完成，把握時間清零拿 Perfect Day +50 XP！` : `${Math.max(0, totalCount - doneCount)} quests remaining today. Push for Perfect Day +50 XP!`
      ],
      streakRiskAlert: [
        zh ? 'Life Reset · 連勝危機警報' : 'Life Reset · Streak Risk Alert',
        zh ? `今日只完成 ${doneCount}/2 項！再完成 ${Math.max(1, 2 - doneCount)} 項即可保住 ${getStreak()} 日連勝。` : `Only ${doneCount}/2 qualifying quests done! Clear ${Math.max(1, 2 - doneCount)} more to protect your streak.`
      ]
    };
    const [title, body] = msgs[slotKey] || msgs.evening;
    triggerAppNotification(title, body, { tag: `lr-${slotKey}` });
    scheduleReminders();
  }

  function checkScheduledReminder() {
    const r = ensureRemindersShape();
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const today = todayStr();
    REMINDER_SLOTS.forEach((slot) => {
      const cfg = r[slot.key];
      if (cfg && cfg.enabled && cfg.time === hhmm && r.lastSent[slot.key] !== today) {
        fireScheduledSlot(slot.key);
      }
    });
  }

  function triggerAppNotification(title, body, opts = {}) {
    showToast(`${title}: ${body}`);
    const tag = opts.tag || 'life-reset-notif';
    const zh = isZh();
    const stamp = new Date().toTimeString().slice(0, 5);

    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
      ui.lastNotifStatus = zh
        ? `${stamp} · 瀏覽器未授權系統通知（已顯示頁內 Toast 提示）`
        : `${stamp} · Browser permission not granted (shown as in-app toast)`;
      if (ui.tab === 'tools' && ui.subView === 'settings') render();
      return Promise.resolve(false);
    }

    const payload = { body, icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag };

    const trySw = ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration)
      ? navigator.serviceWorker.getRegistration().then((reg) => {
          if (reg && typeof reg.showNotification === 'function') {
            return Promise.resolve(reg.showNotification(title, payload)).then(() => 'sw');
          }
          return null;
        }).catch(() => null)
      : Promise.resolve(null);

    return trySw.then((channel) => {
      if (channel === 'sw') {
        ui.lastNotifStatus = zh ? `${stamp} · 已透過 Service Worker 彈出通知` : `${stamp} · Delivered via Service Worker`;
        if (ui.tab === 'tools' && ui.subView === 'settings') render();
        return true;
      }
      try {
        new Notification(title, { body, icon: './icons/icon-192.png', tag });
        ui.lastNotifStatus = zh ? `${stamp} · 已透過 Notification API 彈出通知` : `${stamp} · Delivered via Notification API`;
        if (ui.tab === 'tools' && ui.subView === 'settings') render();
        return true;
      } catch (e) {
        ui.lastNotifStatus = zh ? `${stamp} · 此裝置環境只支援已安裝 PWA 彈窗` : `${stamp} · Installed PWA context required on this browser`;
        if (ui.tab === 'tools' && ui.subView === 'settings') render();
        return false;
      }
    });
  }

  /* =========================================================================
   * 8. MODALS & TOASTS
   * ========================================================================= */
  function showToast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    root.querySelectorAll('.toast').forEach((n) => n.remove());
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
    root.innerHTML = `<div class="modal-backdrop" role="dialog" aria-modal="true"><div class="modal-card">${innerHtml}</div></div>`;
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
    root.innerHTML = `<div class="modal-backdrop" role="dialog" aria-modal="true"><div class="modal-sheet">${innerHtml}</div></div>`;
  }

  function openFullscreenModal(innerHtml) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" role="dialog" aria-modal="true"><div class="modal-fullscreen">${innerHtml}</div></div>`;
  }

  function renderParticlesHtml() {
    const dots = [
      [14, 72, 0], [28, 80, 0.4], [46, 68, 0.8], [64, 78, 0.2], [82, 70, 1.1],
      [22, 54, 1.4], [54, 58, 0.6], [76, 52, 1.7], [38, 86, 0.9], [90, 82, 0.3]
    ];
    return `<div class="particle-layer">${dots.map(([l, tPos, d]) => `<span class="particle-dot" style="left:${l}%;top:${tPos}%;animation-delay:${d}s;"></span>`).join('')}</div>`;
  }

  function openPerfectDayModal(bonusAmt = PERFECT_DAY_BONUS) {
    const zh = isZh();
    openFullscreenModal(`
      <img class="modal-fs-bg" src="./assets-v2/hero-night-city.jpg" alt="" decoding="async">
      <div class="modal-fs-grad"></div>
      ${renderParticlesHtml()}
      <div class="row-between">
        <span class="img-chip">${icon('sparkles', 13)} PERFECT DAY</span>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <div class="card-stack" style="gap:10px;align-items:center;">
        <div class="eyebrow eyebrow-brand">${zh ? '全數達成' : 'ALL QUESTS CLEARED'}</div>
        <div class="big-num" style="font-size:56px;">+${bonusAmt} XP</div>
        <h2 class="screen-title">${t('perfectDayTitle')}</h2>
        <p class="sub-text" style="max-width:300px;margin:0;">${t('perfectDayDesc')}</p>
        <div class="img-chip" style="margin-top:4px;">${icon('flame', 14)} ${t('streakDays', getStreak())}</div>
      </div>
      <button class="cta-primary" data-action="close-modal">${zh ? '繼續破曉之路' : 'Keep Pushing'}</button>
    `);
  }

  function openLevelUpModal(newLevel, alsoPerfect, perfectBonusAmt = PERFECT_DAY_BONUS) {
    const zh = isZh();
    openFullscreenModal(`
      <img class="modal-fs-bg" src="${getCharacterImg()}" alt="" decoding="async">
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
        ${alsoPerfect ? `<div class="badge-pill badge-success">+ PERFECT DAY +${perfectBonusAmt} XP</div>` : ''}
      </div>
      <button class="cta-primary" data-action="close-modal">${zh ? '收下力量' : 'Claim Power'}</button>
    `);
  }

  function openAchievementDetailModal(achId) {
    const ach = ACHIEVEMENTS.find((a) => a.id === achId);
    if (!ach) return;
    const zh = isZh();
    const unlocked = evaluateAchievements().has(ach.id);
    const prog = getAchievementProgress(ach.id);
    const rar = getAchievementRarity(ach.id);
    const rewardXp = Number(ach.rewardXp) || 0;
    const xpClaimed = Array.isArray(state.claimedAchievementXpIds) && state.claimedAchievementXpIds.includes(ach.id);
    openModal(`
      <div class="row-between">
        <div class="row-start" style="gap:6px;flex-wrap:wrap;">
          <span class="badge-pill ${unlocked ? 'badge-gold' : ''}">${unlocked ? (zh ? '已解鎖' : 'UNLOCKED') : (zh ? '未解鎖' : 'LOCKED')} · ${rar.toUpperCase()}</span>
          ${rewardXp ? `<span class="badge-pill ${xpClaimed ? 'badge-success' : 'badge-accent'}">+${rewardXp} XP ${xpClaimed ? (zh ? '已領' : 'Claimed') : (zh ? '獎勵' : 'Reward')}</span>` : ''}
        </div>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <div style="position:relative;height:170px;border-radius:12px;overflow:hidden;border:1px solid var(--line);">
        <img src="${getAchievementImage(ach.id)}" alt="" style="width:100%;height:100%;object-fit:cover;${unlocked ? '' : 'filter:grayscale(1) brightness(0.4);'}" decoding="async" loading="lazy">
      </div>
      <h3 class="rpg-heading" style="font-size:22px;">${zh ? ach.titleZh : ach.titleEn}</h3>
      <p class="sub-text" style="margin:0;">${zh ? ach.descZh : ach.descEn}</p>
      <div class="card-2 card-stack" style="gap:6px;">
        <div class="row-between" style="font-size:12px;font-weight:800;">
          <span class="eyebrow">${zh ? '達成進度' : 'PROGRESS'}</span>
          <span style="color:${unlocked ? 'var(--gold)' : 'var(--brand-2)'};">${prog.current} / ${prog.target} (${prog.pct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill ${unlocked ? 'gold' : ''}" style="width:${prog.pct}%"></div></div>
      </div>
      <button class="cta-primary" data-action="close-modal">${t('close')}</button>
    `);
  }

  function openExerciseDetailModal(exId) {
    const ex = EXERCISES.find((e) => e.id === exId);
    if (!ex) return;
    const zh = isZh();
    const diffMap = {
      beginner: zh ? '初階 Beginner' : 'Beginner',
      intermediate: zh ? '中階 Intermediate' : 'Intermediate',
      advanced: zh ? '進階 Advanced' : 'Advanced'
    };
    const muscleMap = {
      chest: zh ? '胸部 Chest' : 'Chest',
      back: zh ? '背部 Back' : 'Back',
      legs: zh ? '下肢 Legs' : 'Legs',
      shoulders: zh ? '肩部 Shoulders' : 'Shoulders',
      arms: zh ? '手臂 Arms' : 'Arms',
      core: zh ? '核心 Core' : 'Core',
      cardio: zh ? '心肺 Cardio' : 'Cardio',
      mobility: zh ? '活動度 Mobility' : 'Mobility'
    };
    const steps = (zh ? ex.stepsZh : ex.stepsEn) || [zh ? ex.cueZh : (ex.cueEn || ex.cueZh)];
    openSheetModal(`
      <div class="row-between">
        <div class="row-start" style="gap:6px;">
          <span class="badge-pill badge-accent">${muscleMap[ex.muscle] || ex.muscle}</span>
          <span class="badge-pill">${diffMap[ex.difficulty] || ex.difficulty}</span>
        </div>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      <h3 class="section-title" style="font-size:21px;margin:2px 0 0;">${escapeHtml(zh ? ex.nameZh : ex.nameEn)}</h3>
      <div class="chip-row">
        <span class="badge-pill">${icon('dumbbell', 12)} ${escapeHtml(zh ? (ex.equipmentZh || (ex.equipmentFree ? '徒手' : '器械')) : (ex.equipmentEn || (ex.equipmentFree ? 'Bodyweight' : 'Gear')))}</span>
        <span class="badge-pill">${icon('layers', 12)} ${ex.sets} × ${ex.reps}${ex.weight ? ` · ${ex.weight}kg` : ''}</span>
      </div>
      <div class="ex-demo ex-demo-${ex.muscle}" aria-hidden="true">
        <svg viewBox="0 0 200 110" class="ex-demo-svg">
          <line x1="10" y1="96" x2="190" y2="96" class="ex-ground"/>
          <g class="ex-figure">
            <circle cx="100" cy="26" r="9" class="ex-head"/>
            <line x1="100" y1="35" x2="100" y2="62" class="ex-limb ex-torso"/>
            <line x1="100" y1="42" x2="78" y2="58" class="ex-limb ex-arm-l"/>
            <line x1="100" y1="42" x2="122" y2="58" class="ex-limb ex-arm-r"/>
            <line x1="100" y1="62" x2="86" y2="94" class="ex-limb ex-leg-l"/>
            <line x1="100" y1="62" x2="114" y2="94" class="ex-limb ex-leg-r"/>
          </g>
          <circle cx="100" cy="55" r="34" class="ex-pulse"/>
        </svg>
        <div class="ex-demo-label">${zh ? '動作節奏示範 · 跟住呼吸做' : 'FORM RHYTHM DEMO · BREATHE WITH IT'}</div>
      </div>
      <div class="card-2 card-stack" style="gap:6px;">
        <div class="eyebrow eyebrow-brand">${zh ? '動作重點' : 'FORM CUE'}</div>
        <div style="font-weight:700;font-size:13px;">${escapeHtml(zh ? ex.cueZh : (ex.cueEn || ex.cueZh))}</div>
      </div>
      <div class="card-stack" style="gap:6px;">
        <div class="eyebrow">${zh ? '標準步驟' : 'EXECUTION STEPS'}</div>
        <ol class="ex-steps">
          ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ol>
      </div>
      <div class="row-between">
        <button type="button" class="btn flex-1" data-action="close-modal">${t('close')}</button>
        <button type="button" class="cta-primary flex-1" style="min-height:44px;" data-action="wk-add-quick-close" data-id="${ex.id}">${timers.workout.active ? (zh ? '+加入訓練' : '+Add to Session') : (zh ? '單項開練' : 'Start Exercise')}</button>
      </div>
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
    const diffVal = existing ? getQuestDifficulty(existing) : 'medium';
    const targetVal = existing ? getQuestTarget(existing) : 1;
    const stepVal = existing ? getQuestStep(existing) : 1;
    const unitVal = existing ? (zh ? (existing.unitZh || '次') : (existing.unitEn || 'done')) : (zh ? '次' : 'done');
    ui.qeStat = statVal;
    ui.qeDifficulty = diffVal;
    const xpVal = existing ? existing.xp : 30;

    openSheetModal(`
      <div class="row-between">
        <div>
          <div class="eyebrow eyebrow-brand">${existing ? (zh ? '編輯任務' : 'EDIT QUEST') : (zh ? '新增任務' : 'NEW QUEST')}</div>
          <h3 class="section-title" style="font-size:20px;margin-top:2px;">${existing ? (zh ? '調整每日任務' : 'Edit Daily Quest') : t('addQuest')}</h3>
        </div>
        <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
      </div>
      ${!existing ? `
        <div class="field">
          <span class="field-label">${zh ? `從 ${QUEST_BLUEPRINTS.length} 種任務庫快速套用` : `Quick Fill from ${QUEST_BLUEPRINTS.length} Templates`}</span>
          <div class="h-scroll-chips">
            ${QUEST_BLUEPRINTS.map((bp) => `
              <button type="button" class="chip" data-action="qe-pick-blueprint" data-id="${bp.id}">
                ${statIcon(bp.stat, 12)} <span>${escapeHtml(zh ? bp.titleZh : bp.titleEn)}</span> <span class="muted-text">+${bp.xp}</span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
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
          <span class="field-label">${zh ? '難度分級 (易 10-20 · 中 25-40 · 難 50-80)' : 'Difficulty (Easy 10-20 · Med 25-40 · Hard 50-80)'}</span>
          <input id="qe-diff" type="hidden" name="difficulty" value="${diffVal}">
          <div class="segmented">
            <button type="button" class="seg-btn ${diffVal === 'easy' ? 'active' : ''}" data-action="qe-difficulty" data-val="easy">${zh ? '易 Easy' : 'Easy'}</button>
            <button type="button" class="seg-btn ${diffVal === 'medium' ? 'active' : ''}" data-action="qe-difficulty" data-val="medium">${zh ? '中 Med' : 'Med'}</button>
            <button type="button" class="seg-btn ${diffVal === 'hard' ? 'active' : ''}" data-action="qe-difficulty" data-val="hard">${zh ? '難 Hard' : 'Hard'}</button>
          </div>
        </div>
        <div class="row-between">
          <div class="field flex-1">
            <label class="field-label" for="qe-target">${zh ? '目標數量' : 'Target'}</label>
            <input id="qe-target" class="input" type="number" name="target" min="1" max="30000" value="${targetVal}" required>
          </div>
          <div class="field flex-1">
            <label class="field-label" for="qe-step">${zh ? '每次 +/-' : 'Step'}</label>
            <input id="qe-step" class="input" type="number" name="step" min="1" max="5000" value="${stepVal}" required>
          </div>
          <div class="field flex-1">
            <label class="field-label" for="qe-unit">${zh ? '單位' : 'Unit'}</label>
            <input id="qe-unit" class="input" name="unit" value="${escapeHtml(unitVal)}" maxlength="10" required>
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="qe-xp">XP (10 - 80)</label>
          <div class="row-between">
            <button type="button" class="icon-btn" data-action="qe-xp-step" data-delta="-5" aria-label="-5 XP">-5</button>
            <input id="qe-xp" class="input flex-1" type="number" name="xp" min="10" max="80" value="${xpVal}" style="text-align:center;font-weight:900;font-style:italic;" required>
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

  const AVATAR_OPTIONS = [
    { id: 'male', zh: '男主角', en: 'Male Lead', img: './assets-v2/profile-avatar-male.jpg', charImg: './assets-v2/character-male.jpg' },
    { id: 'female', zh: '女主角', en: 'Female Lead', img: './assets-v2/profile-avatar-female.jpg', charImg: './assets-v2/character-female.jpg' },
    { id: 'rogue', zh: '夜城浪人', en: 'Night Rogue', img: './assets-v2/insight-rogue-hero.jpg', charImg: './assets-v2/insight-rogue-hero.jpg' },
    { id: 'sentinel', zh: '破曉哨兵', en: 'Dawn Sentinel', img: './assets-v2/rating-side-character.jpg', charImg: './assets-v2/rating-side-character.jpg' },
    { id: 'champion', zh: '賽季冠軍', en: 'Season Champion', img: './assets-v2/achievement-season-trophy.jpg', charImg: './assets-v2/achievement-season-trophy.jpg' },
    { id: 'sage', zh: '智慧賢者', en: 'Wisdom Sage', img: './assets-v2/achievement-wisdom-book.jpg', charImg: './assets-v2/achievement-wisdom-book.jpg' }
  ];

  function getAvatar() {
    const a = state.profile && state.profile.avatar;
    return AVATAR_OPTIONS.some((o) => o.id === a) ? a : 'male';
  }

  function getAvatarImg(gender) {
    const opt = AVATAR_OPTIONS.find((o) => o.id === (gender || getAvatar()));
    return opt ? opt.img : './assets-v2/profile-avatar-male.jpg';
  }

  function getCharacterImg(gender) {
    const opt = AVATAR_OPTIONS.find((o) => o.id === (gender || getAvatar()));
    return opt ? opt.charImg : './assets-v2/character-male.jpg';
  }

  function getQuestImage(q) {
    const text = `${q.id || ''} ${q.tag || ''} ${q.titleEn || ''} ${q.titleZh || ''}`.toLowerCase();
    if (/run|walk|step|cardio|步|跑/.test(text)) return './assets-v2/quest-running.jpg';
    if (/pushup|squat|workout|gym|lift|train|hiit|stretch|運動|訓練|掌上壓|深蹲|拉伸/.test(text)) return './assets-v2/quest-pushup.jpg';
    if (/read|book|study_book|閱讀|書/.test(text)) return './assets-v2/quest-reading.jpg';
    if (/meditat|breath|cold|冥想|呼吸|冷水/.test(text)) return './assets-v2/quest-meditation.jpg';
    if (/wake|water|morning|hydrate|detox|scroll|bedtime|diet|sugar|meal|起床|水|手機|糖|餐|睡/.test(text)) return './assets-v2/quest-wake-water.jpg';
    if (/focus|study|vocab|notes|project|pomo|inbox|專注|讀書|學習|詞彙|筆記/.test(text)) return './assets-v2/quest-focus-study.jpg';
    if (/confidence|social|gratitude|voice|comfort|posture|eye_contact|help_someone|mirror|社交|自信|問候|朗讀|眼神|舒適圈|演講|感恩/.test(text)) return './assets-v2/quest-confidence.jpg';
    if (/journal|diary|日記|覆盤/.test(text)) return './assets-v2/hero-night-city.jpg';
    const byStat = {
      strength: './assets-v2/quest-pushup.jpg',
      wisdom: './assets-v2/quest-reading.jpg',
      discipline: './assets-v2/quest-wake-water.jpg',
      focus: './assets-v2/quest-focus-study.jpg',
      confidence: './assets-v2/quest-confidence.jpg'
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
      ach_day21: './assets-v2/achievement-sunrise.jpg',
      ach_quests10: './assets-v2/quest-running.jpg',
      ach_quests50: './assets-v2/insight-rogue-hero.jpg',
      ach_quests100: './assets-v2/boss.jpg',
      ach_streak14: './assets-v2/quest-meditation.jpg',
      ach_streak30: './assets-v2/achievement-sunrise.jpg',
      ach_lv10: './assets-v2/rating-side-character.jpg',
      ach_lv20: './assets-v2/hero-night-city.jpg',
      ach_boss3: './assets-v2/achievement-boss-sword.jpg',
      ach_gear3: './assets-v2/achievement-season-trophy.jpg',
      ach_workout5: './assets-v2/workout-hero.jpg',
      ach_book8: './assets-v2/achievement-wisdom-book.jpg',
      ach_cards15: './assets-v2/season-badge.jpg',
      ach_cards30: './assets-v2/character-female.jpg',
      ach_perfect3: './assets-v2/achievement-sunrise.jpg',
      ach_quests250: './assets-v2/insight-rogue-hero.jpg',
      ach_perfect7: './assets-v2/achievement-season-trophy.jpg',
      ach_day33: './assets-v2/quest-running.jpg',
      ach_day47: './assets-v2/achievement-sunrise.jpg',
      ach_day66: './assets-v2/hero-night-city.jpg',
      ach_early_bird: './assets-v2/quest-wake-water.jpg',
      ach_boss8: './assets-v2/boss.jpg',
      ach_gear_equip: './assets-v2/character-male.jpg',
      ach_gear8: './assets-v2/achievement-boss-sword.jpg',
      ach_workout15: './assets-v2/workout.jpg',
      ach_book15: './assets-v2/achievement-wisdom-book.jpg',
      ach_card_legend: './assets-v2/season-badge.jpg',
      ach_journal10: './assets-v2/quest-reading.jpg',
      ach_focus10: './assets-v2/quest-focus-study.jpg',
      ach_meditate1: './assets-v2/meditation.jpg',
      ach_meditate10: './assets-v2/quest-meditation.jpg',
      ach_calorie5: './assets-v2/quest-wake-water.jpg',
      ach_checkin5: './assets-v2/rating-side-character.jpg',
      ach_stat60: './assets-v2/insight-rogue-hero.jpg',
      ach_stat80: './assets-v2/character-female.jpg',
      ach_league_gold: './assets-v2/season-gold.jpg',
      ach_duel_win: './assets-v2/achievement-season-trophy.jpg',
      ach_sync_social: './assets-v2/quest-confidence.jpg',
      ach_hardmode3: './assets-v2/boss.jpg'
    };
    return map[id] || './assets-v2/achievement-sunrise.jpg';
  }

  function getAchievementRarity(id) {
    if (['ach_day21', 'ach_day47', 'ach_day66', 'ach_boss', 'ach_boss8', 'ach_quests100', 'ach_quests250', 'ach_streak30', 'ach_lv20', 'ach_cards30', 'ach_boss3', 'ach_stat80', 'ach_card_legend'].includes(id)) return 'gold';
    if (['ach_lv5', 'ach_lv10', 'ach_streak7', 'ach_streak14', 'ach_perfect', 'ach_perfect3', 'ach_perfect7', 'ach_quests50', 'ach_book8', 'ach_book15', 'ach_day33', 'ach_gear8', 'ach_workout15', 'ach_meditate10', 'ach_focus10', 'ach_league_gold', 'ach_duel_win', 'ach_hardmode3'].includes(id)) return 'purple';
    if (['ach_workout', 'ach_workout5', 'ach_focus', 'ach_cards', 'ach_cards15', 'ach_quests10', 'ach_gear3', 'ach_gear_equip', 'ach_journal10', 'ach_stat60', 'ach_early_bird', 'ach_checkin5'].includes(id)) return 'blue';
    return 'gray';
  }

  function getGearImage(gearId) {
    if (gearId === 'gear_crown' || gearId === 'gear_gauntlet' || gearId === 'gear_obsidian_ring') return './assets-v2/achievement-boss-sword.jpg';
    if (gearId === 'gear_tome' || gearId === 'gear_chrono_lens') return './assets-v2/achievement-wisdom-book.jpg';
    if (gearId === 'gear_sunrise') return './assets-v2/achievement-sunrise.jpg';
    if (gearId === 'gear_boots') return './assets-v2/quest-running.jpg';
    if (gearId === 'gear_cloak') return './assets-v2/quest-focus-study.jpg';
    if (gearId === 'gear_wrist') return './assets-v2/quest-wake-water.jpg';
    return './assets-v2/achievement-season-trophy.jpg';
  }

  function getGearRarity(gearId) {
    if (gearId === 'gear_sunrise' || gearId === 'gear_crown') return 'gold';
    if (gearId === 'gear_gauntlet' || gearId === 'gear_tome' || gearId === 'gear_obsidian_ring') return 'epic';
    if (gearId === 'gear_cloak' || gearId === 'gear_boots' || gearId === 'gear_chrono_lens') return 'rare';
    return 'common';
  }

  function getLeagueSubTier(xp = state.totalXp) {
    const { current, next } = getLeagueInfo(xp);
    if (!next || current.hasSub === false) return 'I';
    const pct = (xp - current.minXp) / Math.max(1, next.minXp - current.minXp);
    if (pct >= 0.67) return 'I';
    if (pct >= 0.33) return 'II';
    return 'III';
  }

  function getEquippedSeasonReward(slot) {
    const cos = (state.season && state.season.cosmetics) || {};
    const id = cos[slot];
    if (!id) return null;
    return SEASON_REWARDS.find((r) => r.id === id) || null;
  }

  function getEquippedFrameClass() {
    const rw = getEquippedSeasonReward('frameId');
    return rw ? `frame-${rw.itemKey}` : '';
  }

  function getEquippedTitleText() {
    const rw = getEquippedSeasonReward('titleId');
    if (!rw) return '';
    const raw = isZh() ? rw.titleZh : rw.titleEn;
    return raw.replace(/^(稱號：|Title:\s*)/, '');
  }

  function getEquippedWallpaperSrc() {
    const rw = getEquippedSeasonReward('wallpaperId');
    return rw ? rw.art : '';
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
    const lblStep = daysCount <= 14 ? 3 : 5;
    const labels = coords.filter((_, idx) => (idx % lblStep === 0 && (coords.length - 1 - idx) >= 2) || idx === coords.length - 1).map((c) =>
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
    const lblStep = daysCount <= 7 ? 1 : (daysCount <= 14 ? 2 : 4);
    const rects = bars.map((b, i) => {
      const barH = Math.max(3, Math.round((b.val / maxVal) * 74));
      const x = (i * colW + colW * 0.22).toFixed(1);
      const bw = (colW * 0.56).toFixed(1);
      const y = 88 - barH;
      const fill = b.date === today ? '#E8B84B' : (b.val > 0 ? 'rgba(232,184,75,0.68)' : 'rgba(255,255,255,0.08)');
      const showLbl = (i % lblStep === 0 && (bars.length - 1 - i) >= Math.max(2, Math.ceil(lblStep / 2))) || i === bars.length - 1;
      return `
        <rect x="${x}" y="${y}" width="${bw}" height="${barH}" rx="2" fill="${fill}"/>
        ${showLbl ? `<text x="${(i * colW + colW / 2).toFixed(1)}" y="106" text-anchor="middle" fill="#7C776E" font-size="9" font-weight="700">${b.label}</text>` : ''}
      `;
    }).join('');
    const avgY = (88 - clamp((avg / maxVal) * 74, 2, 74)).toFixed(1);
    const avgLblY = Math.max(12, Number(avgY) - 4);

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Daily XP Chart">
        ${rects}
        <line x1="4" y1="${avgY}" x2="${w - 4}" y2="${avgY}" stroke="#EF4444" stroke-width="1.5" stroke-dasharray="4 3"/>
        <rect x="${w - 50}" y="${avgLblY - 9}" width="46" height="12" rx="3" fill="rgba(7,7,8,0.85)"/>
        <text x="${w - 7}" y="${avgLblY}" text-anchor="end" fill="#FCA5A5" font-size="9" font-weight="800">AVG ${Math.round(avg)}</text>
      </svg>
    `;
  }

  /* =========================================================================
   * 10. SCREEN RENDERERS
   * ========================================================================= */
  function renderTopBar() {
    const dayNum = getProgramDay();
    const streak = getStreak();
    const lv = getLevelInfo();
    const frameCls = getEquippedFrameClass();
    return `
      <header class="top-bar">
        <button class="top-avatar-btn" data-action="open-profile" aria-label="Profile">
          <img class="top-avatar-img ${frameCls}" src="${getAvatarImg()}" alt="${escapeHtml(state.profile.name)}" decoding="async">
          <div style="min-width:0;">
            <div class="top-player-name">${escapeHtml(state.profile.name)}</div>
            <div class="top-sub-day">LV.${lv.level} · D${dayNum}/66${state.settings.hardMode ? ' · HARD' : ''}</div>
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
        bedTime: '23:30',
        intensity: 'balanced',
        hardMode: false,
        healthSteps: 5500,
        reminderTime: '21:00',
        reminderEnabled: true,
        answers: {
          ageGroup: '18-24',
          lifestyle: 'student',
          bodyGoal: 'maintain',
          heightCm: 170,
          weightKg: 62,
          activityLevel: 'light',
          trainingVenue: 'home_none',
          dietHabit: 'irregular',
          waterCups: 5,
          bedTime: '23:30',
          studyGoal: 'reading_habit',
          socialConfidence: 'growing',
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
    if (!d.bedTime) d.bedTime = '23:30';
    if (!d.reminderTime) d.reminderTime = '21:00';
    if (d.reminderEnabled === undefined) d.reminderEnabled = true;
    const ansDefaults = {
      ageGroup: '18-24',
      lifestyle: 'student',
      bodyGoal: 'maintain',
      heightCm: 170,
      weightKg: 62,
      activityLevel: 'light',
      trainingVenue: 'home_none',
      dietHabit: 'irregular',
      waterCups: 5,
      bedTime: '23:30',
      studyGoal: 'reading_habit',
      socialConfidence: 'growing',
      sleepQuality: 'fair',
      exerciseStyle: 'light',
      biggestBlocker: 'phone'
    };
    Object.keys(ansDefaults).forEach((k) => {
      if (d.answers[k] === undefined) d.answers[k] = ansDefaults[k];
    });

    const step = ui.onboardStep;
    const zh = isZh();

    if (step === 15) {
      return renderPaywallScreen(false);
    }

    if (step === 0) {
      return `
        <main class="main-content ob-full-wrap">
          <div class="ob-hero-full">
            <img class="ob-hero-img" src="./assets-v2/hero-night-city.jpg" alt="Life Reset night city sunrise" decoding="async" fetchpriority="high">
            <div class="ob-hero-grad"></div>
            <div class="ob-hero-top" style="display:flex;flex-direction:column;gap:8px;">
              <div class="row-between">
                <button type="button" class="icon-btn sm ob-back-btn" disabled aria-label="${t('back')}" style="opacity:0.4;cursor:default;">${icon('chevron-left', 18)}</button>
                <span class="img-chip">${icon('sunrise', 13)} STEP 1 / 16</span>
                <button class="icon-btn sm" data-action="toggle-lang" aria-label="Language" style="font-size:11px;">${zh ? 'EN' : '繁'}</button>
              </div>
              <div class="ob-bar-track"><div class="ob-bar-fill" style="width:6%"></div></div>
            </div>
            <div class="ob-hero-bottom card-stack" style="gap:14px;">
              <div>
                <div class="eyebrow eyebrow-brand">66-DAY PROGRAM</div>
                <h1 class="ob-hero-title">
                  ${zh ? '用 66 日<span class="kw">重塑</span>你嘅行動系統' : 'Rebuild Your <span class="kw">66-Day</span> System'}
                </h1>
                <p class="sub-text" style="margin:0;">
                  ${zh ? '將每日自律化成 XP、五維能力、等級同 Boss 試煉。全離線本地儲存，資料只留喺你部機。' : 'Turn daily habits into XP, 5 core stats, levels, and boss trials. 100% local & offline.'}
                </p>
              </div>
              <div class="chip-row">
                <span class="img-chip">${icon('shield', 12)} 100% OFFLINE</span>
                <span class="img-chip">${icon('zap', 12)} 5 RPG STATS</span>
                <span class="img-chip">${icon('swords', 12)} BOSS TRIALS</span>
              </div>
              <button class="cta-primary" data-action="ob-next">${zh ? '開始 66 日深度評估' : 'Begin 66-Day Assessment'}</button>
              <button class="btn btn-ghost btn-sm" style="margin:0 auto;" data-action="seed-demo">${zh ? '直接試用示範進度 (Day 12)' : 'Preview Demo Progress (Day 12)'}</button>
            </div>
          </div>
        </main>
      `;
    }

    const TOTAL_STEPS = 14;
    const TOTAL_DISPLAY_STEPS = 16;
    const pct = Math.round(((step + 1) / TOTAL_DISPLAY_STEPS) * 100);
    const a = d.answers;
    let body = '';

    const renderOptCards = (key, opts, gridClass = 'choice-grid') => `
      <div class="${gridClass}">
        ${opts.map((o) => `
          <button type="button" class="choice-card ${a[key] === o.id ? 'selected' : ''}" data-action="ob-ans-pick" data-key="${key}" data-val="${o.id}">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:13px;">${zh ? o.zh : o.en}</div>
              ${o.subZh ? `<div class="muted-text" style="font-size:11px;margin-top:2px;">${zh ? o.subZh : o.subEn}</div>` : ''}
            </div>
            <span style="flex-shrink:0;">${a[key] === o.id ? icon('check', 16) : ''}</span>
          </button>
        `).join('')}
      </div>
    `;

    if (step === 1) {
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '角色建立' : 'CHARACTER SETUP'}</div>
          <h2 class="ob-question">${zh ? '揀選角色外觀、稱呼與職業' : 'Choose your avatar, name & class'}</h2>
        </div>
        <div class="avatar-pick-grid avatar-pick-grid-6">
          ${AVATAR_OPTIONS.map((o) => `
          <button type="button" class="avatar-pick-card ${d.avatar === o.id ? 'selected' : ''}" data-action="ob-avatar" data-avatar="${o.id}">
            <img src="${o.charImg}" alt="${zh ? o.zh : o.en}" decoding="async">
            <div class="avatar-pick-meta">
              <strong style="font-size:12px;">${zh ? o.zh : o.en}</strong>
              ${d.avatar === o.id ? `<span class="img-chip" style="background:var(--cream);color:#070708;">${icon('check', 12)}</span>` : ''}
            </div>
          </button>`).join('')}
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
      const ageOpts = [
        { id: 'under18', zh: '18 歲以下', en: 'Under 18', subZh: '中學生節奏', subEn: 'Secondary school' },
        { id: '18-24', zh: '18 - 24 歲', en: '18 - 24', subZh: '大專 / 初入職場', subEn: 'College / Early career' },
        { id: '25-34', zh: '25 - 34 歲', en: '25 - 34', subZh: '事業衝刺期', subEn: 'Career builder' },
        { id: '35+', zh: '35 歲以上', en: '35+', subZh: '平衡效能與健康', subEn: 'Peak longevity' }
      ];
      const roleOpts = [
        { id: 'student', zh: '學生', en: 'Student', subZh: '兼顧課業、專注與作息', subEn: 'Study, focus & energy' },
        { id: 'worker', zh: '上班族', en: 'Working Pro', subZh: '在忙碌工時後維持訓練', subEn: 'Consistency around work' },
        { id: 'creator', zh: '創作者 / 自由工作者', en: 'Creator / Freelancer', subZh: '自訂節奏、高強度產出', subEn: 'Self-structured deep work' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '背景與生活節奏' : 'AGE & LIFESTYLE'}</div>
          <h2 class="ob-question">${zh ? '你目前處於邊個年齡層同生活階段？' : 'What is your age group & daily role?'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '年齡層' : 'Age Group'}</span>
          ${renderOptCards('ageGroup', ageOpts, 'choice-grid-2')}
        </div>
        <div class="field">
          <span class="field-label">${zh ? '日常身份' : 'Daily Role'}</span>
          ${renderOptCards('lifestyle', roleOpts)}
        </div>
      `;
    } else if (step === 3) {
      body = `
        <div class="ob-strip-img">
          <img src="./assets-v2/hero-night-city.jpg" alt="" decoding="async">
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
    } else if (step === 4) {
      const bodyOpts = [
        { id: 'lean', zh: '減脂塑形', en: 'Lean & Cut', subZh: '步數＋控糖＋有氧', subEn: 'Steps + clean diet' },
        { id: 'muscle', zh: '增肌變壯', en: 'Build Muscle', subZh: '力量組數＋高蛋白', subEn: 'Strength + protein' },
        { id: 'endurance', zh: '提升耐力體能', en: 'Stamina & Cardio', subZh: '跑步心肺＋恢復', subEn: 'Running + mobility' },
        { id: 'maintain', zh: '維持健康活力', en: 'Stay Energized', subZh: '規律活動與伸展', subEn: 'Steady movement' }
      ];
      const actOpts = [
        { id: 'sedentary', zh: '久坐為主（每日少於 4,000 步）', en: 'Mostly sedentary (<4,000 steps/day)' },
        { id: 'light', zh: '輕度活動（步行或偶爾活動）', en: 'Lightly active (walking / casual)' },
        { id: 'moderate', zh: '中等活躍（每週規律運動 2-3 次）', en: 'Moderately active (2-3 sessions/wk)' },
        { id: 'active', zh: '高度活躍（每週訓練 4 次以上）', en: 'Very active (4+ workouts/wk)' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '身體基線與活動量' : 'BODY & ACTIVITY'}</div>
          <h2 class="ob-question">${zh ? '設定你嘅體態目標與目前活動量' : 'Set your body goal & activity level'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '身體目標' : 'Body Goal'}</span>
          ${renderOptCards('bodyGoal', bodyOpts, 'choice-grid-2')}
        </div>
        <div class="row-between">
          <div class="field flex-1">
            <label class="field-label" for="ob-height">${zh ? '身高 (cm · 選填)' : 'Height (cm · opt)'}</label>
            <input id="ob-height" class="input" type="number" min="120" max="230" value="${a.heightCm}" data-ob-ans-num="heightCm">
          </div>
          <div class="field flex-1">
            <label class="field-label" for="ob-weight">${zh ? '體重 (kg · 選填)' : 'Weight (kg · opt)'}</label>
            <input id="ob-weight" class="input" type="number" min="30" max="200" value="${a.weightKg}" data-ob-ans-num="weightKg">
          </div>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '目前日常活動量' : 'Current Activity Level'}</span>
          ${renderOptCards('activityLevel', actOpts)}
        </div>
      `;
    } else if (step === 5) {
      const venueOpts = [
        { id: 'home_none', zh: '居家零器材', en: 'Home (No Gear)', subZh: '掌上壓、深蹲、核心', subEn: 'Bodyweight only' },
        { id: 'home_dumbbells', zh: '居家啞鈴 / 單槓', en: 'Home Dumbbells', subZh: '基礎負重訓練', subEn: 'Dumbbells / bands' },
        { id: 'outdoor', zh: '戶外跑步 / 公園', en: 'Outdoor / Park', subZh: '慢跑、步數、街頭徒手', subEn: 'Running & outdoor' },
        { id: 'gym', zh: '健身室全器材', en: 'Full Gym', subZh: '器械與自由重量', subEn: 'Full gym access' }
      ];
      const exOpts = [
        { id: 'none', zh: '剛起步（由每日散步與伸展開始）', en: 'Starting fresh (walks & stretch)' },
        { id: 'light', zh: '居家輕量徒手訓練', en: 'Light bodyweight sessions' },
        { id: 'cardio', zh: '跑步 / 單車 / 球類心肺', en: 'Running / cycling / sports' },
        { id: 'gym', zh: '系統重訓 / 高強度鍛鍊', en: 'Strength / high-intensity training' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '訓練場地與頻率' : 'TRAINING VENUE'}</div>
          <h2 class="ob-question">${zh ? '你平時喺邊度運動？每週想練幾多次？' : 'Where do you train & how often?'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '場地與器材' : 'Training Environment'}</span>
          ${renderOptCards('trainingVenue', venueOpts, 'choice-grid-2')}
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-ex">${zh ? '每週目標運動次數' : 'Workouts / Week'}</label>
            <span class="ob-slider-val" data-ob-val="exercisePerWeek">${a.exercisePerWeek}x</span>
          </div>
          <input id="ob-ex" class="range-input" type="range" min="0" max="7" step="1" value="${a.exercisePerWeek}" data-ob-range="exercisePerWeek">
        </div>
        <div class="field">
          <span class="field-label">${zh ? '偏好訓練模式' : 'Preferred Style'}</span>
          ${renderOptCards('exerciseStyle', exOpts)}
        </div>
      `;
    } else if (step === 6) {
      const dietOpts = [
        { id: 'sugary_snacks', zh: '常飲含糖飲料 / 宵夜零食', en: 'Frequent sugary drinks or snacks', subZh: '會自動配對「戒糖＋補水」任務', subEn: 'Adds zero-sugar & hydration quests' },
        { id: 'irregular', zh: '三餐唔定時 / 外賣居多', en: 'Irregular meals / mostly takeout', subZh: '加強均衡餐食與補水紀錄', subEn: 'Focuses on steady clean meals' },
        { id: 'balanced', zh: '大致均衡，偶爾放縱', en: 'Mostly balanced, occasional treats', subZh: '維持紀律與熱量意識', subEn: 'Maintain consistency' },
        { id: 'high_protein', zh: '有意識控糖同補充足夠蛋白質', en: 'Clean eating & protein conscious', subZh: '強化體能與自律加成', subEn: 'Boosts discipline baseline' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '飲食與補水習慣' : 'DIET & HYDRATION'}</div>
          <h2 class="ob-question">${zh ? '你而家嘅飲食同飲水習慣係點？' : 'How are your eating & hydration habits?'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '日常飲食模式' : 'Eating Pattern'}</span>
          ${renderOptCards('dietHabit', dietOpts)}
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-water">${zh ? '每日飲水杯數 (約 250ml/杯)' : 'Daily Water Intake (cups)'}</label>
            <span class="ob-slider-val" data-ob-val="waterCups">${a.waterCups}${zh ? '杯' : 'c'}</span>
          </div>
          <input id="ob-water" class="range-input" type="range" min="2" max="12" step="1" value="${a.waterCups}" data-ob-range="waterCups">
        </div>
      `;
    } else if (step === 7) {
      const actLabel = { sedentary: zh ? '低活動起步' : 'low-activity start', light: zh ? '輕量節奏' : 'light baseline', moderate: zh ? '中等活躍' : 'moderate pace', active: zh ? '高活躍度' : 'active baseline' }[a.activityLevel] || '';
      const dietNote = a.dietHabit === 'sugary_snacks'
        ? (zh ? '加上你揀咗減少含糖飲食，前 14 日嘅穩定執行最關鍵。' : 'Pairing that with trimming added sugar makes the first 14 days pivotal.')
        : (zh ? '配合每日補水與固定觸發點，大腦好快會適應新節奏。' : 'Pairing hydration cues with fixed triggers locks in your new loop.');
      body = `
        <div class="ob-insight-hero">
          <img src="./assets-v2/quest-meditation.jpg" alt="" decoding="async">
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
          <svg viewBox="0 0 320 124" width="100%" height="124" aria-label="66 day habit automaticity curve">
            <line x1="20" y1="100" x2="305" y2="100" stroke="#2A2A2F" stroke-width="1"/>
            <line x1="95" y1="14" x2="95" y2="100" stroke="#2A2A2F" stroke-dasharray="3 3"/>
            <line x1="195" y1="14" x2="195" y2="100" stroke="#2A2A2F" stroke-dasharray="3 3"/>
            <line x1="295" y1="14" x2="295" y2="100" stroke="rgba(255,106,0,0.45)" stroke-dasharray="3 3"/>
            <path d="M22,94 C72,88 100,68 155,46 C210,25 255,20 296,18" fill="none" stroke="#FF6A00" stroke-width="3" stroke-linecap="round"/>
            <circle cx="22" cy="94" r="4" fill="#F3EDE2"/>
            <circle cx="95" cy="70" r="4" fill="#FF6A00"/>
            <circle cx="195" cy="34" r="4" fill="#E8B84B"/>
            <circle cx="295" cy="18" r="5" fill="#3DDC74"/>
            <text x="20" y="116" fill="#8C8B94" font-size="9">D1</text>
            <text x="86" y="116" fill="#8C8B94" font-size="9">D21</text>
            <text x="186" y="116" fill="#8C8B94" font-size="9">D42</text>
            <text x="284" y="116" fill="#3DDC74" font-size="9" font-weight="bold">D66</text>
          </svg>
          <p class="sub-text" style="margin:0;font-size:13px;">
            ${zh
              ? `研究指出，新習慣平均要約 66 日先會由「靠意志死撐」變成自然反應。以你而家嘅${actLabel}，頭 21 日穩住每日最少 2 項任務，就最易跨過樽頸期。${dietNote}`
              : `Research shows new habits take around 66 days on average to shift from willpower to autopilot. From your ${actLabel}, hitting at least 2 quests/day for the first 21 days carries you past the steepest friction. ${dietNote}`}
          </p>
        </div>

        <div class="ob-curve-card">
          <div class="eyebrow eyebrow-gold">${zh ? '習慣迴路三部曲' : 'HABIT LOOP MECHANIC'}</div>
          <svg viewBox="0 0 320 62" width="100%" height="62" aria-label="Cue Action Reward loop">
            <rect x="6" y="10" width="88" height="42" rx="10" fill="#1A1A1E" stroke="#2A2A2F"/>
            <text x="50" y="29" text-anchor="middle" fill="#FF6A00" font-size="10" font-weight="bold">1. CUE</text>
            <text x="50" y="43" text-anchor="middle" fill="#F7F2EA" font-size="9">${zh ? '固定觸發時間' : 'Fixed Time'}</text>
            <path d="M98,31 L110,31" stroke="#FF6A00" stroke-width="2"/>
            <polygon points="109,27 115,31 109,35" fill="#FF6A00"/>
            <rect x="116" y="10" width="88" height="42" rx="10" fill="#1A1A1E" stroke="#FF6A00"/>
            <text x="160" y="29" text-anchor="middle" fill="#F3EDE2" font-size="10" font-weight="bold">2. QUEST</text>
            <text x="160" y="43" text-anchor="middle" fill="#F7F2EA" font-size="9">${zh ? '可量化目標' : 'Target Rep'}</text>
            <path d="M208,31 L220,31" stroke="#3DDC74" stroke-width="2"/>
            <polygon points="219,27 225,31 219,35" fill="#3DDC74"/>
            <rect x="226" y="10" width="88" height="42" rx="10" fill="#1A1A1E" stroke="#E8B84B"/>
            <text x="270" y="29" text-anchor="middle" fill="#E8B84B" font-size="10" font-weight="bold">3. XP + STREAK</text>
            <text x="270" y="43" text-anchor="middle" fill="#F7F2EA" font-size="9">${zh ? '即時正回饋' : 'Instant Reward'}</text>
          </svg>
        </div>
      `;
    } else if (step === 8) {
      const sleepOpts = [
        { id: 'poor', zh: '經常夜瞓 / 醒後疲倦', en: 'Irregular / wake up tired' },
        { id: 'fair', zh: '大致穩定，偶爾熬夜', en: 'Mostly steady, occasional late nights' },
        { id: 'good', zh: '作息規律、精神充足', en: 'Consistent & restorative' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '作息與睡眠' : 'SLEEP & SCHEDULE'}</div>
          <h2 class="ob-question">${zh ? '設定起床與就寢時間目標' : 'Set your wake & bedtime rhythm'}</h2>
        </div>
        <div class="row-between">
          <div class="field flex-1">
            <label class="field-label" for="ob-wake">${zh ? '目標起床時間' : 'Target Wake'}</label>
            <input id="ob-wake" class="input" type="time" value="${d.wakeTime}" data-ob-field="wakeTime">
          </div>
          <div class="field flex-1">
            <label class="field-label" for="ob-bed">${zh ? '目標就寢時間' : 'Target Bedtime'}</label>
            <input id="ob-bed" class="input" type="time" value="${d.bedTime}" data-ob-field="bedTime">
          </div>
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-sleep">${zh ? '目前平均睡眠時數' : 'Current Avg Sleep'}</label>
            <span class="ob-slider-val" data-ob-val="sleepHours">${a.sleepHours}h</span>
          </div>
          <input id="ob-sleep" class="range-input" type="range" min="4" max="10" step="0.5" value="${a.sleepHours}" data-ob-range="sleepHours">
        </div>
        <div class="field">
          <span class="field-label">${zh ? '目前睡眠質素' : 'Current Sleep Quality'}</span>
          ${renderOptCards('sleepQuality', sleepOpts)}
        </div>
      `;
    } else if (step === 9) {
      const blockerOpts = [
        { id: 'phone', zh: '夜晚或空檔無意識碌手機', en: 'Mindless phone scrolling & feeds' },
        { id: 'procrastination', zh: '成日拖到最後一刻先郁手', en: 'Procrastination before starting' },
        { id: 'fatigue', zh: '放學/放工後精力見底', en: 'Low energy after school or work' },
        { id: 'noplan', zh: '冇清晰優先次序容易三分鐘熱度', en: 'No clear daily plan or structure' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '螢幕干擾與阻力診斷' : 'SCREEN & FRICTION'}</div>
          <h2 class="ob-question">${zh ? '每日花幾多時間喺螢幕？最大阻力係咩？' : 'How much leisure screen time? What holds you back most?'}</h2>
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-screen">${zh ? '每日娛樂螢幕時間' : 'Daily Leisure Screen Time'}</label>
            <span class="ob-slider-val" data-ob-val="screenHours">${a.screenHours}h</span>
          </div>
          <input id="ob-screen" class="range-input" type="range" min="1" max="10" step="1" value="${a.screenHours}" data-ob-range="screenHours">
        </div>
        <div class="field">
          <span class="field-label">${zh ? '最大阻礙係咩？' : 'Biggest Daily Blocker'}</span>
          ${renderOptCards('biggestBlocker', blockerOpts)}
        </div>
      `;
    } else if (step === 10) {
      const studyOpts = [
        { id: 'exam_grades', zh: '學業 / 公開試成績突破', en: 'Exam & academic mastery', subZh: '配對專注複習與筆記整理', subEn: 'Study blocks & note reviews' },
        { id: 'coding_skill', zh: '程式 / 職場技能提升', en: 'Coding & technical skill', subZh: '配對深度專案練習', subEn: 'Deep skill-building blocks' },
        { id: 'language', zh: '英文 / 外語能力提升', en: 'Language fluency', subZh: '配對每日詞彙與閱讀輸入', subEn: 'Daily vocab & reading' },
        { id: 'reading_habit', zh: '建立每日閱讀與思考習慣', en: 'Daily reading & reflection', subZh: '配對書摘與頁數打卡', subEn: 'Pages & book summaries' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '學習與智慧成長' : 'LEARNING & WISDOM'}</div>
          <h2 class="ob-question">${zh ? '你想喺未來 66 日精進邊類學習？' : 'What learning goal do you want to master?'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '學習方向' : 'Learning Focus'}</span>
          ${renderOptCards('studyGoal', studyOpts)}
        </div>
        <div class="ob-slider-card">
          <div class="row-between">
            <label class="field-label" for="ob-read">${zh ? '每日目標閱讀 / 自學時間' : 'Daily Reading / Study'}</label>
            <span class="ob-slider-val" data-ob-val="readingMinutes">${a.readingMinutes}m</span>
          </div>
          <input id="ob-read" class="range-input" type="range" min="0" max="60" step="5" value="${a.readingMinutes}" data-ob-range="readingMinutes">
        </div>
      `;
    } else if (step === 11) {
      const socialOpts = [
        { id: 'shy', zh: '比較慢熱，對陌生交流會緊張', en: 'Introverted, nervous around new people', subZh: '從低壓力微笑/問候微挑戰起步', subEn: 'Starts with gentle micro-challenges' },
        { id: 'situational', zh: '熟人傾到計，場合陌生就退縮', en: 'Comfortable with friends, hesitant in groups' },
        { id: 'growing', zh: '願意主動表達，想再提升氣場', en: 'Willing to speak up & build presence' },
        { id: 'outgoing', zh: '樂於社交，想把自信帶落作品與行動', en: 'Outgoing, ready to channel into execution' }
      ];
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '社交自信與能力自評' : 'CONFIDENCE & SELF-RATING'}</div>
          <h2 class="ob-question">${zh ? '評估你嘅社交自信同三項核心狀態' : 'Rate your social confidence & core traits'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '社交與自我表達' : 'Social Confidence'}</span>
          ${renderOptCards('socialConfidence', socialOpts)}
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
      `;
    } else if (step === 12) {
      body = `
        <div>
          <div class="eyebrow eyebrow-brand">${zh ? '強度、規則與提醒排程' : 'INTENSITY, RULES & REMINDERS'}</div>
          <h2 class="ob-question">${zh ? '設定每日任務量、硬核模式與提醒' : 'Choose daily pace, Hard Mode & reminders'}</h2>
        </div>
        <div class="field">
          <span class="field-label">${zh ? '每日任務強度' : 'Program Intensity'}</span>
          <div class="segmented">
            <button type="button" class="seg-btn ${d.intensity === 'steady' ? 'active' : ''}" data-action="ob-intensity" data-val="steady">${zh ? '穩健 (4項)' : 'Steady (4)'}</button>
            <button type="button" class="seg-btn ${d.intensity === 'balanced' ? 'active' : ''}" data-action="ob-intensity" data-val="balanced">${zh ? '標準 (5項)' : 'Balanced (5)'}</button>
            <button type="button" class="seg-btn ${d.intensity === 'intense' ? 'active' : ''}" data-action="ob-intensity" data-val="intense">${zh ? '硬派 (6項)' : 'Intense (6)'}</button>
          </div>
        </div>
        <button type="button" class="choice-card ${d.hardMode ? 'selected' : ''}" data-action="ob-hardmode" style="border-color:${d.hardMode ? 'var(--cream)' : 'rgba(239,68,68,0.45)'};">
          <div>
            <div style="font-weight:800;">${zh ? '開啟硬核模式 Hard Mode' : 'Enable Hard Mode'}</div>
            <div class="muted-text">${zh ? '鎖定任務修改、跳過扣雙倍 XP、只得 1 日豁免，斷日會重設 DAY 1（保留總 XP）。' : 'Locks quest edits, 2x skip XP penalty, 1 skip day only; missed day resets Day to 1 (keeps XP).'}</div>
          </div>
          <span class="badge-pill ${d.hardMode ? 'badge-danger' : ''}">${d.hardMode ? 'ON' : 'OFF'}</span>
        </button>
        <div class="row-between">
          <div class="field flex-1">
            <label class="field-label" for="ob-rem-time">${zh ? '每日晚間提醒時間' : 'Daily Reminder'}</label>
            <input id="ob-rem-time" class="input" type="time" value="${d.reminderTime}" data-ob-field="reminderTime">
          </div>
          <div class="field flex-1">
            <label class="field-label" for="ob-steps">${zh ? '基線每日步數' : 'Baseline Steps'}</label>
            <input id="ob-steps" class="input" type="number" min="1000" max="30000" step="500" value="${d.healthSteps}" data-ob-field="healthSteps">
          </div>
        </div>
        <button type="button" class="choice-card ${d.reminderEnabled ? 'selected' : ''}" data-action="ob-toggle-reminder">
          <div>
            <div style="font-weight:800;">${zh ? '啟用每日連勝提醒' : 'Enable Streak Reminder'}</div>
            <div class="muted-text">${zh ? 'App 開啟期間到點自動提醒；可之後喺 Settings 加設早/午/危機提醒。' : 'Fires scheduled alerts while app is active; more slots in Settings.'}</div>
          </div>
          <span class="badge-pill ${d.reminderEnabled ? 'badge-success' : ''}">${d.reminderEnabled ? 'ON' : 'OFF'}</span>
        </button>
      `;
    } else if (step === 13) {
      const { base, projected } = computeOnboardingAssessment(d);
      const day1Avg = Math.round(STAT_KEYS.reduce((s, k) => s + base[k], 0) / 5);
      const day66Avg = Math.round(STAT_KEYS.reduce((s, k) => s + projected[k], 0) / 5);
      const savedHours = Math.max(33, Math.round(Math.max(1, (a.screenHours || 4) - 2) * 0.5 * 66));
      const readMins = Math.max(400, Math.max(15, a.readingMinutes || 10) * 66);
      body = `
        <div class="ob-insight-hero">
          <img src="./assets-v2/insight-rogue-hero.jpg" alt="" decoding="async">
          <div class="ob-insight-hero-txt">
            <div class="eyebrow eyebrow-brand">${zh ? '科學洞察 #2' : 'SCIENCE INSIGHT #2'}</div>
            <h2 class="screen-title" style="font-size:22px;margin-top:2px;">${zh ? '有系統 vs 靠意志力：66 日複利預測' : 'System vs Willpower: 66-Day Forecast'}</h2>
          </div>
        </div>

        <div class="ob-curve-card">
          <div class="row-between">
            <span class="eyebrow">${zh ? '成長軌跡對比' : 'TRAJECTORY COMPARISON'}</span>
            <span class="badge-pill badge-success">+${day66Avg - day1Avg} RATING</span>
          </div>
          <svg viewBox="0 0 320 120" width="100%" height="120" aria-label="System vs Willpower trajectory">
            <line x1="20" y1="98" x2="300" y2="98" stroke="#2A2A2F" stroke-width="1"/>
            <path d="M22,82 C70,74 115,84 165,88 C220,91 265,93 298,94" fill="none" stroke="#8C8B94" stroke-width="2" stroke-dasharray="4 4"/>
            <path d="M22,82 C72,72 130,52 195,34 C245,21 276,17 298,15" fill="none" stroke="#FF6A00" stroke-width="3" stroke-linecap="round"/>
            <circle cx="22" cy="82" r="4" fill="#F3EDE2"/>
            <circle cx="298" cy="15" r="5" fill="#3DDC74"/>
            <text x="150" y="22" fill="#FF6A00" font-size="9" font-weight="bold">LIFE RESET (${day66Avg})</text>
            <text x="200" y="82" fill="#8C8B94" font-size="9">${zh ? '無系統靠心情' : 'No System'}</text>
          </svg>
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
            <div class="eyebrow">${zh ? '累積學習時間' : 'STUDY VOLUME'}</div>
            <div class="big-num" style="font-size:30px;">${readMins}m</div>
            <div class="muted-text">${zh ? '66 日持續輸入累積' : 'Total focused learning'}</div>
          </div>
        </div>
      `;
    } else {
      const { base, projected, quests } = computeOnboardingAssessment(d);
      const day1Avg = Math.round(STAT_KEYS.reduce((s, k) => s + base[k], 0) / 5);
      const day66Avg = Math.round(STAT_KEYS.reduce((s, k) => s + projected[k], 0) / 5);
      const sortedStats = STAT_KEYS.slice().sort((x, y) => base[y] - base[x]);
      const topStat = sortedStats[0];
      const lowStat = sortedStats[sortedStats.length - 1];
      const cls = CLASSES.find((c) => c.id === d.classId) || CLASSES[0];

      body = `
        <div class="ob-blueprint-hero">
          <img src="${getCharacterImg(d.avatar)}" alt="" decoding="async">
          <div class="ob-blueprint-overlay">
            <div class="eyebrow eyebrow-brand">YOUR RATING</div>
            <div class="row-between" style="align-items:flex-end;margin-top:4px;">
              <div>
                <h2 class="screen-title" style="font-size:28px;">${escapeHtml(d.name || 'Challenger')}</h2>
                <div class="muted-text">${zh ? cls.nameZh : cls.nameEn}</div>
              </div>
              <div style="text-align:right;">
                <div class="eyebrow">DAY 1 → DAY 66</div>
                <div class="big-num" style="font-size:38px;">${day1Avg}<span style="color:var(--brand);margin:0 4px;">→</span>${day66Avg}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="rating-stat-list ob-compare-list">
          <div class="row-between" style="padding-bottom:6px;border-bottom:1px solid var(--line);">
            <span class="eyebrow">${zh ? 'Day 1 起點 vs Day 66 預測潛能' : 'DAY 1 BASELINE VS DAY 66 POTENTIAL'}</span>
            <div class="row-start" style="gap:8px;font-size:10px;font-weight:800;">
              <span style="color:var(--ink-2);">D1</span>
              <span style="color:var(--brand);">D66</span>
            </div>
          </div>
          ${STAT_KEYS.map((k) => {
            const d1Val = clamp(base[k], 1, 99);
            const d66Val = clamp(projected[k], 1, 99);
            const delta = d66Val - d1Val;
            return `
              <div class="ob-compare-row">
                <div class="row-between">
                  <div class="row-start">${statIcon(k, 16)}<span class="eyebrow" style="color:var(--ink);">${STAT_META[k].en}</span></div>
                  <div class="row-start" style="gap:6px;font-variant-numeric:tabular-nums;">
                    <span class="muted-text" style="font-weight:800;font-size:12px;">${d1Val}</span>
                    <span class="eyebrow eyebrow-brand">→</span>
                    <strong style="font-size:16px;color:var(--ink);">${d66Val}</strong>
                    <span class="badge-pill badge-success" style="font-size:10px;padding:1px 6px;">+${delta}</span>
                  </div>
                </div>
                <div class="ob-dual-bars">
                  <div class="ob-bar-line"><div class="ob-stat-bar-d1" style="width:${d1Val}%"></div></div>
                  <div class="ob-bar-line"><div class="ob-stat-bar-d66" style="width:${d66Val}%"></div></div>
                </div>
              </div>
            `;
          }).join('')}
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
          ${quests.map((q) => {
            const diff = q.difficulty || (q.xp <= 20 ? 'easy' : (q.xp <= 45 ? 'medium' : 'hard'));
            const tgt = Number(q.target) || 1;
            const unitTxt = tgt > 1 ? ` · ${tgt}${zh ? (q.unitZh || '次') : (q.unitEn || '')}` : '';
            return `
              <div class="quest-img-card" style="min-height:88px;">
                <img class="quest-img-bg" src="${getQuestImage(q)}" alt="" onerror="this.src='./assets-v2/hero-night-city.jpg';this.onerror=null;" decoding="async">
                <div class="quest-grad"></div>
                <div class="quest-card-inner">
                  <div class="quest-top-row">
                    <span class="img-chip">${statIcon(q.stat, 12)} ${STAT_META[q.stat].en} · ${diff.toUpperCase()}</span>
                    <span class="img-chip">+${q.xp} XP${unitTxt}</span>
                  </div>
                  <div class="quest-img-title" style="font-size:15px;">${escapeHtml(zh ? q.titleZh : q.titleEn)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    return `
      <main class="main-content ob-full-wrap">
        <div class="ob-step-wrap">
          <div class="row-between">
            <button type="button" class="icon-btn sm ob-back-btn" data-action="ob-prev" aria-label="${t('back')}">${icon('chevron-left', 18)}</button>
            <span class="eyebrow">STEP ${step + 1} / ${TOTAL_DISPLAY_STEPS}</span>
            <button class="icon-btn sm" data-action="toggle-lang" aria-label="Language" style="font-size:11px;">${zh ? 'EN' : '繁'}</button>
          </div>
          <div class="ob-bar-track"><div class="ob-bar-fill" style="width:${pct}%"></div></div>
          <div class="card-stack" style="gap:12px;">${body}</div>
          <div class="ob-sticky-cta">
            ${step < TOTAL_STEPS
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
      { zh: '11 大工具箱模組（訓練、卡路里、番茄鐘、書摘、冥想、Focus Lock、飲水、睡眠等）', en: '11 Tools Hub modules (Workout, Calories, Pomodoro, Books, Meditation, Focus Lock, Water, Sleep & more)' },
      { zh: 'Hard Mode 鐵血模式與 8 位多階段 Boss 試煉', en: 'Hard Mode discipline rules & 8 multi-phase Boss trials' },
      { zh: `${CARDS.length} 張勵志收藏卡牌、${GEAR_ITEMS.length} 件裝備與 ${ACHIEVEMENTS.length} 項實時成就`, en: `${CARDS.length} collectible cards, ${GEAR_ITEMS.length} gear items & ${ACHIEVEMENTS.length} live achievements` },
      { zh: '本地賽季 14 項獎勵、好友對決與跨裝置同步碼', en: 'Season League (14 rewards), friend duels & sync codes' },
      { zh: 'Apple Health 匯入基線與 70% 達標追蹤卡', en: 'Apple Health baseline import & 70% challenge tracker' }
    ];

    return `
      <main class="main-content no-nav paywall-wrap">
        <div class="paywall-hero">
          <img src="./assets-v2/hero-night-city.jpg" alt="Life Reset Pro" decoding="async" fetchpriority="high">
          <div class="paywall-hero-grad"></div>
          <div class="paywall-hero-top" style="flex-direction:column;align-items:stretch;gap:8px;">
            <div class="row-between">
              <button class="icon-btn sm ob-back-btn" data-action="close-paywall" aria-label="${t('back')}">${icon('chevron-left', 18)}</button>
              <span class="img-chip">${icon('crown', 13)} ${revisitMode ? 'LIFE RESET PRO' : 'STEP 16 / 16'}</span>
              <button class="icon-btn sm" data-action="toggle-lang" aria-label="Language" style="font-size:11px;">${zh ? 'EN' : '繁'}</button>
            </div>
            ${!revisitMode ? '<div class="ob-bar-track"><div class="ob-bar-fill" style="width:100%"></div></div>' : ''}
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
  function renderAdaptiveCheckinCard(compact = false) {
    const zh = isZh();
    const ad = computeAdaptiveStatus();
    if (compact && !ad.showOnHome) return '';
    const hardLocked = Boolean(state.settings && state.settings.hardMode);

    let tierBadge = zh ? '節奏穩定 STEADY' : 'STEADY PACE';
    let badgeCls = 'badge-accent';
    let headline = zh ? `近 ${ad.windowDays} 日完成率 ${ad.completionRate}%，節奏剛剛好！` : `${ad.completionRate}% over ${ad.windowDays}D — steady rhythm!`;
    let desc = zh ? '維持現有任務強度，穩定累積 70% 達標日數。' : 'Keep current targets steady and bank qualifying days.';
    let actionHtml = '';

    if (ad.tier === 'struggling') {
      tierBadge = zh ? '壓力偵測 STRUGGLING' : 'STRUGGLING';
      badgeCls = 'badge-warn';
      headline = zh ? `近 ${ad.windowDays} 日完成率 ${ad.completionRate}%：建議輕量降壓` : `${ad.completionRate}% over ${ad.windowDays}D — ease load?`;
      desc = hardLocked
        ? (zh ? '硬核模式已鎖定任務數值，無法自動縮減目標（可於設定關閉 Hard Mode 後套用）。' : 'Hard Mode locks quest edits. Disable Hard Mode in Settings to scale targets.')
        : (zh ? '一鍵把任務數量目標下調 ~25%（困難任務降一級），先穩住每日 ≥2 項連勝。' : 'One tap scales quest targets down ~25% and softens hard tiers to rebuild momentum.');
      if (!hardLocked) {
        actionHtml = `
          <button type="button" class="btn btn-sm btn-primary" data-action="adaptive-apply" data-mode="relaxed">${icon('shield', 14)} ${zh ? '套用減壓節奏 (-25%)' : 'Scale Down (-25%)'}</button>
          ${compact ? `<button type="button" class="btn btn-sm" data-action="adaptive-decline">${zh ? '維持現狀' : 'Keep Current'}</button>` : ''}
        `;
      } else if (compact) {
        actionHtml = `<button type="button" class="btn btn-sm" data-action="adaptive-decline">${t('close')}</button>`;
      }
    } else if (ad.tier === 'thriving') {
      tierBadge = zh ? '狀態大勇 THRIVING' : 'THRIVING';
      badgeCls = 'badge-success';
      headline = zh ? `近 ${ad.windowDays} 日完成率 ${ad.completionRate}%：可進階挑戰` : `${ad.completionRate}% over ${ad.windowDays}D — ready to level up?`;
      desc = hardLocked
        ? (zh ? '硬核模式已鎖定任務清單；你可保持目前完美節奏推進。' : 'Hard Mode locks quest targets; keep crushing your current list.')
        : (zh ? '一鍵把數量目標提升 ~25%（並提升任務 XP 獎勵約 +15%）。' : 'One tap boosts quest targets ~25% and scales XP rewards +15%.');
      if (!hardLocked) {
        actionHtml = `
          <button type="button" class="btn btn-sm btn-cream" data-action="adaptive-apply" data-mode="intense">${icon('trending-up', 14)} ${zh ? '提升挑戰度 (+25%)' : 'Scale Up (+25%)'}</button>
          ${compact ? `<button type="button" class="btn btn-sm" data-action="adaptive-decline">${zh ? '暫不調整' : 'Not Now'}</button>` : ''}
        `;
      } else if (compact) {
        actionHtml = `<button type="button" class="btn btn-sm" data-action="adaptive-decline">${t('close')}</button>`;
      }
    } else if (compact) {
      actionHtml = `<button type="button" class="btn btn-sm" data-action="adaptive-decline">${zh ? '收到 (7日後再檢視)' : 'OK (Re-check 7D)'}</button>`;
    }

    return `
      <section class="card adaptive-card tier-${ad.tier}">
        <div class="row-between">
          <span class="badge-pill ${badgeCls}">${icon('activity', 12)} ${tierBadge}</span>
          <span class="eyebrow">${zh ? `模式：${ad.level.toUpperCase()}` : `TIER: ${ad.level.toUpperCase()}`}</span>
        </div>
        <div style="font-weight:800;font-size:14px;">${headline}</div>
        <div class="muted-text" style="color:var(--ink-2);">${desc}</div>
        <div class="chip-row" style="margin-top:2px;">
          ${actionHtml}
          ${ad.hasUndo && !hardLocked ? `<button type="button" class="btn btn-sm" data-action="adaptive-undo">${icon('refresh', 13)} ${zh ? '還原上次調整' : 'Undo Scale'}</button>` : ''}
        </div>
      </section>
    `;
  }

  function renderHome() {
    const zh = isZh();
    const today = todayStr();
    const sel = state.selectedDate || today;
    const streak = getStreak();
    const lv = getLevelInfo();
    const progDay = getProgramDay(sel);
    const log = getDayLog(sel);
    const isFuture = sel > today;
    const isPast = sel < today;
    const selDateObj = parseLocalDate(sel);
    const wkFull = zh
      ? ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
      : ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    const pinned = CARDS.find((c) => c.id === state.cards.pinnedCardId) || CARDS[0];
    const totalQuests = state.quests.length;
    const doneCount = state.quests.filter((q) => log.completedIds.includes(q.id)).length;
    const skippedCount = state.quests.filter((q) => log.skippedIds.includes(q.id)).length;
    const todoCount = Math.max(0, totalQuests - doneCount - skippedCount);
    const compPct = totalQuests ? Math.round((doneCount / totalQuests) * 100) : 0;
    const fx = getActiveGearEffects();

    const activeEffectsTags = [];
    if (fx.allXpPct) activeEffectsTags.push(`+${fx.allXpPct}% XP`);
    STAT_KEYS.forEach((k) => {
      if (fx.statXpPct[k]) activeEffectsTags.push(`+${fx.statXpPct[k]}% ${STAT_META[k].short}`);
    });
    if (fx.skipPenaltyRedPct) activeEffectsTags.push(`-${fx.skipPenaltyRedPct}% ${zh ? '跳過罰扣' : 'Skip'}`);
    if (fx.perfectDayBonusPct) activeEffectsTags.push(`+${fx.perfectDayBonusPct}% ${zh ? '完美日' : 'Perfect'}`);
    if (fx.bossDmgPct) activeEffectsTags.push(`+${fx.bossDmgPct}% Boss`);
    if (fx.streakShield) activeEffectsTags.push(`${zh ? '連勝護盾' : 'Shield'} ×${fx.streakShield}`);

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
        <section class="day-hero ${getEquippedWallpaperSrc() ? 'has-wallpaper' : ''}">
          ${getEquippedWallpaperSrc() ? `<img class="day-hero-wp" src="${getEquippedWallpaperSrc()}" alt="" decoding="async" fetchpriority="high"><div class="day-hero-wp-grad"></div>` : ''}
          <div class="day-hero-inner">
          <div class="day-num-row">
            <div style="min-width:0;">
              <div class="eyebrow eyebrow-brand">${sel} · ${wkFull[selDateObj.getDay()]}</div>
              <div style="display:flex;align-items:baseline;margin-top:4px;flex-wrap:wrap;gap:6px;">
                <span class="day-num-big">DAY ${progDay}</span>
                <span class="day-denom">/66</span>
              </div>
            </div>
            <div class="row-start" style="gap:6px;flex-shrink:0;">
              <button class="icon-btn" data-action="shift-date" data-delta="-1" aria-label="Previous day">${icon('chevron-left', 18)}</button>
              <button class="icon-btn" data-action="shift-date" data-delta="1" aria-label="Next day">${icon('chevron-right', 18)}</button>
            </div>
          </div>

          <div class="chip-row" style="gap:6px;">
            <span class="badge-pill badge-accent">LV.${lv.level} · ${lv.intoLevelXp}/${lv.needForNextXp} XP</span>
            <span class="badge-pill">${icon('flame', 13)} ${streak}D ${zh ? '連勝' : 'Streak'}</span>
            <span class="badge-pill">${icon('zap', 12)} ${state.totalXp} XP</span>
          </div>

          <div class="row-between" style="font-size:12px;">
            <span class="muted-text">${zh ? `今日進度 ${doneCount}/${totalQuests}（連勝需 ≥2 項）` : `Progress ${doneCount}/${totalQuests} (Streak ≥2)`}</span>
            <strong style="color:var(--brand-2);font-variant-numeric:tabular-nums;">${compPct}%</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${compPct}%"></div></div>
          </div>
        </section>

        ${isFuture ? `<div class="badge-pill badge-warn" style="justify-content:center;">${t('futureNotice')}</div>` : ''}
        ${isPast ? `<div class="row-between"><span class="badge-pill badge-accent">${t('backfillNotice')}</span><button class="btn btn-sm" data-action="select-date" data-date="${today}">${zh ? '返今日' : 'Today'}</button></div>` : ''}

        <!-- Slim Motivational Strip -->
        <button class="quote-strip" data-action="open-tool" data-tool="cards">
          <img src="./assets-v2/hero-night-city.jpg" alt="" decoding="async">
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
            const target = getQuestTarget(q);
            const actual = clamp(Number((log.progress && log.progress[q.id]) || (done ? target : 0)), 0, target);
            const pctVal = Math.round((actual / target) * 100);
            const diff = getQuestDifficulty(q);
            const diffLabel = { easy: zh ? '易' : 'EASY', medium: zh ? '中' : 'MED', hard: zh ? '難' : 'HARD' }[diff];
            const unitTxt = zh ? (q.unitZh || '次') : (q.unitEn || '');
            const prev = previewQuestXp(q);
            const earnedVal = (done && log.earnedXp && typeof log.earnedXp[q.id] === 'number') ? log.earnedXp[q.id] : prev.finalXp;
            const justChecked = ui.justCompletedQuestId === q.id;
            const nudged = ui.nudgeQuestId === q.id;
            return `
              <div class="quest-card-wrap ${done ? 'is-done' : ''} ${skipped ? 'is-skipped' : ''}">
                <div class="quest-img-card ${target > 1 ? 'has-counter' : ''} ${justChecked ? 'just-done-flash' : ''}">
                  <img class="quest-img-bg" src="${getQuestImage(q)}" alt="" onerror="this.src='./assets-v2/hero-night-city.jpg';this.onerror=null;" decoding="async">
                  <div class="quest-grad"></div>
                  <div class="quest-card-inner">
                    <div class="quest-top-row">
                      <div class="row-start" style="gap:5px;min-width:0;flex-wrap:wrap;flex:1;">
                        ${skipped
                          ? `<span class="img-chip quest-mini-chip" style="color:#FCA5A5;border-color:rgba(239,68,68,0.5);">SKIPPED</span>`
                          : (streak > 0 ? `<span class="img-chip quest-streak-pill">${icon('flame', 12)} ${streak}D</span>` : '')}
                        ${!done && !skipped && prev.bonusPct > 0 ? `<span class="img-chip quest-mini-chip" style="color:var(--gold);border-color:rgba(232,184,75,0.45);">+${prev.bonusPct}% GEAR</span>` : ''}
                      </div>
                      <button class="quest-more-btn" style="flex-shrink:0;" data-action="quest-menu" data-id="${q.id}" aria-label="Quest actions">${icon('more', 16)}</button>
                    </div>
                    <div class="quest-bottom-row">
                      <div style="min-width:0;flex:1;">
                        <div class="quest-img-title">${escapeHtml(zh ? q.titleZh : q.titleEn)}</div>
                        <div class="quest-img-meta">
                          <span class="quest-meta-stat" style="color:${STAT_META[q.stat].color};">${statIcon(q.stat, 12)} ${STAT_META[q.stat].short}</span>
                          <span class="quest-meta-sep">·</span>
                          <span class="quest-meta-xp">+${earnedVal} XP</span>
                          <span class="quest-meta-sep">·</span>
                          <span class="quest-meta-diff diff-chip-${diff}" style="border:none;background:none;padding:0;">${diffLabel}</span>
                          ${target > 1 ? `<span class="quest-meta-sep">·</span><span>${actual}/${target} ${escapeHtml(unitTxt)}</span>` : ''}
                        </div>
                        ${target > 1 ? `
                          <div class="quest-counter-bar ${nudged ? 'nudge-pulse' : ''}">
                            <button type="button" class="quest-step-btn" data-action="step-quest" data-id="${q.id}" data-dir="-1" ${isFuture || skipped || actual <= 0 ? 'disabled' : ''} aria-label="Decrease ${escapeHtml(zh ? q.titleZh : q.titleEn)}">-</button>
                            <div class="quest-counter-mid">
                              <div class="row-between" style="font-size:11px;font-weight:800;">
                                <span>${actual} / ${target} ${escapeHtml(unitTxt)}</span>
                                <span style="color:var(--brand);">${pctVal}%</span>
                              </div>
                              <div class="quest-mini-track"><div class="quest-mini-fill" style="width:${pctVal}%;"></div></div>
                            </div>
                            <button type="button" class="quest-step-btn plus" data-action="step-quest" data-id="${q.id}" data-dir="1" ${isFuture || skipped || actual >= target ? 'disabled' : ''} aria-label="Increase ${escapeHtml(zh ? q.titleZh : q.titleEn)}">+</button>
                          </div>
                        ` : `
                          <div class="quest-mini-track" style="margin-top:6px;"><div class="quest-mini-fill" style="width:${done ? 100 : 0}%;"></div></div>
                        `}
                      </div>
                      <button class="quest-check-sq ${done ? 'done' : ''} ${justChecked ? 'just-checked' : ''}" data-action="toggle-quest" data-id="${q.id}" ${isFuture ? 'disabled' : ''} aria-label="${done ? t('undo') : t('complete')} ${escapeHtml(zh ? q.titleZh : q.titleEn)}">
                        ${done ? icon('check', 20) : `<span class="check-ghost">${icon('check', 20)}</span>`}
                      </button>
                    </div>
                  </div>
                </div>
                ${menuOpen ? `
                  <div class="quest-menu-bar">
                    ${!done && !skipped && !isFuture ? `<button class="btn btn-sm" data-action="skip-quest" data-id="${q.id}">${icon('skip-forward', 14)} ${t('skip')}</button>` : ''}
                    ${!state.settings.hardMode ? `
                      <button class="btn btn-sm" data-action="reroll-quest" data-id="${q.id}">${icon('refresh', 14)} ${zh ? '重抽' : 'Reroll'}</button>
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
          <img src="./assets-v2/workout-hero.jpg" alt="" decoding="async">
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

        ${renderSeventyTrackerCard(true)}

        ${renderJourneyMapCard()}

        ${fx.equippedItems.length ? `
          <button type="button" class="effects-strip" data-action="open-character">
            <div class="row-between" style="width:100%;">
              <span class="eyebrow eyebrow-brand">${icon('shield', 12)} ${zh ? `裝備生效中 (${fx.equippedItems.length})` : `ACTIVE GEAR (${fx.equippedItems.length})`}</span>
              <span style="color:var(--ink-2);">${icon('chevron-right', 15)}</span>
            </div>
            <div class="chip-row" style="margin-top:6px;">
              ${activeEffectsTags.map((tag) => `<span class="effect-chip">${escapeHtml(tag)}</span>`).join('')}
            </div>
          </button>
        ` : ''}

        ${renderAdaptiveCheckinCard(true)}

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
    const totalSegs = 12;
    const filledSegs = clamp(Math.round((lv.progressPct / 100) * totalSegs), 1, totalSegs);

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
        <img class="rating-side-bg" src="./assets-v2/rating-side-character.jpg" alt="" decoding="async" fetchpriority="high">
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
          ${Array.from({ length: totalSegs }, (_, i) => `<span class="seg-bar-item ${i < filledSegs ? 'filled' : ''}"></span>`).join('')}
        </div>
      </section>

      <div class="rating-stat-list">
        ${STAT_KEYS.map((k) => {
          const val = getVal(k);
          const base = state.baselineStats[k] || 28;
          const delta = val - base;
          return `
            <div class="rating-stat-row">
              <div class="row-start" style="gap:10px;">
                ${statIcon(k, 18)}
                <span class="rating-stat-name">${STAT_META[k].en}</span>
              </div>
              <div class="rating-stat-right">
                <span class="rating-delta-slot">${delta > 0 ? `<span class="delta-up">▲ +${delta}</span>` : `<span class="muted-text">—</span>`}</span>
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
    const period = [7, 14, 28].includes(Number(ui.insightPeriod)) ? Number(ui.insightPeriod) : 14;
    const analytics = computeInsightAnalytics(period);
    const currentStats = analytics.statRatings;

    const today = todayStr();
    const check = state.checkIns[today] || { energy: 3, mood: 'steady', note: '' };
    const unlockedAch = evaluateAchievements();
    const lineChart = renderTasksLineChartSvg(period);
    const xpBarChart = renderDailyXpBarChart(period);
    const radarSvg = renderRadarChartSvg(state.baselineStats, currentStats, state.projectedStats);
    const recs = buildInsightRecommendations(analytics);
    const wkShort = zh ? ['日', '一', '二', '三', '四', '五', '六'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return `
      <section class="insight-hero">
        <img src="./assets-v2/insight-rogue-hero.jpg" alt="" decoding="async">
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

      <div class="segmented">
        ${[7, 14, 28].map((d) => `<button type="button" class="seg-btn ${period === d ? 'active' : ''}" data-action="insight-period" data-days="${d}">${d}D</button>`).join('')}
      </div>

      <section class="card card-stack">
        <div class="row-between">
          <div class="eyebrow">${zh ? `週期趨勢 (${period} 日 vs 前 ${period} 日)` : `${period}D TRENDS VS PREV ${period}D`}</div>
          <span class="badge-pill badge-accent">${zh ? '對比分析' : 'TREND'}</span>
        </div>
        <div class="insight-kpi-grid">
          <div class="card-2">
            <div class="eyebrow">${zh ? '完成率' : 'COMPLETION'}</div>
            <div class="row-between" style="margin-top:4px;align-items:baseline;">
              <strong class="big-num" style="font-size:28px;">${analytics.curCompRate}%</strong>
              <span style="font-size:12px;font-weight:800;color:${analytics.compDelta >= 0 ? 'var(--up)' : 'var(--danger)'};">${analytics.compDelta >= 0 ? `+${analytics.compDelta}%` : `${analytics.compDelta}%`}</span>
            </div>
            <div class="muted-text" style="font-size:11px;">${analytics.curCompleted} vs ${analytics.prevCompleted} ${zh ? '項' : 'quests'}</div>
          </div>
          <div class="card-2">
            <div class="eyebrow">${zh ? '淨經驗值 XP' : 'NET XP'}</div>
            <div class="row-between" style="margin-top:4px;align-items:baseline;">
              <strong class="big-num" style="font-size:28px;color:var(--gold);">${analytics.curXp}</strong>
              <span style="font-size:12px;font-weight:800;color:${analytics.xpDelta >= 0 ? 'var(--up)' : 'var(--danger)'};">${analytics.xpDelta >= 0 ? `+${analytics.xpDelta}` : analytics.xpDelta}</span>
            </div>
            <div class="muted-text" style="font-size:11px;">${zh ? `前 ${period} 日: ${analytics.prevXp}` : `Prev ${period}D: ${analytics.prevXp}`}</div>
          </div>
        </div>
        <div>
          <div class="eyebrow" style="margin-bottom:4px;">${zh ? `近 ${period} 日完成任務曲線 (${lineChart.total})` : `TASKS COMPLETED (${period}D · ${lineChart.total})`}</div>
          ${lineChart.svg}
        </div>
        <div>
          <div class="eyebrow" style="margin-bottom:4px;">${zh ? `每日淨 XP 柱狀圖 (${period}D)` : `DAILY XP TREND (${period}D)`}</div>
          ${xpBarChart}
        </div>
      </section>

      <section class="card card-stack">
        <div class="row-between">
          <div class="eyebrow">${zh ? '五維屬性強弱解析' : 'STAT BREAKDOWN'}</div>
          <span class="badge-pill badge-gold">${zh ? `最強 ${STAT_META[analytics.strongestStat].short} · 最弱 ${STAT_META[analytics.weakestStat].short}` : `TOP ${STAT_META[analytics.strongestStat].short} · LOW ${STAT_META[analytics.weakestStat].short}`}</span>
        </div>
        <div class="stat-bar-list">
          ${STAT_KEYS.map((k) => {
            const val = currentStats[k];
            const base = state.baselineStats[k] || 28;
            const delta = val - base;
            const isWeak = k === analytics.weakestStat;
            const isStrong = k === analytics.strongestStat;
            return `
              <div class="card-stack" style="gap:4px;">
                <div class="row-between" style="font-size:12px;">
                  <div class="row-start" style="gap:6px;">
                    ${statIcon(k, 14)}
                    <strong>${STAT_META[k].en}</strong>
                    ${isStrong ? `<span class="badge-pill badge-success" style="padding:2px 6px;font-size:9px;">STRONGEST</span>` : ''}
                    ${isWeak ? `<span class="badge-pill badge-warn" style="padding:2px 6px;font-size:9px;">WEAKEST</span>` : ''}
                  </div>
                  <span><strong style="font-style:italic;">${val}</strong> <span style="color:var(--up);font-size:11px;">(${delta >= 0 ? `+${delta}` : delta})</span></span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${val}%;background:${STAT_META[k].color};"></div></div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section class="card card-stack">
        <div class="eyebrow">${zh ? '各類別任務完成率' : 'QUEST CATEGORY COMPLETION'}</div>
        <div class="stat-bar-list">
          ${analytics.categoryRates.map((c) => `
            <div class="card-stack" style="gap:4px;">
              <div class="row-between" style="font-size:12px;">
                <span class="row-start" style="gap:6px;">${statIcon(c.stat, 14)} <strong>${STAT_META[c.stat].en}</strong> <span class="muted-text">(${c.activeCount} ${zh ? '任務' : 'q'})</span></span>
                <span style="font-weight:800;">${c.done} · ${c.pct}%</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${c.pct}%;background:${STAT_META[c.stat].color};"></div></div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="card card-stack">
        <div class="row-between">
          <div class="eyebrow">${zh ? '連勝與穩定度分析' : 'STREAK & CONSISTENCY'}</div>
          <span class="badge-pill">${analytics.qualifyingRate}% ${zh ? '達標率' : 'CONSISTENCY'}</span>
        </div>
        <div class="wk-stat-boxes">
          <div class="wk-stat-box"><div class="eyebrow">${zh ? '目前連勝' : 'STREAK'}</div><strong style="font-size:18px;color:var(--brand);">${analytics.currentStreak}D</strong></div>
          <div class="wk-stat-box"><div class="eyebrow">${zh ? '歷史最長' : 'BEST'}</div><strong style="font-size:18px;color:var(--gold);">${analytics.bestStreak}D</strong></div>
          <div class="wk-stat-box"><div class="eyebrow">${zh ? '黃金星期' : 'PEAK DAY'}</div><strong style="font-size:16px;">${wkShort[analytics.bestWeekdayIdx]} (${analytics.bestWeekdayAvg})</strong></div>
        </div>
        <div class="consistency-dots" aria-label="Daily consistency grid">
          ${analytics.dailyGrid.map((g) => `<span class="c-dot status-${g.status}" title="${g.date}: ${g.count}"></span>`).join('')}
        </div>
        <div class="row-between muted-text" style="font-size:10px;">
          <span>${zh ? `過去 ${period} 日每日熱力條` : `Last ${period}D heat strip`}</span>
          <span>${zh ? '金=完美 · 橙=達標(≥2) · 灰=部分' : 'Gold=Perfect · Orange=≥2 · Gray=Partial'}</span>
        </div>
      </section>

      <section class="card card-stack">
        <div class="eyebrow eyebrow-brand">${zh ? '數據驅動行動建議' : 'DATA-DRIVEN RECOMMENDATIONS'}</div>
        <div class="card-stack" style="gap:8px;">
          ${recs.map((r) => `
            <div class="rec-item">
              <span class="badge-pill" style="color:${r.color};flex-shrink:0;">${escapeHtml(r.tag)}</span>
              <span style="font-size:12px;line-height:1.45;color:var(--ink-2);">${escapeHtml(r.text)}</span>
            </div>
          `).join('')}
        </div>
        ${!state.settings.hardMode ? `<button class="btn btn-sm btn-cream" data-action="open-add-quest">${icon('plus', 14)} ${t('addQuest')}</button>` : ''}
      </section>

      ${renderAdaptiveCheckinCard(false)}

      <section class="card card-stack">
        <div class="eyebrow">${zh ? 'DAY 1 VS 目前 VS DAY 66 預測' : 'BEFORE & AFTER (DAY 1 / NOW / DAY 66)'}</div>
        <div style="display:flex;justify-content:center;overflow:hidden;">${radarSvg}</div>
        <div class="stat-2x2">
          <div class="card-2">
            <div class="eyebrow">DAY 1 BASE</div>
            <div class="card-stack" style="gap:5px;margin-top:8px;">
              ${STAT_KEYS.map((k) => `<div class="row-between" style="font-size:12px;"><span class="muted-text">${STAT_META[k].short}</span><strong>${state.baselineStats[k]}</strong></div>`).join('')}
            </div>
          </div>
          <div class="card-2" style="border-color:rgba(255,106,0,0.4);">
            <div class="eyebrow eyebrow-brand">${zh ? '目前 · D66' : 'NOW · D66'}</div>
            <div class="card-stack" style="gap:5px;margin-top:8px;">
              ${STAT_KEYS.map((k) => `<div class="row-between" style="font-size:12px;"><span style="color:${STAT_META[k].color};font-weight:800;">${STAT_META[k].short}</span><span><strong style="color:var(--up);">${currentStats[k]}</strong> <span class="muted-text">/ ${state.projectedStats[k]}</span></span></div>`).join('')}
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
    const hr = new Date().getHours();
    const statusText = hr < 10
      ? (zh ? '清晨喚醒中 · Morning Run' : 'Morning Awakening · Running')
      : (hr < 18 ? (zh ? '高強度訓練中 · Training' : 'Peak Focus · Training') : (hr < 22 ? (zh ? '冥想覆盤中 · Meditating' : 'Evening Reset · Meditating') : (zh ? '休養恢復中 · Resting' : 'Night Recovery · Resting')));

    const fx = getActiveGearEffects();
    const activeBoss = getActiveBoss();
    const summaryPills = [];
    if (fx.allXpPct) summaryPills.push(zh ? `全任務 +${fx.allXpPct}% XP` : `+${fx.allXpPct}% All XP`);
    STAT_KEYS.forEach((k) => {
      if (fx.statXpPct[k]) summaryPills.push(`+${fx.statXpPct[k]}% ${STAT_META[k].en}`);
    });
    if (fx.skipPenaltyRedPct) summaryPills.push(zh ? `跳過罰扣 -${fx.skipPenaltyRedPct}%` : `Skip Penalty -${fx.skipPenaltyRedPct}%`);
    if (fx.perfectDayBonusPct) summaryPills.push(zh ? `完美一日 +${fx.perfectDayBonusPct}%` : `Perfect Day +${fx.perfectDayBonusPct}%`);
    if (fx.focusToolXpPct) summaryPills.push(zh ? `專注/書摘 +${fx.focusToolXpPct}% XP` : `Focus/Books +${fx.focusToolXpPct}% XP`);
    if (fx.workoutXpPct) summaryPills.push(zh ? `訓練結算 +${fx.workoutXpPct}% XP` : `Workout +${fx.workoutXpPct}% XP`);
    if (fx.bossDmgPct) summaryPills.push(zh ? `Boss 傷害 +${fx.bossDmgPct}%` : `Boss DMG +${fx.bossDmgPct}%`);
    if (fx.streakShield) summaryPills.push(zh ? `連勝護盾 ×${fx.streakShield}` : `Streak Shield ×${fx.streakShield}`);

    return `
      <section class="char-hero">
        <img src="${getCharacterImg()}" alt="${escapeHtml(state.profile.name)}" decoding="async">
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

      <section class="card gear-effects-card">
        <div class="row-between">
          <span class="eyebrow eyebrow-brand">${icon('shield', 13)} ${zh ? '實戰裝備效果總覽' : 'ACTIVE GEAR EFFECTS'}</span>
          <span class="badge-pill">${fx.equippedItems.length}/${GEAR_ITEMS.length} ${zh ? '已裝備' : 'ON'}</span>
        </div>
        ${summaryPills.length
          ? `<div class="chip-row">${summaryPills.map((txt) => `<span class="effect-chip">${escapeHtml(txt)}</span>`).join('')}</div>`
          : `<div class="muted-text">${zh ? '尚未裝備任何道具：點擊下方已解鎖裝備即可即時套用實戰加成。' : 'No gear equipped yet. Tap any unlocked item below to activate real gameplay buffs.'}</div>`}
      </section>

      <div class="section-header">
        <div>
          <div class="eyebrow eyebrow-danger">MULTI-PHASE BOSS TRIALS</div>
          <h3 class="section-title">${zh ? '心魔 Boss 試煉' : 'Shadow Bosses'}</h3>
        </div>
        <span class="badge-pill">${state.bosses.defeatedIds.length}/${BOSSES.length}</span>
      </div>

      <div class="card-stack">
        ${BOSSES.map((b) => {
          const dmg = state.bosses.damageDealt[b.id] || 0;
          const defeated = state.bosses.defeatedIds.includes(b.id);
          const ready = isBossUnlocked(b);
          const pInfo = getBossPhaseInfo(b, dmg);
          const isTarget = Boolean(activeBoss && activeBoss.id === b.id && !defeated);
          const dropGear = b.rewardGearId ? GEAR_ITEMS.find((g) => g.id === b.rewardGearId) : null;
          const dropCard = b.rewardCardId ? CARDS.find((c) => c.id === b.rewardCardId) : null;
          return `
            <div class="boss-card ${defeated ? 'defeated' : (!ready ? 'locked' : '')} ${isTarget ? 'is-active-target' : ''}">
              <img class="boss-bg" src="${getBossArt(b)[0]}" style="filter:hue-rotate(${getBossArt(b)[1]}deg) saturate(1.15);" alt="" decoding="async" loading="lazy">
              <div class="boss-inner">
                <div class="row-between" style="gap:6px;flex-wrap:wrap;">
                  <div class="row-start" style="gap:6px;">
                    <span class="img-chip">DAY ${b.unlockDay}</span>
                    ${!defeated && ready ? `<span class="img-chip boss-phase-pill">P${pInfo.phaseIdx}/3 · ${escapeHtml(zh ? pInfo.phase.nameZh : pInfo.phase.nameEn)}</span>` : ''}
                    ${isTarget ? `<span class="badge-pill badge-accent" style="padding:3px 8px;font-size:10px;">TARGET</span>` : ''}
                  </div>
                  ${defeated
                    ? `<span class="badge-pill badge-success">${icon('check', 12)} CLEARED</span>`
                    : (!ready ? `<span class="img-chip">${icon('lock', 12)} LOCKED</span>` : `<span class="img-chip">+${b.rewardXp} XP</span>`)}
                </div>
                <div class="card-stack" style="gap:6px;">
                  <div class="row-between" style="align-items:flex-end;gap:8px;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-weight:900;font-size:17px;">${zh ? b.nameZh : b.nameEn}</div>
                      <div class="muted-text" style="color:var(--ink-2);">${zh ? b.loreZh : b.loreEn}</div>
                      ${(dropGear || dropCard) ? `
                        <div class="chip-row" style="margin-top:4px;">
                          ${dropGear ? `<span class="img-chip" style="color:var(--gold);">${icon('shield', 11)} ${escapeHtml(zh ? dropGear.nameZh : dropGear.nameEn)}</span>` : ''}
                          ${dropCard ? `<span class="img-chip" style="color:#A78BFA;">${icon('sparkles', 11)} ${escapeHtml(zh ? dropCard.titleZh : dropCard.titleEn)}</span>` : ''}
                        </div>
                      ` : ''}
                    </div>
                    ${!defeated ? `
                      <div class="card-stack" style="gap:5px;flex-shrink:0;align-items:flex-end;">
                        <button class="btn btn-sm ${ready ? 'btn-primary' : ''}" style="min-height:36px;" data-action="strike-boss" data-id="${b.id}">${icon('swords', 14)} ${zh ? '攻擊' : 'Strike'}</button>
                        ${ready && !isTarget ? `<button class="btn btn-sm" style="min-height:28px;font-size:10px;padding:3px 8px;" data-action="boss-select-active" data-id="${b.id}">${zh ? '設為目標' : 'Set Target'}</button>` : ''}
                      </div>
                    ` : ''}
                  </div>
                  <div class="boss-hp-wrap">
                    <div class="progress-track"><div class="progress-fill" style="width:${pInfo.hpPct}%;background:${defeated ? 'var(--up)' : 'var(--danger)'};"></div></div>
                    <span class="boss-tick" style="left:30%;" title="Phase 3 (30%)"></span>
                    <span class="boss-tick" style="left:65%;" title="Phase 2 (65%)"></span>
                  </div>
                  <div class="row-between" style="font-size:10px;font-weight:800;letter-spacing:0.08em;color:var(--ink-2);">
                    <span>HP ${pInfo.hpLeft} / ${b.maxHp}</span>
                    <span>${pInfo.hpPct}%</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="section-header">
        <div>
          <div class="eyebrow">ARMORY · ${GEAR_ITEMS.filter((g) => isGearUnlocked(g)).length}/${GEAR_ITEMS.length}</div>
          <h3 class="section-title">${zh ? '實戰裝備庫' : 'Combat & Progress Gear'}</h3>
        </div>
      </div>

      <div class="gear-grid-4">
        ${GEAR_ITEMS.map((g) => {
          const unlocked = isGearUnlocked(g);
          const equipped = state.gear.equipped[g.slot] === g.id;
          const rar = getGearRarity(g.id);
          return `
            <div class="gear-sq-wrap">
              <button type="button" class="gear-sq rar-${rar} ${unlocked ? '' : 'locked'} ${equipped ? 'equipped' : ''}" data-action="toggle-gear" data-id="${g.id}" ${unlocked ? '' : 'disabled'} title="${escapeHtml(zh ? g.effectZh : g.effectEn)}">
                <img src="${getGearImage(g.id)}" alt="" decoding="async" loading="lazy">
                ${equipped ? `<span class="gear-eq-stamp">${icon('check', 12)}</span>` : ''}
                ${!unlocked ? `<span style="position:relative;z-index:2;color:var(--ink-2);">${icon('lock', 18)}</span>` : ''}
              </button>
              <div style="font-size:10px;font-weight:800;line-height:1.15;text-align:center;color:${unlocked ? 'var(--ink)' : 'var(--ink-3)'};">${zh ? g.nameZh : g.nameEn}</div>
              <div style="font-size:9px;line-height:1.15;text-align:center;color:${equipped ? 'var(--brand-2)' : 'var(--ink-3)'};">${unlocked ? g.bonus : (zh ? g.reqDescZh : g.reqDescEn)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderAchievementsView() {
    const zh = isZh();
    const unlockedSet = evaluateAchievements();
    const cells = ACHIEVEMENTS.map((ach) => {
      const ok = unlockedSet.has(ach.id);
      const rar = getAchievementRarity(ach.id);
      const prog = getAchievementProgress(ach.id);
      return `
        <button type="button" class="ach-cell ${ok ? `unlocked rar-${rar}` : 'locked'}" data-action="ach-detail" data-id="${ach.id}" aria-label="${escapeHtml(zh ? ach.titleZh : ach.titleEn)}">
          ${ok
            ? `<img src="${getAchievementImage(ach.id)}" alt="" decoding="async" loading="lazy">`
            : `${prog.current > 0 ? `<span class="ach-lock-icon">${icon('lock', 15)}</span><span class="ach-mini-bar"><span style="width:${prog.pct}%"></span></span>` : `<span class="ach-q-mark">?</span>`}`}
        </button>
      `;
    });

    return `
      <div class="row-between">
        <div>
          <div class="eyebrow eyebrow-gold">MILESTONES</div>
          <h1 class="screen-title">${zh ? '成就圖鑑' : 'Achievements'}</h1>
        </div>
        <div class="big-num" style="font-size:36px;color:var(--gold);">${unlockedSet.size}<span style="color:var(--ink-3);font-size:22px;"> / ${ACHIEVEMENTS.length}</span></div>
      </div>

      <div class="progress-track"><div class="progress-fill gold" style="width:${Math.round((unlockedSet.size / ACHIEVEMENTS.length) * 100)}%"></div></div>

      <div class="ach-grid-4">
        ${cells.join('')}
      </div>

      <p class="muted-text" style="text-align:center;margin:4px 0;">
        ${zh ? `全部 ${ACHIEVEMENTS.length} 項實時里程碑已啟用（點擊任何格子查看達成進度與 XP 獎勵）。` : `All ${ACHIEVEMENTS.length} live milestones active (tap any tile for progress & XP reward).`}
      </p>
    `;
  }

  // ---- Screen 5 & 9: Season (Local League + Profile/Friends) ----
  function getChallengeMeta(type, durationDays) {
    const days = clamp(Number(durationDays) || 7, 3, 66);
    if (type === 'quests') {
      return {
        target: days * 3,
        rewardXp: days >= 21 ? 260 : (days >= 14 ? 180 : 120),
        unitZh: '項任務',
        unitEn: 'quests',
        labelZh: `${days}日完成任務數對決`,
        labelEn: `${days}D Quest Count Duel`
      };
    }
    if (type === 'xp') {
      return {
        target: days * 100,
        rewardXp: days >= 21 ? 300 : (days >= 14 ? 200 : 140),
        unitZh: 'XP',
        unitEn: 'XP',
        labelZh: `${days}日 XP 衝刺賽`,
        labelEn: `${days}D XP Race`
      };
    }
    return {
      target: days,
      rewardXp: days >= 21 ? 280 : (days >= 14 ? 190 : 130),
      unitZh: '日達標',
      unitEn: 'days',
      labelZh: `${days}日連勝挑戰`,
      labelEn: `${days}D Streak Duel`
    };
  }

  function computeChallengeMyProgress(ch) {
    if (!ch || !ch.startDate || !ch.endDate) return 0;
    const today = todayStr();
    const upper = ch.endDate < today ? ch.endDate : today;
    let total = 0;
    Object.keys(state.dayLogs || {}).forEach((d) => {
      if (d < ch.startDate || d > upper) return;
      const log = state.dayLogs[d];
      if (!log) return;
      if (ch.type === 'streak') {
        if ((log.completedIds || []).length >= 2) total += 1;
      } else if (ch.type === 'quests') {
        total += (log.completedIds || []).length;
      } else if (ch.type === 'xp') {
        total += Math.max(0, Number(log.xpNet) || 0);
      }
    });
    return total;
  }

  function evaluateChallengeStatus(ch) {
    const today = todayStr();
    const myVal = computeChallengeMyProgress(ch);
    const oppVal = Number(ch.oppValue) || 0;
    const target = Math.max(1, Number(ch.target) || 7);
    const daysLeft = Math.max(0, diffDays(today, ch.endDate));
    const isEnded = today > ch.endDate;
    const hasOpp = Boolean(ch.oppName);
    let verdict = 'waiting';
    if (isEnded) {
      if (!hasOpp) verdict = myVal >= target ? 'win' : 'draw';
      else if (myVal > oppVal) verdict = 'win';
      else if (myVal === oppVal) verdict = 'draw';
      else verdict = 'loss';
    } else if (hasOpp) {
      if (myVal > oppVal) verdict = 'leading';
      else if (myVal === oppVal) verdict = 'tied';
      else verdict = 'trailing';
    }
    const canClaimReward = !ch.rewardClaimed && (isEnded || myVal >= target);
    return { myVal, oppVal, target, daysLeft, isEnded, hasOpp, verdict, canClaimReward };
  }

  function buildChallengeInviteCode(ch) {
    const payload = {
      v: 1,
      id: ch.id,
      title: ch.title,
      type: ch.type,
      durationDays: ch.durationDays,
      target: ch.target,
      rewardXp: ch.rewardXp,
      startDate: ch.startDate,
      endDate: ch.endDate,
      senderName: state.profile.name,
      senderVal: computeChallengeMyProgress(ch),
      sentAt: todayStr()
    };
    return `LRC1-${encodeBase64Utf8(JSON.stringify(payload))}`;
  }

  function buildChallengeUpdateCode(ch) {
    const payload = {
      v: 1,
      id: ch.id,
      senderName: state.profile.name,
      senderVal: computeChallengeMyProgress(ch),
      sentAt: todayStr()
    };
    return `LRU1-${encodeBase64Utf8(JSON.stringify(payload))}`;
  }

  function renderFriendsChallengesView() {
    const zh = isZh();
    const challenges = (state.season && state.season.challenges) || [];
    const curType = ui.chCreateType || 'streak';
    const curDays = Number(ui.chCreateDays) || 7;
    const previewMeta = getChallengeMeta(curType, curDays);

    const verdictBadge = (ev) => {
      const map = {
        waiting: { cls: '', zh: '待對方加入', en: 'AWAITING FRIEND' },
        leading: { cls: 'badge-success', zh: '領先中', en: 'LEADING' },
        tied: { cls: 'badge-gold', zh: '平手', en: 'TIED' },
        trailing: { cls: 'badge-warn', zh: '落後追趕', en: 'TRAILING' },
        win: { cls: 'badge-success', zh: '勝出！', en: 'VICTORY' },
        draw: { cls: 'badge-gold', zh: '平手完賽', en: 'DRAW' },
        loss: { cls: 'badge-danger', zh: '惜敗', en: 'DEFEAT' }
      }[ev.verdict] || { cls: '', zh: '進行中', en: 'ACTIVE' };
      return `<span class="badge-pill ${map.cls}">${zh ? map.zh : map.en}</span>`;
    };

    return `
      <div class="ai-status-box warn">
        <strong>${zh ? '無伺服器本機同步模式：' : 'Offline Code-Exchange Mode:'}</strong>
        ${zh ? '建立挑戰後分享 LRC1 挑戰碼俾朋友加入；雙方之後互相貼上 LRU1 進度更新碼同步戰績（無雲端即時連線）。' : 'Share an LRC1 challenge code to invite a friend, then exchange LRU1 update codes to sync progress locally (no live server).'}
      </div>

      <section class="card card-stack">
        <div class="row-between">
          <div class="eyebrow eyebrow-brand">${zh ? '建立朋友挑戰' : 'CREATE FRIEND CHALLENGE'}</div>
          <span class="badge-pill badge-gold">+${previewMeta.rewardXp} XP</span>
        </div>
        <form id="create-challenge-form" class="card-stack" style="gap:10px;">
          <div class="field">
            <span class="field-label">${zh ? '挑戰類型' : 'Challenge Type'}</span>
            <input type="hidden" name="type" value="${curType}">
            <div class="segmented">
              <button type="button" class="seg-btn ${curType === 'streak' ? 'active' : ''}" data-action="ch-set-type" data-val="streak">${zh ? '連勝日數' : 'Streak'}</button>
              <button type="button" class="seg-btn ${curType === 'quests' ? 'active' : ''}" data-action="ch-set-type" data-val="quests">${zh ? '任務數' : 'Quests'}</button>
              <button type="button" class="seg-btn ${curType === 'xp' ? 'active' : ''}" data-action="ch-set-type" data-val="xp">${zh ? 'XP 競賽' : 'XP Race'}</button>
            </div>
          </div>
          <div class="field">
            <span class="field-label">${zh ? '挑戰期限' : 'Duration'}</span>
            <input type="hidden" name="durationDays" value="${curDays}">
            <div class="segmented">
              <button type="button" class="seg-btn ${curDays === 7 ? 'active' : ''}" data-action="ch-set-days" data-val="7">${zh ? '7 日' : '7D'}</button>
              <button type="button" class="seg-btn ${curDays === 14 ? 'active' : ''}" data-action="ch-set-days" data-val="14">${zh ? '14 日' : '14D'}</button>
              <button type="button" class="seg-btn ${curDays === 21 ? 'active' : ''}" data-action="ch-set-days" data-val="21">${zh ? '21 日' : '21D'}</button>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="ch-title">${zh ? '挑戰名稱（選填）' : 'Challenge Title (optional)'}</label>
            <input id="ch-title" class="input" name="title" maxlength="40" placeholder="${escapeHtml(zh ? previewMeta.labelZh : previewMeta.labelEn)}">
          </div>
          <div class="muted-text" style="font-size:11px;">
            ${zh ? `目標基準：${previewMeta.target} ${previewMeta.unitZh} · 達標或勝出可獲 +${previewMeta.rewardXp} XP` : `Target: ${previewMeta.target} ${previewMeta.unitEn} · Reward +${previewMeta.rewardXp} XP`}
          </div>
          <button type="submit" class="cta-primary">${icon('swords', 16)} ${zh ? '建立挑戰並產生挑戰碼' : 'Create & Generate LRC1 Code'}</button>
        </form>
        ${ui.exportedChallengeCode ? `
          <div class="card-stack" style="gap:6px;padding-top:6px;border-top:1px solid var(--line);">
            <div class="eyebrow eyebrow-up">${ui.exportedChallengeKind === 'update' ? (zh ? '進度更新碼 (LRU1)' : 'PROGRESS UPDATE CODE (LRU1)') : (zh ? '挑戰邀請碼 (LRC1)' : 'CHALLENGE INVITE CODE (LRC1)')}</div>
            <div class="mono-box" style="max-height:84px;overflow-y:auto;">${escapeHtml(ui.exportedChallengeCode)}</div>
            <button type="button" class="btn btn-sm btn-cream" data-action="ch-copy-code">${icon('copy', 14)} ${zh ? '複製／分享代碼' : 'Copy / Share Code'}</button>
          </div>
        ` : ''}
      </section>

      <section class="card card-stack">
        <div class="row-between">
          <div class="eyebrow">${zh ? '加入挑戰 / 同步朋友進度' : 'JOIN OR SYNC CHALLENGE'}</div>
          <button type="button" class="btn btn-sm" data-action="gen-sample-challenge">${zh ? '示範測試碼' : 'Sample'}</button>
        </div>
        <form id="import-challenge-form" class="card-stack" style="gap:8px;">
          <label class="field-label" for="challenge-code-in">${zh ? '貼上挑戰碼 (LRC1-...) 或進度更新碼 (LRU1-...)' : 'Paste Challenge (LRC1-) or Update Code (LRU1-)'}</label>
          <input id="challenge-code-in" class="input" name="code" value="${escapeHtml(ui.challengeCodeInput)}" placeholder="LRC1-... or LRU1-...">
          <button type="submit" class="btn btn-primary" style="min-height:46px;">${zh ? '匯入挑戰／套用對方進度' : 'Import / Sync Progress'}</button>
        </form>
      </section>

      <section class="card-stack">
        <div class="row-between">
          <div class="eyebrow eyebrow-gold">${zh ? `進行中與歷史挑戰 (${challenges.length})` : `CHALLENGES (${challenges.length})`}</div>
        </div>
        ${challenges.map((ch) => {
          const ev = evaluateChallengeStatus(ch);
          const meta = getChallengeMeta(ch.type, ch.durationDays);
          const unit = zh ? meta.unitZh : meta.unitEn;
          const myPct = clamp(Math.round((ev.myVal / ev.target) * 100), 0, 100);
          const oppPct = clamp(Math.round((ev.oppVal / ev.target) * 100), 0, 100);
          return `
            <div class="card card-stack challenge-card">
              <div class="row-between">
                <div style="min-width:0;">
                  <div style="font-weight:800;font-size:15px;">${escapeHtml(ch.title)}</div>
                  <div class="muted-text" style="font-size:11px;">${ch.startDate} → ${ch.endDate} · ${ev.isEnded ? (zh ? '已結束' : 'Ended') : (zh ? `剩餘 ${ev.daysLeft} 日` : `${ev.daysLeft}d left`)} · +${ch.rewardXp} XP</div>
                </div>
                ${verdictBadge(ev)}
              </div>
              <div class="challenge-bars">
                <div>
                  <div class="row-between" style="font-size:12px;margin-bottom:4px;">
                    <strong>${escapeHtml(state.profile.name)} (${zh ? '你' : 'You'})</strong>
                    <span style="color:var(--brand);font-weight:800;">${ev.myVal} / ${ev.target} ${unit}</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill challenge-bar-fill" style="width:${myPct}%;"></div></div>
                </div>
                <div>
                  <div class="row-between" style="font-size:12px;margin-bottom:4px;">
                    <span style="font-weight:700;">${ch.oppName ? escapeHtml(ch.oppName) : (zh ? '對手（未同步）' : 'Opponent (Not synced)')}</span>
                    <span class="muted-text" style="font-weight:700;">${ev.oppVal} / ${ev.target} ${unit}</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill gold challenge-bar-fill" style="width:${oppPct}%;"></div></div>
                  ${ch.oppUpdatedAt ? `<div class="muted-text" style="font-size:10px;margin-top:3px;">${zh ? `上次同步：${ch.oppUpdatedAt}` : `Last synced: ${ch.oppUpdatedAt}`}</div>` : ''}
                </div>
              </div>
              <div class="chip-row">
                <button type="button" class="btn btn-sm" data-action="ch-copy-invite" data-id="${ch.id}">${icon('share', 13)} ${zh ? '挑戰碼' : 'LRC1'}</button>
                <button type="button" class="btn btn-sm" data-action="ch-gen-update" data-id="${ch.id}">${icon('refresh', 13)} ${zh ? '更新碼' : 'LRU1'}</button>
                ${ch.rewardClaimed
                  ? `<span class="badge-pill badge-success">${icon('check', 12)} ${zh ? '已領獎' : 'Claimed'}</span>`
                  : (ev.canClaimReward
                    ? `<button type="button" class="btn btn-sm btn-gold" data-action="ch-claim-reward" data-id="${ch.id}">${icon('trophy', 13)} ${zh ? '領取獎勵' : 'Claim'}</button>`
                    : `<span class="muted-text" style="font-size:11px;padding:6px 4px;">${zh ? '完賽或達標領獎' : 'Finish or hit target'}</span>`)}
                <button type="button" class="icon-btn sm" style="margin-left:auto;" data-action="ch-delete" data-id="${ch.id}" aria-label="${t('delete')}">${icon('trash', 14)}</button>
              </div>
            </div>
          `;
        }).join('') || `
          <div class="card" style="text-align:center;padding:20px 14px;">
            <div style="color:var(--brand);display:inline-flex;margin-bottom:6px;">${icon('swords', 24)}</div>
            <div style="font-weight:800;">${zh ? '未有建立朋友挑戰' : 'No friend challenges yet'}</div>
            <div class="muted-text" style="margin-top:4px;">${zh ? '建立 7/14/21 日對決並分享 LRC1 碼俾朋友即可開始！' : 'Create a 7/14/21-day duel above or paste a friend LRC1 code.'}</div>
          </div>
        `}
      </section>

      <section class="card card-stack">
        <div class="eyebrow">${zh ? '排行榜好友邀請碼 (LR1)' : 'LEADERBOARD FRIEND CODE (LR1)'}</div>
        <p class="muted-text" style="margin:0;">${zh ? '匯出你嘅 LR1 邀請碼俾朋友，或貼上朋友邀請碼加入本地排行榜。' : 'Export your LR1 code to share, or import a friend code into the local leaderboard.'}</p>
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
    `;
  }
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

    const frameCls = getEquippedFrameClass();
    const myTitle = getEquippedTitleText();
    const cos = (state.season && state.season.cosmetics) || {};
    const slotKeyFor = (type) => (type === 'frame' ? 'frameId' : (type === 'wallpaper' ? 'wallpaperId' : 'titleId'));
    const typeLabel = (type) => ({
      frame: zh ? '頭像框' : 'FRAME',
      title: zh ? '稱號' : 'TITLE',
      wallpaper: zh ? '壁紙' : 'WALLPAPER',
      cardpack: zh ? '卡牌包' : 'CARD PACK'
    }[type] || 'REWARD');

    const isFriendsTab = ui.seasonTab === 'friends';
    const nextUnclaimed = SEASON_REWARDS.find((sr) => !state.season.claimedRewards.includes(sr.id) && state.totalXp < sr.minXp)
      || SEASON_REWARDS.find((sr) => !state.season.claimedRewards.includes(sr.id))
      || null;
    const prevGateXp = nextUnclaimed
      ? (SEASON_REWARDS.filter((sr) => sr.minXp < nextUnclaimed.minXp).reduce((m, sr) => Math.max(m, sr.minXp), 0))
      : 0;
    const nextRewardPct = nextUnclaimed
      ? clamp(Math.round(((state.totalXp - prevGateXp) / Math.max(1, nextUnclaimed.minXp - prevGateXp)) * 100), 2, 100)
      : 100;
    const nextRewardGap = nextUnclaimed ? Math.max(0, nextUnclaimed.minXp - state.totalXp) : 0;

    return `
      <main class="main-content">
        <div class="row-between">
          <div>
            <div class="eyebrow eyebrow-gold">${t('localLeagueBadge')}</div>
            <h1 class="screen-title">${zh ? '賽季與朋友' : 'Season'}</h1>
          </div>
          <button class="btn btn-sm" data-action="open-profile">${icon('user', 15)} ${zh ? '個人檔案' : 'Profile'}</button>
        </div>

        <div class="segmented">
          <button class="seg-btn ${!isFriendsTab ? 'active' : ''}" data-action="season-tab" data-tab="league">${zh ? '聯賽與獎勵' : 'League & Rewards'}</button>
          <button class="seg-btn ${isFriendsTab ? 'active' : ''}" data-action="season-tab" data-tab="friends">${zh ? `朋友與挑戰 (${(state.season.challenges || []).length})` : `Friends & Duels (${(state.season.challenges || []).length})`}</button>
        </div>

        ${isFriendsTab ? renderFriendsChallengesView() : `
        <section class="season-hero">
          <img class="season-hero-bg" src="./assets-v2/season-gold.jpg" alt="Season division crest" onerror="this.style.display='none'" decoding="async" fetchpriority="high">
          <div class="season-hero-scrim"></div>
          <div class="season-hero-inner">
            <div class="row-between">
              <span class="img-chip" style="color:var(--gold);border-color:rgba(232,184,75,0.45);">RANK #${yourRank} / ${board.length}</span>
              <span class="img-chip">${daysLeft}d left</span>
            </div>
            <div class="season-hero-bottom">
              <div class="eyebrow eyebrow-gold">${zh ? current.nameZh : current.nameEn}</div>
              <h2 class="big-num" style="font-size:34px;color:var(--gold);text-shadow:0 2px 12px rgba(0,0,0,0.75);">${current.nameEn.toUpperCase()} ${current.hasSub === false ? '' : subTier}</h2>
              <div class="sub-text" style="color:var(--ink-2);">${state.totalXp} XP</div>
              <div style="width:100%;margin-top:6px;">
                <div class="progress-track"><div class="progress-fill gold" style="width:${pct}%"></div></div>
                <div class="row-between muted-text" style="margin-top:6px;font-size:11px;">
                  <span>${next ? (zh ? `距離 ${next.nameZh} 還欠 ${xpToNext} XP` : `${xpToNext} XP to ${next.nameEn}`) : (zh ? '已達傳奇頂峰' : 'Max Legend Tier')}</span>
                  <span>${pct}%</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="card card-stack">
          <div class="row-between">
            <div class="eyebrow eyebrow-gold">${zh ? '段位階梯與升降規則' : 'DIVISION LADDER & RULES'}</div>
            <span class="badge-pill badge-gold">${current.nameEn.toUpperCase()} ${current.hasSub === false ? '' : subTier}</span>
          </div>
          <div class="division-ladder">
            ${LEAGUES.map((lg, i) => {
              const isCur = lg.id === current.id;
              const unlocked = state.totalXp >= lg.minXp;
              const nextLg = LEAGUES[i + 1];
              const rangeTxt = nextLg ? `${lg.minXp} - ${nextLg.minXp - 1} XP` : `${lg.minXp}+ XP`;
              const subs = lg.hasSub ? 'III · II · I' : 'TOP';
              return `
                <div class="div-tier-row ${isCur ? 'current' : ''} ${unlocked ? '' : 'locked'}">
                  <div class="row-start" style="min-width:0;">
                    <span class="div-dot" style="background:${lg.color};"></span>
                    <div style="min-width:0;">
                      <div style="font-weight:800;font-size:13px;">${zh ? lg.nameZh : lg.nameEn} <span class="muted-text" style="font-size:10px;">(${subs})</span></div>
                      <div class="muted-text" style="font-size:11px;">${rangeTxt}</div>
                    </div>
                  </div>
                  <span class="badge-pill ${isCur ? 'badge-gold' : (unlocked ? 'badge-success' : '')}" style="font-size:10px;">
                    ${isCur ? (zh ? '目前段位' : 'CURRENT') : (unlocked ? (zh ? '已達成' : 'CLEARED') : `${lg.minXp} XP`)}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="muted-text" style="font-size:11px;line-height:1.45;">
            ${zh
              ? '升降規則：每段分 III → II → I 三小階（各佔 1/3 XP 進度）；達成下一段門檻即時升段。若跳過任務扣 XP（-15 / -30 XP）令總 XP 跌破門檻會同步降段，已解鎖獎勵會保留。'
              : 'Rules: Each tier spans III → II → I (thirds of tier range). Crossing next gate promotes immediately; XP skip penalties (-15/-30) below gate demote tier while keeping unlocked rewards.'}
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
          <div class="row-between">
            <div class="eyebrow eyebrow-gold">${zh ? '賽季里程碑獎勵（可解鎖及裝備）' : 'SEASON REWARDS (UNLOCK & EQUIP)'}</div>
            <span class="muted-text">${state.season.claimedRewards.length}/${SEASON_REWARDS.length}</span>
          </div>
          <div class="card next-reward-card">
            ${nextUnclaimed ? `
              <div class="row-between" style="gap:10px;">
                <div class="row-start" style="min-width:0;flex:1;gap:10px;">
                  <img class="next-reward-thumb" src="${nextUnclaimed.art}" alt="" onerror="this.src='./assets-v2/season-badge.jpg';this.onerror=null;" decoding="async" loading="lazy">
                  <div style="min-width:0;">
                    <div class="eyebrow eyebrow-gold">${zh ? '下一個獎勵目標' : 'NEXT REWARD TARGET'} · ${typeLabel(nextUnclaimed.type)}</div>
                    <div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${zh ? nextUnclaimed.titleZh : nextUnclaimed.titleEn}</div>
                  </div>
                </div>
                <span class="badge-pill ${nextRewardGap === 0 ? 'badge-success' : 'badge-gold'}" style="flex-shrink:0;">
                  ${nextRewardGap === 0 ? (zh ? '可領取' : 'READY') : `${nextRewardGap} XP`}
                </span>
              </div>
              <div class="progress-track" style="margin-top:8px;"><div class="progress-fill gold" style="width:${nextRewardPct}%"></div></div>
              <div class="row-between muted-text" style="font-size:11px;margin-top:4px;">
                <span>${state.totalXp} / ${nextUnclaimed.minXp} XP</span>
                <span>+${nextUnclaimed.rewardXp} XP ${zh ? '領獎加成' : 'claim bonus'}</span>
              </div>
            ` : `
              <div class="row-between">
                <div>
                  <div class="eyebrow eyebrow-gold">${zh ? '賽季全獎勵達成' : 'ALL 14 REWARDS UNLOCKED'}</div>
                  <div style="font-weight:800;font-size:14px;margin-top:2px;">${zh ? '你已收集全數 14 項賽季限定外觀與卡包！' : 'Every seasonal cosmetic and archive pack claimed!'}</div>
                </div>
                <span class="badge-pill badge-success">${icon('check', 12)} 14/14</span>
              </div>
            `}
          </div>
          <div class="season-reward-grid">
            ${SEASON_REWARDS.map((sr) => {
              const claimed = state.season.claimedRewards.includes(sr.id);
              const eligible = state.totalXp >= sr.minXp;
              const equippable = sr.type !== 'cardpack';
              const isEquipped = equippable && cos[slotKeyFor(sr.type)] === sr.id;
              return `
                <div class="season-reward-card ${eligible ? 'eligible' : 'locked'} ${isEquipped ? 'equipped' : ''}">
                  <div class="season-reward-art">
                    <img src="${sr.art}" alt="" onerror="this.src='./assets-v2/season-badge.jpg';this.onerror=null;" decoding="async" loading="lazy">
                    <span class="img-chip" style="position:absolute;top:6px;left:6px;font-size:9px;padding:2px 6px;">${typeLabel(sr.type)}</span>
                    ${!eligible ? `<span class="img-chip" style="position:absolute;top:6px;right:6px;">${icon('lock', 12)}</span>` : ''}
                  </div>
                  <div class="card-stack" style="padding:10px;gap:6px;">
                    <div style="font-weight:800;font-size:13px;line-height:1.25;">${zh ? sr.titleZh : sr.titleEn}</div>
                    <div class="muted-text" style="font-size:11px;">${zh ? sr.descZh : sr.descEn}</div>
                    <div class="muted-text" style="font-size:11px;font-weight:700;">${sr.minXp} XP · +${sr.rewardXp} XP</div>
                    ${!claimed
                      ? `<button class="btn btn-sm ${eligible ? 'btn-gold' : ''}" ${eligible ? '' : 'disabled'} data-action="claim-season-reward" data-id="${sr.id}">${zh ? '領取解鎖' : 'Claim'}</button>`
                      : (equippable
                        ? `<button class="btn btn-sm ${isEquipped ? 'btn-cream' : ''}" data-action="equip-season-item" data-id="${sr.id}">${isEquipped ? `${icon('check', 12)} ${zh ? '已裝備' : 'Equipped'}` : (zh ? '裝備使用' : 'Equip')}</button>`
                        : `<span class="badge-pill badge-success" style="justify-content:center;">${icon('check', 12)} ${zh ? '已開包' : 'Opened'}</span>`)}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card-stack">
          <div class="row-between">
            <div class="eyebrow">${zh ? '本地排行榜' : 'LEADERBOARD'}</div>
            <span class="muted-text">${zh ? '離線模擬對手 + 邀請碼好友' : 'Local Rivals + Code Friends'}</span>
          </div>
          ${board.map((row, idx) => {
            const avGender = row.isYou ? getAvatar() : (idx % 2 === 0 ? 'male' : 'female');
            const delta = Math.round(row.xp * 0.08);
            return `
              <div class="lb-row ${row.isYou ? 'lb-row-you' : ''}">
                <div class="row-start" style="min-width:0;flex:1;">
                  <strong class="lb-rank-num" style="color:var(--up);">${idx + 1}</strong>
                  <img class="lb-avatar ${row.isYou ? frameCls : ''}" src="${getAvatarImg(avGender)}" alt="" decoding="async" loading="lazy">
                  <div style="min-width:0;">
                    <div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(row.name)}</div>
                    <div class="row-start muted-text" style="gap:5px;font-size:11px;flex-wrap:wrap;">
                      ${icon('flame', 12)}<span>${row.streak}d</span>
                      ${row.isYou && myTitle ? `<span class="badge-pill badge-gold" style="font-size:9px;padding:1px 6px;">${escapeHtml(myTitle)}</span>` : ''}
                    </div>
                  </div>
                </div>
                <div class="row-start" style="gap:8px;">
                  <div style="text-align:right;">
                    <div class="lb-xp-val">${row.xp} XP</div>
                    <div class="delta-up">+${delta}</div>
                  </div>
                  ${row.kind === 'friend' ? `<button class="icon-btn sm" data-action="remove-friend" data-id="${row.id}" aria-label="${t('delete')}">${icon('x', 14)}</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </section>

        <section class="card row-between">
          <div>
            <div class="eyebrow eyebrow-brand">${zh ? '朋友對決與邀請碼' : 'FRIEND DUELS & CODES'}</div>
            <div class="muted-text">${zh ? '建立 7/14/21 日離線挑戰或貼上朋友邀請碼' : 'Start 7/14/21-day duels or import friend codes'}</div>
          </div>
          <button class="btn btn-sm btn-cream" data-action="season-tab" data-tab="friends">${zh ? '前往挑戰' : 'Open'}</button>
        </section>
        `}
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
    const playerCls = CLASSES.find((c) => c.id === state.profile.classId) || CLASSES[0];
    const overall = getOverallRating();
    const equippedFrame = getEquippedSeasonReward('frameId');

    const logKeys = Object.keys(state.dayLogs);
    const totalDone = logKeys.reduce((a, d) => a + ((state.dayLogs[d].completedIds || []).length), 0);
    const totalPossible = Math.max(1, logKeys.length * Math.max(1, state.quests.length));
    const compRate = clamp(Math.round((totalDone / totalPossible) * 100), 0, 100);
    const bestSharedDays = friends.reduce((m, f) => Math.max(m, Math.min(streak, Number(f.streak) || 0)), 0);

    const recentActivity = [];
    (state.workouts.history || []).slice(-4).reverse().forEach((w) => {
      recentActivity.push({ date: w.date, kind: 'WORKOUT', label: w.name, xp: `+${w.xpEarned} XP`, iconName: 'dumbbell' });
    });
    (state.journal || []).slice(-4).reverse().forEach((j) => {
      recentActivity.push({ date: j.date, kind: 'JOURNAL', label: j.title, xp: 'REFLECT', iconName: 'book' });
    });
    (state.tools.meditationLogs || []).slice(-3).reverse().forEach((ml) => {
      recentActivity.push({ date: ml.date, kind: 'MEDITATE', label: `${ml.programName} (${ml.durationMin}m)`, xp: ml.xpEarned ? `+${ml.xpEarned} XP` : 'LOGGED', iconName: 'moon' });
    });
    logKeys.slice(-5).reverse().forEach((d) => {
      const cnt = (state.dayLogs[d].completedIds || []).length;
      if (cnt > 0) recentActivity.push({ date: d, kind: 'QUESTS', label: `${cnt} ${zh ? '項每日任務' : 'quests cleared'}`, xp: `${(state.dayLogs[d].xpNet || 0) >= 0 ? '+' : ''}${state.dayLogs[d].xpNet || 0} XP`, iconName: 'check' });
    });
    recentActivity.sort((a, b) => (a.date < b.date ? 1 : -1));

    return `
      <div class="row-between">
        <button class="btn btn-sm" data-action="set-subview" data-sub="main">${icon('chevron-left', 16)} ${t('back')}</button>
        <span class="eyebrow">${zh ? '玩家檔案' : 'PLAYER PROFILE'}</span>
        <button class="icon-btn sm" data-action="open-settings" aria-label="${t('settings')}">${icon('gear', 17)}</button>
      </div>

      <section class="card card-stack" style="text-align:center;padding:20px 16px;">
        <img class="profile-avatar-lg ${getEquippedFrameClass()}" src="${getAvatarImg()}" alt="${escapeHtml(state.profile.name)}" decoding="async">
        <h2 class="screen-title" style="font-size:24px;margin-top:4px;">${escapeHtml(state.profile.name)}</h2>
        ${getEquippedTitleText() ? `<div style="display:flex;justify-content:center;"><span class="badge-pill badge-gold">${icon('crown', 12)} ${escapeHtml(getEquippedTitleText())}</span></div>` : ''}
        <div class="chip-row" style="justify-content:center;">
          <span class="badge-pill badge-accent">${escapeHtml(zh ? playerCls.nameZh : playerCls.nameEn)}</span>
          <span class="badge-pill badge-gold">${current.nameEn.toUpperCase()} ${current.hasSub === false ? '' : subTier}</span>
          <span class="badge-pill">DAY ${progDay}/66</span>
          ${equippedFrame ? `<span class="badge-pill">${icon('shield', 11)} ${escapeHtml(zh ? equippedFrame.titleZh : equippedFrame.titleEn)}</span>` : ''}
        </div>
        <div class="muted-text">${zh ? `目標起床 ${state.profile.wakeTime || '07:00'} · 強度 ${{steady:'穩健',balanced:'標準',intense:'硬派'}[state.profile.intensity] || state.profile.intensity}` : `Wake ${state.profile.wakeTime || '07:00'} · ${state.profile.intensity}`}</div>
        <div class="avatar-picker-grid-3" style="margin-top:6px;">
          ${AVATAR_OPTIONS.map((o) => `<button type="button" class="avatar-thumb ${gender === o.id ? 'active' : ''}" data-action="toggle-avatar" data-avatar="${o.id}" aria-label="${zh ? o.zh : o.en}"><img src="${o.img}" alt="" loading="lazy" decoding="async"><span>${zh ? o.zh : o.en}</span></button>`).join('')}
        </div>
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

      <section class="card card-stack">
        <div class="row-between">
          <div class="eyebrow eyebrow-brand">${zh ? '五維屬性條' : 'CORE STAT MINI BARS'}</div>
          <span class="badge-pill badge-accent">OVR ${overall}</span>
        </div>
        <div class="stat-bar-list">
          ${STAT_KEYS.map((k) => {
            const val = getStatRating(k);
            return `
              <div class="profile-stat-row">
                <div class="row-between" style="font-size:12px;">
                  <div class="row-start" style="gap:6px;">${statIcon(k, 14)}<strong>${STAT_META[k].en}</strong></div>
                  <span style="font-weight:800;font-variant-numeric:tabular-nums;">${val}/99</span>
                </div>
                <div class="progress-track" style="height:6px;"><div class="progress-fill" style="width:${val}%;background:${STAT_META[k].color};"></div></div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      ${renderSeventyTrackerCard(false)}

      <section class="card card-stack">
        <div class="row-between" style="flex-wrap:wrap;gap:8px;">
          <div class="row-start" style="min-width:0;">
            <div class="avatar-stack">
              <img src="${getAvatarImg('male')}" alt="" decoding="async" loading="lazy">
              <img src="${getAvatarImg('female')}" alt="" decoding="async" loading="lazy">
            </div>
            <div style="min-width:0;">
              <div class="eyebrow eyebrow-brand">${zh ? '好友連勝圈與共享紀錄' : 'FRIEND CIRCLE & SHARED STREAK'}</div>
              <div class="row-start" style="gap:6px;margin-top:2px;flex-wrap:wrap;">
                <span class="badge-pill">${icon('flame', 12)} ${streak}D ${zh ? '你' : 'You'}</span>
                <span class="badge-pill badge-gold">${friends.length} ${zh ? '位好友' : 'friends'}</span>
                ${friends.length ? `<span class="badge-pill badge-success">${bestSharedDays}D ${zh ? '最長共享連勝' : 'shared best'}</span>` : ''}
              </div>
            </div>
          </div>
          <button class="btn btn-sm" data-action="open-friend-challenges">${icon('swords', 14)} ${zh ? '挑戰' : 'Duels'}</button>
        </div>

        <div class="ai-status-box warn" style="font-size:11px;">
          <strong>${zh ? '純本機資料說明：' : 'Local-Only Disclosure:'}</strong>
          ${zh
            ? '好友名單由匯入嘅 LR1 邀請碼快照儲存在此裝置（無雲端即時連線）。「提醒 Nudge」會產生可分享文字與 LRN1 提醒碼俾你透過通訊軟件發送。'
            : 'Friends are local LR1 code snapshots stored only on this device (no live backend). Nudge generates shareable text & an LRN1 code to send manually.'}
        </div>

        <div class="card-stack" style="gap:8px;">
          ${friends.map((f, idx) => {
            const fCls = CLASSES.find((c) => c.id === f.classId) || CLASSES[0];
            const sharedDays = Math.min(streak, Math.max(0, Number(f.streak) || 0));
            return `
              <div class="friend-row-card">
                <div class="row-between" style="gap:8px;">
                  <div class="row-start" style="min-width:0;flex:1;">
                    <img class="lb-avatar" src="${getAvatarImg(idx % 2 === 0 ? 'female' : 'male')}" alt="" decoding="async" loading="lazy">
                    <div style="min-width:0;">
                      <div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(f.name)}</div>
                      <div class="muted-text" style="font-size:11px;">${escapeHtml(zh ? fCls.nameZh : fCls.nameEn)} · LV.${Number(f.level) || 1} · ${Number(f.xp) || 0} XP</div>
                    </div>
                  </div>
                  <div class="row-start" style="gap:5px;flex-shrink:0;">
                    <span class="badge-pill" style="font-size:10px;padding:3px 7px;">${icon('flame', 11)} ${Number(f.streak) || 0}D</span>
                    <span class="badge-pill badge-success" style="font-size:10px;padding:3px 7px;">${sharedDays}D ${zh ? '同步' : 'shared'}</span>
                  </div>
                </div>
                <div class="row-between" style="margin-top:8px;gap:8px;">
                  <button type="button" class="btn btn-sm btn-cream flex-1" data-action="nudge-friend" data-id="${f.id}">${icon('bell', 13)} ${zh ? '產生提醒 Nudge' : 'Nudge'}</button>
                  <button type="button" class="btn btn-sm btn-danger" data-action="remove-friend" data-id="${f.id}" aria-label="${t('delete')}">${icon('trash', 13)} ${zh ? '移除' : 'Remove'}</button>
                </div>
              </div>
            `;
          }).join('') || `<div class="muted-text" style="text-align:center;padding:8px 0;">${zh ? '尚未匯入好友，可於下方填入 LR1 邀請碼或按「示範好友碼」測試。' : 'No imported friends yet. Paste an LR1 code below or tap Sample.'}</div>`}
        </div>

        <div class="row-between" style="gap:8px;">
          <button type="button" class="btn btn-sm flex-1" data-action="gen-invite-code">${icon('share', 13)} ${zh ? '我嘅 LR1 邀請碼' : 'My LR1 Code'}</button>
          <button type="button" class="btn btn-sm flex-1" data-action="gen-sample-friend">${zh ? '示範好友碼' : 'Sample Code'}</button>
        </div>
        ${ui.exportedInviteCode ? `
          <div class="mono-box">${escapeHtml(ui.exportedInviteCode)}</div>
          <button type="button" class="btn btn-sm btn-cream" data-action="copy-invite-code">${icon('copy', 13)} ${zh ? '複製／分享邀請碼' : 'Copy / Share LR1'}</button>
        ` : ''}
        <form id="import-friend-form" class="row-between" style="gap:8px;align-items:flex-end;">
          <div class="field flex-1">
            <label class="field-label" for="friend-code-in">${zh ? '匯入好友碼 (LR1-...)' : 'Add Friend (LR1-...)'}</label>
            <input id="friend-code-in" class="input" name="code" value="${escapeHtml(ui.friendCodeInput)}" placeholder="LR1-...">
          </div>
          <button type="submit" class="btn btn-primary" style="min-height:44px;flex-shrink:0;">${zh ? '匯入' : 'Add'}</button>
        </form>
      </section>

      <section class="card card-stack">
        <div class="eyebrow eyebrow-gold">${zh ? '賽季外觀與稱號裝備' : 'SEASON COSMETICS'}</div>
        <div class="chip-row">
          ${SEASON_REWARDS.filter((r) => r.type !== 'cardpack' && state.season.claimedRewards.includes(r.id)).map((r) => {
            const cos = (state.season && state.season.cosmetics) || {};
            const slotKey = r.type === 'frame' ? 'frameId' : (r.type === 'wallpaper' ? 'wallpaperId' : 'titleId');
            const eq = cos[slotKey] === r.id;
            return `<button class="chip ${eq ? 'active' : ''}" data-action="equip-season-item" data-id="${r.id}">${eq ? icon('check', 12) : ''} <span>${escapeHtml(zh ? r.titleZh : r.titleEn)}</span></button>`;
          }).join('') || `<span class="muted-text">${zh ? '尚未解鎖賽季外觀（150 XP 起解鎖第一個頭像框）' : 'No season cosmetics unlocked yet (first frame unlocks at 150 XP).'}</span>`}
        </div>
      </section>

      <section class="card card-stack">
        <div class="eyebrow">${zh ? '最近動態' : 'RECENT ACTIVITY'}</div>
        ${recentActivity.slice(0, 8).map((act) => `
          <div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--line);">
            <div class="row-start" style="min-width:0;flex:1;">
              <span class="tool-icon-box">${icon(act.iconName, 15)}</span>
              <div style="min-width:0;">
                <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(act.label)}</div>
                <div class="muted-text">${act.date} · ${act.kind}</div>
              </div>
            </div>
            <span class="badge-pill" style="flex-shrink:0;">${act.xp}</span>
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
    const tplMoves = (id) => {
      const tp = WORKOUT_TEMPLATES.find((w) => w.id === id);
      return tp ? `${tp.items.length} ${zh ? '個動作' : 'moves'}` : '';
    };

    return `
      <main class="main-content">
        ${timers.workout.active ? renderActiveWorkoutPanel() : `
          <section class="wk-hero">
            <img class="wk-hero-bg" src="./assets-v2/workout-hero.jpg" alt="" decoding="async" fetchpriority="high">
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
                  <div class="wk-stat-box"><div class="eyebrow">SESSIONS</div><strong class="wk-stat-val">${state.workouts.history.length}</strong></div>
                  <div class="wk-stat-box"><div class="eyebrow">MOVES</div><strong class="wk-stat-val">${EXERCISES.length}</strong></div>
                  <div class="wk-stat-box"><div class="eyebrow">REWARD</div><strong class="wk-stat-val" style="color:var(--brand-2);">+45 XP</strong></div>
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
              <div class="wk-qtile-top">
                <div class="eyebrow eyebrow-brand">PUSH / PULL</div>
                <span style="color:var(--brand-2);display:inline-flex;">${icon('dumbbell', 14)}</span>
              </div>
              <div>
                <div class="wk-qtile-title">${zh ? '上肢力量' : 'Upper Push/Pull'}</div>
                <div class="wk-qtile-meta">${tplMoves('wt_upper')} · +45 XP</div>
              </div>
            </button>
            <button class="wk-qtile c-blue" data-action="wk-start-template" data-id="wt_lower">
              <div class="wk-qtile-top">
                <div class="eyebrow" style="color:var(--stat-wisdom);">LEGS & CORE</div>
                <span style="color:var(--stat-wisdom);display:inline-flex;">${icon('zap', 14)}</span>
              </div>
              <div>
                <div class="wk-qtile-title">${zh ? '下肢與核心' : 'Lower & Core'}</div>
                <div class="wk-qtile-meta">${tplMoves('wt_lower')} · +45 XP</div>
              </div>
            </button>
            <button class="wk-qtile c-red" data-action="wk-start-template" data-id="wt_hiit">
              <div class="wk-qtile-top">
                <div class="eyebrow" style="color:var(--stat-strength);">HIIT BURN</div>
                <span style="color:var(--stat-strength);display:inline-flex;">${icon('flame', 14)}</span>
              </div>
              <div>
                <div class="wk-qtile-title">${zh ? '高強度燃脂' : 'Bodyweight HIIT'}</div>
                <div class="wk-qtile-meta">${tplMoves('wt_hiit')} · +45 XP</div>
              </div>
            </button>
            <button class="wk-qtile c-green" data-action="wk-start-template" data-id="wt_quick">
              <div class="wk-qtile-top">
                <div class="eyebrow eyebrow-up">MORNING</div>
                <span style="color:var(--up);display:inline-flex;">${icon('sunrise', 14)}</span>
              </div>
              <div>
                <div class="wk-qtile-title">${zh ? '早安 10 分鐘' : 'Morning Ignition'}</div>
                <div class="wk-qtile-meta">${tplMoves('wt_quick')} · +45 XP</div>
              </div>
            </button>
          </div>

          <button class="workout-strip" data-action="set-subview" data-sub="builder">
            <img src="./assets-v2/workout.jpg" alt="" decoding="async" loading="lazy">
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
    const q = (ui.workoutSearch || '').trim().toLowerCase();
    const diffFilter = ui.workoutDiff || 'all';
    const filtered = EXERCISES.filter((ex) => {
      if (ui.workoutMuscle !== 'all' && ex.muscle !== ui.workoutMuscle) return false;
      if (diffFilter !== 'all' && (ex.difficulty || 'beginner') !== diffFilter) return false;
      if (ui.workoutEquipFree && !ex.equipmentFree) return false;
      if (q && !ex.nameZh.toLowerCase().includes(q) && !ex.nameEn.toLowerCase().includes(q)
        && !(ex.cueZh || '').toLowerCase().includes(q) && !(ex.cueEn || '').toLowerCase().includes(q)) return false;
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
      ['cardio', zh ? '心肺' : 'Cardio'],
      ['mobility', zh ? '活動度' : 'Mobility']
    ];
    const diffs = [
      ['all', zh ? '全難度' : 'All Levels'],
      ['beginner', zh ? '初階' : 'Beginner'],
      ['intermediate', zh ? '中階' : 'Intermediate'],
      ['advanced', zh ? '進階' : 'Advanced']
    ];
    const diffLabel = {
      beginner: zh ? '初階' : 'Beginner',
      intermediate: zh ? '中階' : 'Intermediate',
      advanced: zh ? '進階' : 'Advanced'
    };

    return `
      <div class="card card-stack">
        <div class="row-between">
          <span class="eyebrow">${zh ? '動作資料庫' : 'EXERCISE LIBRARY'}</span>
          <span class="badge-pill badge-accent">${filtered.length} / ${EXERCISES.length}</span>
        </div>
        <div class="field">
          <label class="field-label" for="wk-search">${t('search')}</label>
          <input id="wk-search" class="input" data-ui-input="workoutSearch" value="${escapeHtml(ui.workoutSearch)}">
        </div>
        <div class="chip-row">
          ${muscles.map(([id, label]) => `<button class="chip ${ui.workoutMuscle === id ? 'active' : ''}" data-action="wk-filter-muscle" data-muscle="${id}">${label}</button>`).join('')}
        </div>
        <div class="chip-row">
          ${diffs.map(([id, label]) => `<button class="chip ${diffFilter === id ? 'active' : ''}" data-action="wk-filter-diff" data-diff="${id}">${label}</button>`).join('')}
          <button class="chip ${ui.workoutEquipFree ? 'active' : ''}" data-action="wk-toggle-equipfree">${zh ? '只睇零器材' : 'Equipment-Free'}</button>
        </div>
      </div>
      <div class="card-stack">
        ${filtered.map((ex) => `
          <div class="card card-stack" style="gap:8px;">
            <div class="row-between" style="align-items:flex-start;gap:8px;">
              <div class="flex-1" style="min-width:0;">
                <div style="font-weight:800;font-size:15px;">${escapeHtml(zh ? ex.nameZh : ex.nameEn)}</div>
                <div class="chip-row" style="margin-top:4px;">
                  <span class="badge-pill">${ex.sets}×${ex.reps}</span>
                  <span class="badge-pill">${escapeHtml(zh ? (ex.equipmentZh || (ex.equipmentFree ? '徒手' : '器械')) : (ex.equipmentEn || (ex.equipmentFree ? 'Bodyweight' : 'Gear')))}</span>
                  <span class="badge-pill diff-pill-${ex.difficulty || 'beginner'}">${diffLabel[ex.difficulty || 'beginner']}</span>
                </div>
              </div>
              <div class="row-start" style="gap:6px;flex-shrink:0;">
                <button class="btn btn-sm" data-action="wk-ex-detail" data-id="${ex.id}">${zh ? '詳情' : 'Guide'}</button>
                <button class="btn btn-sm btn-primary" data-action="wk-add-quick" data-id="${ex.id}">${timers.workout.active ? (zh ? '+加入' : '+Add') : (zh ? '開練' : 'Train')}</button>
              </div>
            </div>
            <div class="muted-text" style="font-size:12px;">${escapeHtml(zh ? ex.cueZh : (ex.cueEn || ex.cueZh))}</div>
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
    if (sub === 'water') return `<main class="main-content">${renderWaterTool()}</main>`;
    if (sub === 'sleep') return `<main class="main-content">${renderSleepTool()}</main>`;
    if (sub === 'journal') return `<main class="main-content">${renderJournalScreen(true)}</main>`;
    if (sub === 'cards') return `<main class="main-content">${renderCardsScreen()}</main>`;
    if (sub === 'settings') return `<main class="main-content">${renderSettingsScreen()}</main>`;

    const zh = isZh();
    const tiles = [
      { id: 'workout', icon: 'dumbbell', img: './assets-v2/workout-hero.jpg', titleZh: '體能訓練中心', titleEn: 'Workout Hub', descZh: '課表、組數計時與紀錄', descEn: 'Plans, sets & history' },
      { id: 'calories', icon: 'utensils', img: './assets-v2/quest-wake-water.jpg', titleZh: '卡路里與食物庫', titleEn: 'Calorie Tracker', descZh: '本地食物估算＋餐食相片', descEn: 'Local DB + meal photo' },
      { id: 'pomodoro', icon: 'clock', img: './assets-v2/quest-focus-study.jpg', titleZh: '專注番茄鐘', titleEn: 'Focus Pomodoro', descZh: '圓形倒數＋Focus XP', descEn: 'Deep work timer + XP' },
      { id: 'books', icon: 'book-open', img: './assets-v2/quest-reading.jpg', titleZh: '精選書摘與筆記', titleEn: 'Book Summaries', descZh: '18 篇原創精要＋個人筆記', descEn: 'Original summaries + notes' },
      { id: 'meditation', icon: 'wind', img: './assets-v2/meditation.jpg', titleZh: '呼吸引導冥想', titleEn: 'Meditation', descZh: '4-7-8 / 箱式＋語音提示', descEn: 'Guided breath + voice' },
      { id: 'focuslock', icon: 'shield', img: './assets-v2/insight-rogue-hero.jpg', titleZh: '專注鎖定 Focus Lock', titleEn: 'Focus Lock', descZh: '全螢幕專注誓約鎖定', descEn: 'Fullscreen pledge lock' },
      { id: 'counter', icon: 'hash', img: './assets-v2/quest-pushup.jpg', titleZh: '運動次數計數器', titleEn: 'Rep Counter', descZh: '大按鈕快速計次＋入帳', descEn: 'Tap counter + Strength XP' },
      { id: 'water', icon: 'droplet', img: './assets-v2/quest-wake-water.jpg', titleZh: '飲水追蹤', titleEn: 'Water Tracker', descZh: '每日 8 杯達標 +XP', descEn: 'Daily hydration goal +XP' },
      { id: 'sleep', icon: 'moon', img: './assets-v2/sleep-night.jpg', titleZh: '睡眠追蹤', titleEn: 'Sleep Tracker', descZh: '每晚 8 小時達標 +XP', descEn: 'Nightly recovery goal +XP' },
      { id: 'journal', icon: 'book', img: './assets-v2/hero-night-city.jpg', titleZh: '覆盤日記 Journal', titleEn: 'Daily Journal', descZh: '相片、心情、完成任務', descEn: 'Mood, photo, quest log' },
      { id: 'cards', icon: 'layers', img: './assets-v2/character-female.jpg', titleZh: '勵志卡牌圖鑑', titleEn: 'Motivational Cards', descZh: '抽取並收藏 60 張卡牌', descEn: 'Draw & collect 60 cards' }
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
              <img src="${tl.img}" alt="" decoding="async" loading="lazy">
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
          <img class="photo-preview" src="${ui.caloriePhotoPreview}" alt="Meal preview" decoding="async" loading="lazy">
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
            ${e.photoDataUrl ? `<img class="photo-preview" src="${e.photoDataUrl}" alt="Meal photo" decoding="async" loading="lazy">` : ''}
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
      <div class="tool-hero-strip"><img src="./assets-v2/quest-focus-study.jpg" alt="" decoding="async"><div class="ths-label">${zh ? '入定 · 一次只做一件事' : 'One task. Full focus.'}</div></div>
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
    const cats = [
      ['all', zh ? '全部' : 'All'],
      ['habits', zh ? '習慣' : 'Habits'],
      ['focus', zh ? '專注' : 'Focus'],
      ['mindset', zh ? '心態' : 'Mindset'],
      ['health', zh ? '體能睡眠' : 'Health'],
      ['learning', zh ? '學習' : 'Learning'],
      ['communication', zh ? '溝通' : 'Comm.']
    ];
    const cat = ui.bookCategory || 'all';
    const bq = (ui.bookSearch || '').trim().toLowerCase();
    const filteredBooks = allBooks.filter((b) => {
      if (cat !== 'all' && (b.category || 'habits') !== cat) return false;
      if (bq && !(b.titleZh || '').toLowerCase().includes(bq) && !(b.titleEn || '').toLowerCase().includes(bq) && !(b.themeZh || '').toLowerCase().includes(bq)) return false;
      return true;
    });
    const listForSelect = filteredBooks.length ? filteredBooks : allBooks;
    const activeBook = listForSelect.find((b) => b.id === ui.selectedBookId) || listForSelect[0];
    const note = state.tools.bookNotes[activeBook.id] || '';
    const isRead = state.tools.booksRead.includes(activeBook.id);
    const readPct = allBooks.length ? Math.round((state.tools.booksRead.length / allBooks.length) * 100) : 0;
    const fx = getActiveGearEffects();
    const bookXp = Math.round(30 * (1 + fx.focusToolXpPct / 100));
    const takeaways = (zh ? activeBook.takeawaysZh : activeBook.takeawaysEn) || [];

    const today = todayStr();
    const todayLog = getDayLog(today);
    const readingQuest = (state.quests || []).find((q) => q.tag === 'reading' || /read|book|閱讀|書/i.test(`${q.id} ${q.titleEn} ${q.titleZh}`));
    const rqDone = readingQuest ? todayLog.completedIds.includes(readingQuest.id) : false;

    return `
      ${renderToolHeader(zh ? '精選書摘與筆記' : 'Book Summaries')}
      <div class="card card-stack" style="gap:8px;">
        <div class="row-between">
          <span class="badge-pill badge-accent">${zh ? `已讀 ${state.tools.booksRead.length}/${allBooks.length}` : `${state.tools.booksRead.length}/${allBooks.length} READ`}</span>
          <button class="btn btn-sm" data-action="open-add-book">${icon('plus', 14)} ${zh ? '新增書摘' : 'Add Book'}</button>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${readPct}%"></div></div>
        <div class="field">
          <label class="field-label" for="bk-search">${t('search')}</label>
          <input id="bk-search" class="input" data-ui-input="bookSearch" value="${escapeHtml(ui.bookSearch || '')}">
        </div>
        <div class="chip-row">
          ${cats.map(([id, label]) => `<button class="chip ${cat === id ? 'active' : ''}" data-action="book-filter-cat" data-cat="${id}">${label}</button>`).join('')}
        </div>
      </div>

      <div class="h-scroll-chips">
        ${filteredBooks.map((b) => {
          const read = state.tools.booksRead.includes(b.id);
          return `
            <button class="chip ${b.id === activeBook.id ? 'active' : ''}" data-action="book-select" data-id="${b.id}">
              ${read ? icon('check', 13) : icon('book-open', 13)}
              <span>${escapeHtml(zh ? b.titleZh.split(' (')[0] : b.titleEn)}</span>
            </button>
          `;
        }).join('') || `<span class="muted-text">${t('noData')}</span>`}
      </div>

      <article class="card card-stack" style="padding:0;overflow:hidden;">
        <div style="position:relative;height:126px;">
          <img src="./assets-v2/quest-reading.jpg" alt="" style="width:100%;height:100%;object-fit:cover;opacity:0.6;" decoding="async">
          <div style="position:absolute;inset:0;background:linear-gradient(to top,var(--card) 5%,rgba(7,7,8,0.35));"></div>
          <div style="position:absolute;left:14px;right:14px;bottom:10px;gap:6px;" class="row-between">
            <div class="row-start" style="gap:6px;">
              <span class="img-chip">${escapeHtml(zh ? activeBook.themeZh : (activeBook.themeEn || activeBook.themeZh))}</span>
              <span class="img-chip">${icon('clock', 11)} ${activeBook.readMin || 4}m</span>
            </div>
            <button class="btn btn-sm ${isRead ? 'btn-cream' : 'btn-primary'}" style="min-height:36px;" data-action="book-toggle-read" data-id="${activeBook.id}">
              ${isRead ? `${icon('check', 14)} ${zh ? '已讀' : 'Read'}` : (zh ? `標記已讀 (+${bookXp} XP)` : `Mark Read (+${bookXp} XP)`)}
            </button>
          </div>
        </div>
        <div class="card-stack" style="padding:14px;">
          <h3 style="margin:0;font-size:20px;font-weight:900;">${escapeHtml(zh ? activeBook.titleZh : activeBook.titleEn)}</h3>
          <p style="margin:0;line-height:1.6;color:var(--ink-2);">${escapeHtml(zh ? activeBook.summaryZh : activeBook.summaryEn)}</p>
          ${takeaways.length ? `
            <div class="card-2 card-stack" style="gap:6px;">
              <div class="eyebrow">${zh ? '核心重點 KEY TAKEAWAYS' : 'KEY TAKEAWAYS'}</div>
              <ul class="book-takeaways">
                ${takeaways.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          <div class="card-2">
            <div class="eyebrow eyebrow-brand">${zh ? '今日實踐行動' : 'ACTION PROMPT'}</div>
            <div style="font-weight:700;margin-top:4px;">${escapeHtml(zh ? activeBook.actionZh : activeBook.actionEn)}</div>
          </div>
        </div>
      </article>

      ${readingQuest ? `
        <div class="card book-quest-bar row-between">
          <div style="min-width:0;flex:1;">
            <div class="eyebrow eyebrow-brand">${zh ? '每日閱讀任務連動' : 'LINKED READING QUEST'}</div>
            <div style="font-weight:800;font-size:13px;margin-top:2px;">${escapeHtml(zh ? readingQuest.titleZh : readingQuest.titleEn)}</div>
          </div>
          ${rqDone
            ? `<span class="badge-pill badge-success">${icon('check', 12)} ${zh ? '今日已達標' : 'Cleared'}</span>`
            : `<button type="button" class="btn btn-sm btn-primary" data-action="book-complete-reading-quest" data-id="${readingQuest.id}">${zh ? '一鍵完成任務' : 'Complete Quest'}</button>`}
        </div>
      ` : ''}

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
    const prog = MEDITATION_PROGRAMS.find((p) => p.id === m.programId) || MEDITATION_PROGRAMS[0];
    const curPhase = pat.phases[m.phaseIdx] || pat.phases[0];
    const curCue = prog.cues[clamp(m.cueIdx || 0, 0, prog.cues.length - 1)] || prog.cues[0];
    const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    const medLogs = (state.tools.meditationLogs || []).slice().reverse().slice(0, 6);
    const totalSess = state.tools.meditationSessions || 0;
    const totalMin = state.tools.meditationMinutes || 0;

    return `
      ${renderToolHeader(zh ? '引導冥想與環境聲' : 'Guided Meditation & Audio')}

      <div class="card card-stack" style="gap:8px;">
        <div class="row-between">
          <span class="eyebrow eyebrow-brand">${zh ? '選擇引導課程 (4 套)' : 'GUIDED PROGRAMS (4)'}</span>
          <span class="badge-pill">${totalSess} ${zh ? '次' : 'sessions'} · ${totalMin}m</span>
        </div>
        <div class="med-prog-grid">
          ${MEDITATION_PROGRAMS.map((p) => `
            <button type="button" class="med-prog-card ${m.programId === p.id ? 'active' : ''}" data-action="med-program" data-id="${p.id}">
              <div style="font-weight:800;font-size:13px;">${zh ? p.nameZh : p.nameEn}</div>
              <div class="muted-text" style="font-size:11px;line-height:1.35;">${zh ? p.descZh : p.descEn}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="med-hero-card" data-ambient-active="${medAmbient.active ? '1' : '0'}" data-ambient-layer="${escapeHtml(m.ambientId)}">
        <img class="med-hero-bg" src="./assets-v2/meditation.jpg" alt="" decoding="async" fetchpriority="high">
        <div class="med-hero-inner">
          <div class="med-cue-banner">
            <div class="row-between" style="font-size:10px;font-weight:800;color:var(--gold);">
              <span>${zh ? '引導提示' : 'GUIDED CUE'}</span>
              <span data-live="med-cue-step">${(m.cueIdx || 0) + 1}/${prog.cues.length}</span>
            </div>
            <div data-live="med-cue" style="font-size:13px;font-weight:700;line-height:1.45;margin-top:4px;">${escapeHtml(zh ? curCue.zh : curCue.en)}</div>
          </div>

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

          <div class="med-ambient-box">
            <div class="row-between" style="font-size:11px;font-weight:800;">
              <span class="eyebrow">${zh ? 'WebAudio 環境音景' : 'WEBAUDIO AMBIENT LAYER'}</span>
              <span style="color:var(--brand-2);">${medAmbient.active ? (zh ? '播放中' : 'PLAYING') : (zh ? '待命' : 'READY')} · <span data-live="med-vol-hdr">${Math.round((m.volume || 0) * 100)}%</span></span>
            </div>
            <div class="chip-row" style="justify-content:center;margin-top:6px;">
              ${AMBIENT_LAYERS.map((lay) => `
                <button type="button" class="chip ${m.ambientId === lay.id ? 'active' : ''}" data-action="med-ambient" data-id="${lay.id}">
                  ${icon(lay.iconName, 13)} <span>${zh ? lay.nameZh : lay.nameEn}</span>
                </button>
              `).join('')}
            </div>
            <div class="row-between" style="gap:10px;margin-top:8px;">
              <span class="muted-text" style="font-size:11px;">${icon('volume', 14)}</span>
              <input id="med-vol-slider" class="flex-1" type="range" min="0" max="100" value="${Math.round((m.volume || 0) * 100)}" data-med-vol aria-label="${zh ? '環境音量' : 'Ambient volume'}">
              <span class="muted-text" data-live="med-vol-pct" style="font-size:11px;min-width:34px;text-align:right;">${Math.round((m.volume || 0) * 100)}%</span>
            </div>
          </div>

          <button class="cta-primary" data-action="med-toggle">${m.running ? (zh ? '暫停冥想' : 'Pause') : (zh ? '開始冥想呼吸' : 'Start Meditation')}</button>
          <div class="row-between">
            <button class="btn flex-1" data-action="med-reset">${zh ? '重設' : 'Reset'}</button>
            <button class="btn flex-1" data-action="med-complete-now">${zh ? '結算冥想 (≥60s 計 XP)' : 'Finish (≥60s XP)'}</button>
          </div>
          <div class="muted-text" style="font-size:11px;">
            ${zh ? '防刷機制：靜坐需滿 60 秒方計入紀錄及獎勵 XP；每 5 分鐘冷卻一次，每日最多 4 次獲 XP。' : 'Anti-farm guard: ≥60s required to log & earn XP; 5-min cooldown & 4 rewarded sessions/day max.'}
          </div>
        </div>
      </div>

      <div class="card card-stack">
        <div class="row-between">
          <div class="eyebrow">${zh ? '冥想紀錄歷史' : 'SESSION HISTORY'}</div>
          <span class="badge-pill badge-gold">${totalSess} · ${totalMin}m</span>
        </div>
        ${medLogs.map((l) => `
          <div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--line);">
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:13px;">${escapeHtml(l.programName || (zh ? '冥想呼吸' : 'Meditation'))}</div>
              <div class="muted-text" style="font-size:11px;">${l.date} · ${l.durationMin}m (${l.elapsedSec || l.durationMin * 60}s)</div>
            </div>
            <span class="badge-pill ${l.xpEarned > 0 ? 'badge-success' : ''}">${l.xpEarned > 0 ? `+${l.xpEarned} XP` : '0 XP'}</span>
          </div>
        `).join('') || `<span class="muted-text">${t('noData')}</span>`}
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
      const fx = getActiveGearEffects();
      const baseXp = Math.max(20, 40 - leaveCount * 5);
      xpEarned = Math.round(baseXp * (1 + fx.focusToolXpPct / 100));
      const statGain = Math.round(xpEarned * 0.65 * (1 + (fx.statXpPct.discipline || 0) / 100));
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
    checkNewAchievementUnlocks();
    openFocusLockReportModal(report);
  }

  // Tool: Focus Lock
  function renderFocusLockTool() {
    const zh = isZh();
    const fl = timers.focusLock;
    const logs = (state.tools.focusLockLogs || []).slice(-5).reverse();
    return `
      ${renderToolHeader(zh ? '專注鎖定 Focus Lock' : 'Focus Lock')}
      <div class="tool-hero-strip"><img src="./assets-v2/insight-rogue-hero.jpg" alt="" style="object-position:center 30%;" decoding="async"><div class="ths-label">${zh ? '鎖定干擾，守住承諾' : 'Lock out distraction'}</div></div>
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
        <img class="focus-lock-bg" src="${getCharacterImg()}" alt="" decoding="async">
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
      <div class="tool-hero-strip"><img src="./assets-v2/quest-pushup.jpg" alt="" decoding="async"><div class="ths-label">${zh ? '每一下都計數' : 'Every rep counts'}</div></div>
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

  const JOURNAL_TAGS = [
    { id: 'win', zh: '勝利', en: 'Win' }, { id: 'lesson', zh: '教訓', en: 'Lesson' },
    { id: 'gratitude', zh: '感恩', en: 'Gratitude' }, { id: 'workout', zh: '訓練', en: 'Workout' },
    { id: 'study', zh: '學習', en: 'Study' }, { id: 'social', zh: '社交', en: 'Social' },
    { id: 'health', zh: '健康', en: 'Health' }, { id: 'idea', zh: '想法', en: 'Idea' }
  ];
  const BOSS_ART = {
    boss_7: ['./assets-v2/quest-wake-water.jpg', 200], boss_1: ['./assets-v2/meditation.jpg', 160],
    boss_2: ['./assets-v2/quest-focus-study.jpg', 260], boss_3: ['./assets-v2/workout.jpg', 320],
    boss_4: ['./assets-v2/rating-side-character.jpg', 240], boss_5: ['./assets-v2/hero-night-city.jpg', 30],
    boss_6: ['./assets-v2/insight-rogue-hero.jpg', 280], boss_8: ['./assets-v2/boss-void.jpg', 0]
  };
  function getBossArt(b) { return BOSS_ART[b.id] || ['./assets-v2/boss.jpg', 0]; }
  function getCardArt(c) {
    const byStat = { wisdom: './assets-v2/quest-reading.jpg', confidence: './assets-v2/quest-confidence.jpg',
      strength: './assets-v2/quest-pushup.jpg', discipline: './assets-v2/quest-wake-water.jpg', focus: './assets-v2/quest-focus-study.jpg' };
    if (c.rarity === 'legendary') return c.source === 'season' ? './assets-v2/season-gold.jpg' : './assets-v2/boss.jpg';
    if (c.rarity === 'epic') return './assets-v2/insight-rogue-hero.jpg';
    if (c.rarity === 'rare') return './assets-v2/hero-night-city.jpg';
    return byStat[c.stat] || './assets-v2/hero-night-city.jpg';
  }
  let jrRecorder = null;
  function toggleJournalVoiceNote() {
    const zh = isZh();
    if (jrRecorder && jrRecorder.state === 'recording') { jrRecorder.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { showToast(zh ? '此裝置不支援錄音，可用語音輸入。' : 'Recording unsupported here; use dictation.'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      const chunks = []; const started = Date.now();
      jrRecorder = new MediaRecorder(stream);
      jrRecorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      jrRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        ui.journalRecording = false;
        const blob = new Blob(chunks, { type: jrRecorder.mimeType || 'audio/mp4' });
        if (blob.size > 900000) { showToast(zh ? '錄音太長未儲存（上限約 60 秒）。' : 'Voice note too long, not saved.'); render(); return; }
        const rd = new FileReader();
        rd.onload = () => { ui.journalVoiceNote = String(rd.result || ''); render(); showToast(zh ? '語音筆記已錄好，發佈時一齊儲存。' : 'Voice note ready.'); };
        rd.readAsDataURL(blob);
      };
      jrRecorder.start(); ui.journalRecording = true; render();
      showToast(zh ? '錄音中…再㩒一次停止（最多 60 秒）' : 'Recording… tap again to stop (max 60s)');
      setTimeout(() => { if (jrRecorder && jrRecorder.state === 'recording' && Date.now() - started >= 59000) jrRecorder.stop(); }, 60000);
    }).catch(() => showToast(zh ? '未獲咪高峰權限，可用語音輸入。' : 'Microphone permission denied.'));
  }

  // Screen 11: Journal
  function renderJournalScreen(showBack = true) {
    const zh = isZh();
    const q = ui.journalSearch.trim().toLowerCase();
    const editing = ui.editingJournalId ? state.journal.find((j) => j.id === ui.editingJournalId) : null;
    const activeMood = editing ? editing.mood : (ui.journalMood || 'steady');
    const list = (state.journal || []).filter((j) => {
      if (ui.journalMoodFilter !== 'all' && j.mood !== ui.journalMoodFilter) return false;
      if (ui.journalTagFilter !== 'all' && !(j.tags || []).includes(ui.journalTagFilter)) return false;
      if (q && !j.title.toLowerCase().includes(q) && !j.text.toLowerCase().includes(q) && !(j.tags || []).join(' ').includes(q)) return false;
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
        <div class="field">
          <span class="field-label">${zh ? '標籤 Tags（可多選）' : 'Tags'}</span>
          <div class="chip-row">
            ${JOURNAL_TAGS.map((tg) => { const on = (ui.journalTags.length || !editing ? ui.journalTags : (editing.tags || [])).includes(tg.id); return `<button type="button" class="chip ${on ? 'active' : ''}" data-action="jr-toggle-tag" data-tag="${tg.id}">#${zh ? tg.zh : tg.en}</button>`; }).join('')}
          </div>
        </div>
        <div class="row-between" style="gap:8px;">
          <button type="button" class="btn flex-1 ${ui.journalRecording ? 'btn-danger' : ''}" data-action="jr-voice-note">${icon('mic', 15)} ${ui.journalRecording ? (zh ? '停止錄音' : 'Stop recording') : (zh ? '錄語音筆記' : 'Record voice note')}</button>
          ${(ui.journalVoiceNote || (editing && editing.voiceNote)) ? `<button type="button" class="btn" data-action="jr-clear-voice">${zh ? '刪除錄音' : 'Remove'}</button>` : ''}
        </div>
        ${(ui.journalVoiceNote || (editing && editing.voiceNote)) ? `<audio controls preload="metadata" style="width:100%;" src="${ui.journalVoiceNote || editing.voiceNote}"></audio>` : ''}
        <label class="upload-drop" for="jr-photo">
          ${icon('camera', 20)}
          <span>${zh ? '點擊附上相片（最多 4 張，本地壓縮儲存）' : 'Tap to attach photos (up to 4, compressed)'}</span>
          <input id="jr-photo" class="sr-only-input" type="file" accept="image/*" multiple data-photo-target="journal">
        </label>
        ${(() => { const ph = (ui.journalPhotos && ui.journalPhotos.length) ? ui.journalPhotos : (editing ? (editing.photos && editing.photos.length ? editing.photos : (editing.photoDataUrl ? [editing.photoDataUrl] : [])) : []); return ph.length ? `<div class="journal-photo-grid">${ph.map((src, i) => `<div class="journal-photo-cell"><img src="${src}" alt="Journal photo ${i + 1}" decoding="async" loading="lazy"><button type="button" class="journal-photo-remove" data-action="jr-remove-photo" data-idx="${i}" aria-label="Remove photo">${icon('x', 12)}</button></div>`).join('')}</div>` : ''; })()}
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
        <div class="chip-row">
          <button class="chip ${ui.journalTagFilter === 'all' ? 'active' : ''}" data-action="jr-tag-filter" data-tag="all">${zh ? '全部標籤' : 'All tags'}</button>
          ${JOURNAL_TAGS.map((tg) => `<button class="chip ${ui.journalTagFilter === tg.id ? 'active' : ''}" data-action="jr-tag-filter" data-tag="${tg.id}">#${zh ? tg.zh : tg.en}</button>`).join('')}
        </div>
      </div>

      <div class="card-stack">
        ${list.map((j) => {
          const mObj = moods.find((x) => x.id === j.mood) || moods[1];
          return `
            <article class="card journal-card">
              ${(j.photos && j.photos.length > 1)
                ? `<div class="journal-photo-grid cover">${j.photos.slice(0, 4).map((src) => `<div class="journal-photo-cell"><img src="${src}" alt="Journal attachment" decoding="async" loading="lazy"></div>`).join('')}</div>`
                : (j.photoDataUrl
                  ? `<img class="journal-cover" src="${j.photoDataUrl}" alt="Journal attachment" decoding="async" loading="lazy">`
                  : `<img class="journal-cover strip" src="${mObj.art}" alt="" decoding="async" loading="lazy">`)}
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
                ${(j.tags && j.tags.length) ? `<div class="chip-row">${j.tags.map((tid) => { const tg = JOURNAL_TAGS.find((x) => x.id === tid); return tg ? `<span class="badge-pill">#${zh ? tg.zh : tg.en}</span>` : ''; }).join('')}</div>` : ''}
                ${j.voiceNote ? `<audio controls preload="metadata" style="width:100%;" src="${j.voiceNote}"></audio>` : ''}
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
    const rarFilter = ui.cardRarityFilter || 'all';
    const filtered = CARDS.filter((c) => {
      if (ui.cardFilter !== 'all' && c.stat !== ui.cardFilter) return false;
      if (rarFilter !== 'all' && c.rarity !== rarFilter) return false;
      return true;
    });
    const rarities = ['common', 'rare', 'epic', 'legendary'];
    const rarColors = { common: 'var(--ink-2)', rare: '#5EA8FF', epic: '#A78BFA', legendary: 'var(--gold)' };

    return `
      ${renderToolHeader(t('cardsTitle'))}
      <div class="tarot-stage">
        <div class="tarot-card rar-${pinned.rarity} ${ui.cardFlipping ? 'flipping' : ''}" data-action="flip-tarot-preview">
          <img class="tarot-card-bg" src="${(pinned.rarity === 'epic' || pinned.rarity === 'legendary') ? getCardArt(pinned) : (getEquippedWallpaperSrc() || getCardArt(pinned))}" alt="" decoding="async" fetchpriority="high">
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

      <div class="card card-stack" style="gap:8px;">
        <div class="row-between">
          <span class="eyebrow">${zh ? '圖鑑收集進度（稀有度 / 屬性）' : 'COLLECTION BY RARITY & STAT'}</span>
          <span class="badge-pill badge-gold">${collected.size}/${CARDS.length}</span>
        </div>
        <div class="rarity-grid-4">
          ${rarities.map((r) => {
            const totalR = CARDS.filter((c) => c.rarity === r).length;
            const ownR = CARDS.filter((c) => c.rarity === r && collected.has(c.id)).length;
            return `
              <button type="button" class="wk-stat-box" style="text-align:center;cursor:pointer;border-color:${rarFilter === r ? 'var(--cream)' : 'var(--line)'};" data-action="card-rarity-filter" data-rarity="${rarFilter === r ? 'all' : r}">
                <div class="eyebrow" style="color:${rarColors[r]};font-size:9px;">${r.toUpperCase()}</div>
                <strong style="font-size:15px;">${ownR}/${totalR}</strong>
              </button>
            `;
          }).join('')}
        </div>
        <div class="chip-row">
          ${STAT_KEYS.map((k) => {
            const totS = CARDS.filter((c) => c.stat === k).length;
            const ownS = CARDS.filter((c) => c.stat === k && collected.has(c.id)).length;
            return `<span class="badge-pill" style="font-size:10px;padding:3px 7px;">${statIcon(k, 11)} ${STAT_META[k].short} ${ownS}/${totS}</span>`;
          }).join('')}
        </div>
      </div>

      <div class="h-scroll-chips">
        <button class="chip ${ui.cardFilter === 'all' ? 'active' : ''}" data-action="card-filter" data-stat="all">${zh ? '全部' : 'All'}</button>
        ${STAT_KEYS.map((k) => `<button class="chip ${ui.cardFilter === k ? 'active' : ''}" data-action="card-filter" data-stat="${k}">${STAT_META[k].en}</button>`).join('')}
      </div>

      <div class="card-coll-grid">
        ${filtered.map((c) => {
          const own = collected.has(c.id);
          const isPin = c.id === pinned.id;
          return `
            <div class="card card-stack rar-card-${c.rarity}" style="padding:10px;opacity:${own ? 1 : 0.45};border-color:${isPin ? 'var(--cream)' : ''};justify-content:space-between;">
              <div class="row-between">
                <span class="eyebrow" style="color:${STAT_META[c.stat].color};font-size:10px;">${STAT_META[c.stat].short}</span>
                <span class="muted-text" style="font-size:9px;text-transform:uppercase;color:${rarColors[c.rarity]};">${c.rarity}</span>
              </div>
              <img class="card-art-thumb rar-thumb-${c.rarity}" src="${getCardArt(c)}" alt="" style="${own ? '' : 'filter:grayscale(1) brightness(0.45);'}" decoding="async" loading="lazy">
              <div style="font-weight:800;font-size:12px;line-height:1.25;">${own ? escapeHtml(zh ? c.titleZh : c.titleEn) : '?'}</div>
              ${own
                ? `<button class="btn btn-sm ${isPin ? 'btn-cream' : ''}" style="min-height:32px;padding:4px 8px;font-size:11px;" data-action="pin-card" data-id="${c.id}">${isPin ? (zh ? '已置頂' : 'Pinned') : (zh ? '置頂' : 'Pin')}</button>`
                : `<span class="muted-text" style="font-size:10px;">${icon('lock', 11)} ${c.source === 'season' ? 'Season' : (c.source === 'boss' ? 'Boss' : '')}</span>`}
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
        <div class="settings-row settings-avatar-row">
          <div class="row-between">
            <div class="row-start"><img class="top-avatar-img" src="${getAvatarImg()}" alt="" decoding="async"><span style="font-weight:700;">${zh ? '角色外觀' : 'Avatar'}</span></div>
            <span class="muted-text" style="font-size:12px;">${escapeHtml(zh ? (AVATAR_OPTIONS.find((o) => o.id === gender) || AVATAR_OPTIONS[0]).zh : (AVATAR_OPTIONS.find((o) => o.id === gender) || AVATAR_OPTIONS[0]).en)}</span>
          </div>
          <div class="avatar-picker-row-6">
            ${AVATAR_OPTIONS.map((o) => `<button type="button" class="avatar-thumb sm ${gender === o.id ? 'active' : ''}" data-action="toggle-avatar" data-avatar="${o.id}" aria-label="${zh ? o.zh : o.en}"><img src="${o.img}" alt="" loading="lazy" decoding="async"></button>`).join('')}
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
          <input id="set-steps" class="input flex-1" type="number" name="steps" value="${hb.steps}" style="min-height:38px;">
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

      <div class="eyebrow">${zh ? '通知排程與連勝警報' : 'NOTIFICATION SCHEDULE'}</div>
      <div class="settings-group">
        ${(() => {
          const r = ensureRemindersShape();
          const nextInfo = getNextReminderSummary();
          return `
            ${REMINDER_SLOTS.map((slot) => {
              const cfg = r[slot.key];
              return `
                <div class="settings-row" style="gap:8px;">
                  <div class="row-start" style="min-width:0;flex:1;">
                    ${icon('bell', 16)}
                    <span style="font-size:13px;font-weight:700;">${zh ? slot.zh : slot.en}</span>
                  </div>
                  <div class="row-start" style="gap:8px;flex-shrink:0;">
                    <input class="input" type="time" value="${cfg.time}" data-reminder-slot="${slot.key}" aria-label="${zh ? slot.zh : slot.en}" style="width:96px;min-height:36px;padding:4px 6px;font-size:12px;">
                    <button class="toggle-sw ${cfg.enabled ? 'on' : ''}" data-action="toggle-reminder-slot" data-slot="${slot.key}" aria-label="Toggle ${slot.key}" aria-pressed="${cfg.enabled}"></button>
                  </div>
                </div>
              `;
            }).join('')}
            <div class="settings-row" style="flex-wrap:wrap;gap:8px;">
              <div>
                <div class="muted-text">${zh ? `通知權限：${notifPerm}` : `Permission: ${notifPerm}`}</div>
                <div class="muted-text" style="font-size:11px;">${nextInfo ? (zh ? `下次排程：${nextInfo.time} (${nextInfo.diffMin} 分鐘後)` : `Next alert: ${nextInfo.time} (in ${nextInfo.diffMin}m)`) : (zh ? '未有啟用中嘅排程' : 'No active schedules')}</div>
              </div>
              <div class="row-start" style="gap:6px;">
                <button class="btn btn-sm" data-action="req-notif">${zh ? '授權通知' : 'Allow'}</button>
                <button class="btn btn-sm btn-primary" style="min-height:34px;" data-action="test-notif">${zh ? '測試通知' : 'Test'}</button>
              </div>
            </div>
            ${ui.lastNotifStatus ? `<div style="padding:8px 14px;border-bottom:1px solid var(--line);"><div class="ai-status-box ok">${escapeHtml(ui.lastNotifStatus)}</div></div>` : ''}
            <div style="padding:10px 14px;">
              <div class="muted-text" style="font-size:11px;line-height:1.45;">
                ${zh
                  ? '網頁版限制說明：App 開啟期間會以 setTimeout + Service Worker showNotification 準時提示。因為無雲端 Push Server，當 iOS PWA 完全關閉（背景被系統殺掉）時未必能準時彈出。'
                  : 'Web PWA limitation: Fires reliably via setTimeout + Service Worker showNotification while the app is open. Without a remote push server, iOS may not wake a fully closed PWA.'}
              </div>
            </div>
          `;
        })()}
      </div>

      <div class="eyebrow">${zh ? '跨裝置同步碼' : 'DEVICE SYNC CODE'}</div>
      <div class="settings-group">
        <div style="padding:12px 14px;border-bottom:1px solid var(--line);" class="card-stack">
          <div class="row-between">
            <div class="row-start">${icon('refresh', 17)}<strong style="font-size:14px;">${zh ? '壓縮 Base64 同步碼' : 'Compressed Base64 Sync Code'}</strong></div>
            <button type="button" class="btn btn-sm btn-cream" data-action="gen-sync-code">${zh ? '產生同步碼' : 'Generate'}</button>
          </div>
          <div class="muted-text">${zh ? '安全與體積說明：同步碼已排除本機 Gemini API Key、餐食／日記相片與語音筆記，完整保留任務、XP、訓練、卡牌、筆記同賽季進度。' : 'Excludes Gemini API key, meal/journal photos & voice notes to stay compact; syncs quests, XP, workouts, cards, notes & season data.'}</div>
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
        <div class="eyebrow">${zh ? '安裝與技術限制' : 'INSTALL & LIMITATIONS'}</div>
        <p class="sub-text" style="margin:0;"><strong>${zh ? '安裝到 iPhone 主畫面：' : 'Add to Home Screen:'}</strong> ${zh ? '用 Safari 打開此頁 → 點底部「分享」 → 選擇「加入主畫面」即可全螢幕離線使用。' : 'Open in Safari → Share → Add to Home Screen for standalone offline use.'}</p>
        <p class="muted-text" style="margin:0;"><strong>${zh ? '技術限制說明：' : 'Native Limitations:'}</strong> ${zh ? '純靜態 PWA 無法提供 iOS 桌面 Widget、直接讀取 Apple Health、系統級封鎖其他 App 或全球雲端伺服器；本應用以手動基線／Apple Health XML 匯入、全螢幕 Focus Lock、本地賽季、邀請碼與跨裝置同步碼替代。' : 'Static PWAs cannot provide iOS widgets, direct Apple Health reads, OS-wide app blocking, or a global backend. Replaced with manual baselines / Apple Health XML import, Focus Lock, local seasons, invite codes, and sync codes.'}</p>
      </div>
    `;
  }

  /* =========================================================================
   * 11. MAIN RENDER & EVENT DELEGATION
   * ========================================================================= */
  function applyScreenMotion(root, screenKey) {
    const changed = ui.lastScreenKey !== '' && ui.lastScreenKey !== screenKey;
    ui.lastScreenKey = screenKey;
    const main = root.querySelector('.main-content');
    if (!main) return;
    if (!changed) {
      main.classList.add('no-enter-anim');
      return;
    }
    const cls = ui.navDir === 'forward' ? 'anim-slide-in'
      : (ui.navDir === 'back' ? 'anim-slide-back' : 'anim-fade-up');
    main.classList.add(cls);
  }

  function render() {
    const root = document.getElementById('app');
    if (!root) return;

    const inMeditation = ui.tab === 'tools' && ui.subView === 'meditation' && !ui.showPaywall && state.onboarded && state.paywallUnlocked;
    if (!inMeditation && (medAmbient.active || timers.meditation.running)) {
      timers.meditation.running = false;
      stopMeditationAmbient();
      try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }

    if (ui.showPaywall) {
      root.innerHTML = renderPaywallScreen(Boolean(state.onboarded && state.paywallUnlocked));
      applyScreenMotion(root, `paywall:${state.onboarded ? '1' : '0'}`);
      return;
    }

    if (!state.onboarded) {
      root.innerHTML = renderOnboarding();
      applyScreenMotion(root, `ob:${ui.onboardStep}`);
      return;
    }

    if (!state.paywallUnlocked) {
      root.innerHTML = renderPaywallScreen(false);
      applyScreenMotion(root, 'paywall:locked');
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
    const key = `${ui.tab}:${ui.subView}:${ui.seasonTab || 'league'}`;
    applyScreenMotion(root, key);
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
        ui.navDir = 'fade';
        ui.tab = btn.dataset.tab;
        ui.subView = ui.tab === 'workout' ? 'templates' : 'main';
        render();
        break;

      case 'set-subview':
        ui.navDir = btn.dataset.sub === 'main' ? 'back' : 'forward';
        ui.subView = btn.dataset.sub;
        render();
        break;

      case 'open-settings':
        ui.navDir = 'forward';
        ui.tab = 'tools';
        ui.subView = 'settings';
        render();
        break;

      case 'open-tool':
        ui.navDir = 'forward';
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
        ui.navDir = 'forward';
        ui.tab = 'workout';
        ui.subView = 'templates';
        render();
        break;

      case 'open-character':
        ui.navDir = 'forward';
        ui.tab = 'rating';
        ui.subView = 'character';
        render();
        break;

      case 'open-achievements':
        ui.navDir = 'forward';
        ui.tab = 'rating';
        ui.subView = 'achievements';
        render();
        break;

      case 'ach-detail':
        openAchievementDetailModal(btn.dataset.id);
        break;

      case 'open-profile':
        ui.navDir = 'forward';
        ui.tab = 'season';
        ui.subView = 'profile';
        render();
        break;

      case 'toggle-avatar':
        state.profile.avatar = AVATAR_OPTIONS.some((o) => o.id === btn.dataset.avatar) ? btn.dataset.avatar : 'male';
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


      case 'reroll-quest':
        rerollQuest(btn.dataset.id);
        break;

      case 'share-progress-card':
        shareProgressCard();
        break;

      case 'water-add': {
        if (!state.tools.waterLogs || typeof state.tools.waterLogs !== 'object') state.tools.waterLogs = {};
        const td = todayStr();
        state.tools.waterLogs[td] = Math.min(30, (state.tools.waterLogs[td] || 0) + 1);
        const goal = state.tools.waterGoal || 8;
        if (state.tools.waterLogs[td] === goal && state.tools.waterXpDate !== td) {
          state.tools.waterXpDate = td;
          state.totalXp += 15;
          state.statXp.discipline = (state.statXp.discipline || 0) + 10;
          playSfx('quest');
          showToast(isZh() ? '飲水達標 +15 XP' : 'Hydration goal +15 XP');
        }
        saveState(); render();
        break;
      }

      case 'water-remove': {
        if (!state.tools.waterLogs || typeof state.tools.waterLogs !== 'object') state.tools.waterLogs = {};
        const td2 = todayStr();
        state.tools.waterLogs[td2] = Math.max(0, (state.tools.waterLogs[td2] || 0) - 1);
        saveState(); render();
        break;
      }

      case 'water-goal':
        state.tools.waterGoal = Number(btn.dataset.goal) || 8;
        saveState(); render();
        break;

      case 'sleep-set-hours': {
        if (!state.tools.sleepLogs || typeof state.tools.sleepLogs !== 'object') state.tools.sleepLogs = {};
        const tdS = todayStr();
        const prevS = state.tools.sleepLogs[tdS] || { hours: 0, quality: 0 };
        prevS.hours = Number(btn.dataset.hours) || 0;
        state.tools.sleepLogs[tdS] = prevS;
        const goalS = state.tools.sleepGoalHours || 8;
        if (prevS.hours >= goalS && state.tools.sleepXpDate !== tdS) {
          state.tools.sleepXpDate = tdS;
          state.totalXp += 15;
          state.statXp.discipline = (state.statXp.discipline || 0) + 10;
          playSfx('quest');
          showToast(isZh() ? '睡眠達標 +15 XP' : 'Sleep goal +15 XP');
        }
        saveState(); render();
        break;
      }

      case 'sleep-set-quality': {
        if (!state.tools.sleepLogs || typeof state.tools.sleepLogs !== 'object') state.tools.sleepLogs = {};
        const tdQ = todayStr();
        const prevQ = state.tools.sleepLogs[tdQ] || { hours: 0, quality: 0 };
        prevQ.quality = Number(btn.dataset.quality) || 0;
        state.tools.sleepLogs[tdQ] = prevQ;
        saveState(); render();
        break;
      }

      case 'sleep-goal':
        state.tools.sleepGoalHours = Number(btn.dataset.goal) || 8;
        saveState(); render();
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

      case 'qe-difficulty': {
        ui.qeDifficulty = btn.dataset.val || 'medium';
        const hid = document.getElementById('qe-diff');
        if (hid) hid.value = ui.qeDifficulty;
        const form = document.getElementById('quest-editor-form');
        if (form) {
          form.querySelectorAll('[data-action="qe-difficulty"]').forEach((c) => {
            c.classList.toggle('active', c.dataset.val === ui.qeDifficulty);
          });
        }
        const xpIn = document.getElementById('qe-xp');
        if (xpIn) {
          const defXp = { easy: 15, medium: 30, hard: 60 }[ui.qeDifficulty] || 30;
          xpIn.value = String(defXp);
        }
        break;
      }

      case 'qe-pick-blueprint': {
        const bp = QUEST_BLUEPRINTS.find((x) => x.id === btn.dataset.id);
        if (!bp) break;
        const zh = isZh();
        const titleEl = document.getElementById('qe-title');
        const statEl = document.getElementById('qe-stat');
        const diffEl = document.getElementById('qe-diff');
        const xpEl = document.getElementById('qe-xp');
        const tgtEl = document.getElementById('qe-target');
        const stpEl = document.getElementById('qe-step');
        const unitEl = document.getElementById('qe-unit');
        if (titleEl) titleEl.value = zh ? bp.titleZh : bp.titleEn;
        if (statEl) statEl.value = bp.stat;
        if (diffEl) diffEl.value = bp.difficulty || 'medium';
        if (xpEl) xpEl.value = String(bp.xp);
        if (tgtEl) tgtEl.value = String(bp.target || 1);
        if (stpEl) stpEl.value = String(bp.step || 1);
        if (unitEl) unitEl.value = zh ? (bp.unitZh || '次') : (bp.unitEn || 'done');
        ui.qeStat = bp.stat;
        ui.qeDifficulty = bp.difficulty || 'medium';
        const form = document.getElementById('quest-editor-form');
        if (form) {
          form.querySelectorAll('[data-action="qe-stat"]').forEach((c) => c.classList.toggle('active', c.dataset.stat === bp.stat));
          form.querySelectorAll('[data-action="qe-difficulty"]').forEach((c) => c.classList.toggle('active', c.dataset.val === ui.qeDifficulty));
        }
        showToast(zh ? `已套用模板：${bp.titleZh}` : `Applied template: ${bp.titleEn}`);
        break;
      }

      case 'qe-xp-step': {
        const xpIn = document.getElementById('qe-xp');
        if (xpIn) {
          const next = clamp((Number(xpIn.value) || 30) + (Number(btn.dataset.delta) || 0), 10, 80);
          xpIn.value = String(next);
        }
        break;
      }

      // Onboarding actions
      case 'ob-next':
        ui.navDir = 'forward';
        ui.onboardStep = Math.min(15, ui.onboardStep + 1);
        render();
        break;
      case 'ob-prev':
        ui.navDir = 'back';
        ui.onboardStep = Math.max(0, ui.onboardStep - 1);
        render();
        break;
      case 'ob-ans-pick':
        if (ui.onboardDraft && ui.onboardDraft.answers && btn.dataset.key) {
          ui.onboardDraft.answers[btn.dataset.key] = btn.dataset.val;
          render();
        }
        break;
      case 'ob-toggle-reminder':
        if (ui.onboardDraft) {
          ui.onboardDraft.reminderEnabled = !ui.onboardDraft.reminderEnabled;
          render();
        }
        break;
      case 'ob-class':
        ui.onboardDraft.classId = btn.dataset.id;
        render();
        break;
      case 'ob-avatar':
        if (ui.onboardDraft) {
          ui.onboardDraft.avatar = AVATAR_OPTIONS.some((o) => o.id === btn.dataset.avatar) ? btn.dataset.avatar : 'male';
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
        ui.navDir = 'forward';
        ui.onboardStep = 15;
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
          ui.navDir = 'back';
          ui.showPaywall = false;
          saveState();
          render();
          showToast(isZh() ? '已免費解鎖個人版全部功能！' : 'All personal features unlocked!');
        } else {
          finishOnboarding();
        }
        break;
      case 'open-paywall':
        ui.navDir = 'forward';
        ui.showPaywall = true;
        render();
        break;
      case 'close-paywall':
        ui.navDir = 'back';
        ui.showPaywall = false;
        if (!state.onboarded && ui.onboardStep === 15) {
          ui.onboardStep = 14;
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
      case 'step-quest':
        stepQuestProgress(state.selectedDate || todayStr(), btn.dataset.id, Number(btn.dataset.dir) || 1);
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
      case 'boss-select-active': {
        const b = BOSSES.find((x) => x.id === btn.dataset.id);
        if (b && !state.bosses.defeatedIds.includes(b.id) && isBossUnlocked(b)) {
          state.bosses.activeBossId = b.id;
          saveState();
          render();
          showToast(isZh() ? `已鎖定目標：${b.nameZh}` : `Targeted: ${b.nameEn}`);
        }
        break;
      }
      case 'toggle-gear':
        toggleEquipGear(btn.dataset.id);
        break;

      // Insight & Adaptive Check-in
      case 'insight-period':
        ui.insightPeriod = Number(btn.dataset.days) || 14;
        render();
        break;
      case 'adaptive-apply':
        applyAdaptiveAdjustment(btn.dataset.mode === 'intense' ? 'intense' : 'relaxed');
        break;
      case 'adaptive-decline':
        declineAdaptiveCheckin();
        break;
      case 'adaptive-undo':
        undoAdaptiveAdjustment();
        break;

      // Season
      case 'claim-season-reward': {
        const sr = SEASON_REWARDS.find((r) => r.id === btn.dataset.id);
        if (!sr || state.season.claimedRewards.includes(sr.id) || state.totalXp < sr.minXp) break;
        state.season.claimedRewards.push(sr.id);
        if (!state.season.cosmetics) state.season.cosmetics = { frameId: null, wallpaperId: null, titleId: null };
        if (sr.type === 'cardpack') {
          const wantCount = sr.packCount || 2;
          const rankWeight = (c) => ({ legendary: 4, epic: 3, rare: 2, common: 1 }[c.rarity] || 1);
          const uncollected = CARDS.filter((c) => !state.cards.collectedIds.includes(c.id));
          const seasonPool = uncollected.filter((c) => c.source === 'season');
          const highPool = uncollected.slice().sort((a, b) => rankWeight(b) - rankWeight(a));
          const mergedPool = sr.itemKey === 'pack-2'
            ? [...seasonPool, ...highPool.filter((c) => !seasonPool.includes(c))]
            : [...highPool, ...seasonPool.filter((c) => !highPool.includes(c))];
          const picks = (mergedPool.length ? mergedPool : CARDS).slice(0, wantCount);
          picks.forEach((c) => {
            if (!state.cards.collectedIds.includes(c.id)) state.cards.collectedIds.push(c.id);
          });
          if (picks[0]) state.cards.pinnedCardId = picks[0].id;
        } else {
          const slotKey = sr.type === 'frame' ? 'frameId' : (sr.type === 'wallpaper' ? 'wallpaperId' : 'titleId');
          if (!state.season.cosmetics[slotKey]) state.season.cosmetics[slotKey] = sr.id;
        }
        grantXp(sr.rewardXp, 'confidence', 15);
        playSfx('perfect');
        saveState();
        render();
        checkNewAchievementUnlocks();
        showToast(isZh() ? `領取 ${sr.titleZh} (+${sr.rewardXp} XP)` : `Claimed ${sr.titleEn} (+${sr.rewardXp} XP)`);
        break;
      }
      case 'equip-season-item': {
        const sr = SEASON_REWARDS.find((r) => r.id === btn.dataset.id);
        if (!sr || sr.type === 'cardpack' || !state.season.claimedRewards.includes(sr.id)) break;
        if (!state.season.cosmetics) state.season.cosmetics = { frameId: null, wallpaperId: null, titleId: null };
        const slotKey = sr.type === 'frame' ? 'frameId' : (sr.type === 'wallpaper' ? 'wallpaperId' : 'titleId');
        const nextVal = state.season.cosmetics[slotKey] === sr.id ? null : sr.id;
        state.season.cosmetics[slotKey] = nextVal;
        playSfx('card');
        saveState();
        render();
        showToast(nextVal
          ? (isZh() ? `已裝備：${sr.titleZh}` : `Equipped: ${sr.titleEn}`)
          : (isZh() ? `已卸下：${sr.titleZh}` : `Unequipped: ${sr.titleEn}`));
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
        if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
        state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
        saveState();
        render();
        checkNewAchievementUnlocks();
        break;
      }
      case 'nudge-friend': {
        const fr = (state.season.friends || []).find((f) => f.id === btn.dataset.id);
        if (!fr) break;
        const zh = isZh();
        const myStreak = getStreak();
        const sharedDays = Math.min(myStreak, Math.max(0, Number(fr.streak) || 0));
        const progDay = getProgramDay();
        const nudgePayload = {
          v: 1,
          from: state.profile.name,
          to: fr.name,
          day: progDay,
          streak: myStreak,
          sharedDays,
          xp: state.totalXp,
          date: todayStr()
        };
        const nudgeCode = `LRN1-${encodeBase64Utf8(JSON.stringify(nudgePayload))}`;
        const nudgeText = zh
          ? `Hey ${fr.name}！我今日已經推緊 Life Reset Day ${progDay}/66（${myStreak} 日連勝 · ${state.totalXp} XP，我哋同步連勝 ${sharedDays} 日），一齊完成今日任務唔好斷纜！\n提醒碼：${nudgeCode}`
          : `Hey ${fr.name}! Checking in on Life Reset Day ${progDay}/66 (${myStreak}D streak · ${state.totalXp} XP · ${sharedDays}D shared streak). Lock in your quests today!\nNudge Code: ${nudgeCode}`;
        ui.lastNudgeText = nudgeText;
        if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
        state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
        saveState();
        checkNewAchievementUnlocks();
        openModal(`
          <div class="row-between">
            <span class="badge-pill badge-accent">${icon('bell', 12)} ${zh ? '好友提醒 NUDGE' : 'FRIEND NUDGE'}</span>
            <button class="icon-btn sm" data-action="close-modal" aria-label="${t('close')}">${icon('x', 16)}</button>
          </div>
          <h3 class="rpg-heading" style="font-size:21px;">${zh ? `提醒 ${escapeHtml(fr.name)}` : `Nudge ${escapeHtml(fr.name)}`}</h3>
          <div class="chip-row">
            <span class="badge-pill">${icon('flame', 12)} ${Number(fr.streak) || 0}D ${escapeHtml(fr.name)}</span>
            <span class="badge-pill badge-success">${sharedDays}D ${zh ? '共享連勝' : 'Shared Streak'}</span>
          </div>
          <div class="mono-box" style="white-space:pre-wrap;max-height:150px;overflow-y:auto;">${escapeHtml(nudgeText)}</div>
          <div class="muted-text" style="font-size:11px;">${zh ? '提示：因為純本機離線運行，點擊複製或分享後可貼給朋友。' : 'Local-only PWA: copy or share this nudge text/code directly with your friend.'}</div>
          <div class="row-between">
            <button type="button" class="btn flex-1" data-action="close-modal">${t('close')}</button>
            <button type="button" class="cta-primary flex-1" style="min-height:44px;" data-action="copy-nudge-code">${icon('copy', 14)} ${zh ? '複製／分享提醒' : 'Copy / Share'}</button>
          </div>
        `);
        break;
      }
      case 'copy-nudge-code':
        if (ui.lastNudgeText) {
          shareText('Life Reset Nudge', ui.lastNudgeText).then((ok) =>
            showToast(ok ? (isZh() ? '提醒訊息已複製／分享' : 'Nudge copied/shared') : (isZh() ? '請手動複製提醒內容' : 'Copy nudge manually'))
          );
        }
        break;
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
      case 'season-tab':
        ui.seasonTab = btn.dataset.tab === 'friends' ? 'friends' : 'league';
        render();
        break;
      case 'open-friend-challenges':
        ui.navDir = 'back';
        ui.tab = 'season';
        ui.subView = 'main';
        ui.seasonTab = 'friends';
        render();
        break;
      case 'ch-set-type':
        ui.chCreateType = btn.dataset.val || 'streak';
        render();
        break;
      case 'ch-set-days':
        ui.chCreateDays = Number(btn.dataset.val) || 7;
        render();
        break;
      case 'ch-copy-code':
        if (ui.exportedChallengeCode) {
          shareText('Life Reset Challenge Code', ui.exportedChallengeCode).then((ok) =>
            showToast(ok ? (isZh() ? '代碼已複製／分享' : 'Code copied/shared') : (isZh() ? '請手動複製代碼' : 'Copy code manually'))
          );
        }
        break;
      case 'ch-copy-invite': {
        const ch = (state.season.challenges || []).find((x) => x.id === btn.dataset.id);
        if (!ch) break;
        const code = buildChallengeInviteCode(ch);
        ui.exportedChallengeCode = code;
        ui.exportedChallengeId = ch.id;
        ui.exportedChallengeKind = 'invite';
        render();
        shareText('Life Reset Challenge', code).catch(() => {});
        break;
      }
      case 'ch-gen-update': {
        const ch = (state.season.challenges || []).find((x) => x.id === btn.dataset.id);
        if (!ch) break;
        const code = buildChallengeUpdateCode(ch);
        ui.exportedChallengeCode = code;
        ui.exportedChallengeId = ch.id;
        ui.exportedChallengeKind = 'update';
        render();
        showToast(isZh() ? '已產生 LRU1 進度更新碼！分享俾朋友貼上即可同步。' : 'Generated LRU1 progress update code!');
        break;
      }
      case 'ch-claim-reward': {
        const ch = (state.season.challenges || []).find((x) => x.id === btn.dataset.id);
        if (!ch || ch.rewardClaimed) break;
        const ev = evaluateChallengeStatus(ch);
        if (!ev.canClaimReward) break;
        const mult = ev.verdict === 'win' ? 1 : (ev.verdict === 'loss' ? 0.5 : 0.75);
        const xpGain = Math.max(20, Math.round(ch.rewardXp * mult));
        ch.rewardClaimed = true;
        grantXp(xpGain, 'confidence', 25);
        playSfx('perfect');
        saveState();
        render();
        checkNewAchievementUnlocks();
        showToast(isZh() ? `完成朋友挑戰！獲得 +${xpGain} XP` : `Challenge reward claimed! +${xpGain} XP`);
        break;
      }
      case 'ch-delete':
        state.season.challenges = (state.season.challenges || []).filter((x) => x.id !== btn.dataset.id);
        saveState();
        render();
        break;
      case 'gen-sample-challenge': {
        const existing = (state.season.challenges || [])[0];
        if (existing) {
          const sampleUpd = {
            v: 1,
            id: existing.id,
            senderName: existing.oppName || 'Sora',
            senderVal: Math.max(1, Math.min(existing.target, Math.round(existing.target * 0.6))),
            sentAt: todayStr()
          };
          ui.challengeCodeInput = `LRU1-${encodeBase64Utf8(JSON.stringify(sampleUpd))}`;
          showToast(isZh() ? '已填入示範對手進度更新碼 (LRU1)，按匯入即可測試同步！' : 'Sample LRU1 update code filled. Tap Import to sync!');
        } else {
          const today = todayStr();
          const sampleInv = {
            v: 1,
            id: `ch_demo_${Date.now()}`,
            title: isZh() ? 'Sora 的 7 日連勝對決' : "Sora's 7D Streak Duel",
            type: 'streak',
            durationDays: 7,
            target: 7,
            rewardXp: 130,
            startDate: addDays(today, -2),
            endDate: addDays(today, 4),
            senderName: 'Sora',
            senderVal: 3,
            sentAt: today
          };
          ui.challengeCodeInput = `LRC1-${encodeBase64Utf8(JSON.stringify(sampleInv))}`;
          showToast(isZh() ? '已填入示範挑戰邀請碼 (LRC1)，按匯入即可加入！' : 'Sample LRC1 challenge code filled. Tap Import!');
        }
        render();
        break;
      }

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
      case 'wk-add-quick':
      case 'wk-add-quick-close': {
        if (action === 'wk-add-quick-close') closeModal();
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
      case 'wk-ex-detail':
        openExerciseDetailModal(btn.dataset.id);
        break;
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
        const fx = getActiveGearEffects();
        const baseXp = Math.max(30, 25 + doneSets * 5);
        const xpEarned = Math.round(baseXp * (1 + fx.workoutXpPct / 100));
        const strGain = Math.round(28 * (1 + (fx.statXpPct.strength || 0) / 100));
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
        grantXp(xpEarned, 'strength', strGain);
        saveState();
        ui.subView = 'history';
        render();
        checkNewAchievementUnlocks();
        showToast(isZh() ? `訓練完成！+${xpEarned} XP & Strength +${strGain}` : `Workout logged! +${xpEarned} XP`);
        break;
      }
      case 'wk-filter-muscle':
        ui.workoutMuscle = btn.dataset.muscle;
        render();
        break;
      case 'wk-filter-diff':
        ui.workoutDiff = btn.dataset.diff || 'all';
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
        checkNewAchievementUnlocks();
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
      case 'pomo-complete-now': {
        const fx = getActiveGearEffects();
        const xp = Math.round(35 * (1 + fx.focusToolXpPct / 100));
        const sxp = Math.round(24 * (1 + (fx.statXpPct.focus || 0) / 100));
        timers.pomodoro.running = false;
        timers.pomodoro.remainingSec = timers.pomodoro.workMin * 60;
        state.tools.focusSessions += 1;
        grantXp(xp, 'focus', sxp);
        saveState();
        render();
        checkNewAchievementUnlocks();
        showToast(isZh() ? `番茄鐘達標！+${xp} XP` : `Pomodoro logged! +${xp} XP`);
        break;
      }

      // Tools: Books
      case 'book-select':
        ui.selectedBookId = btn.dataset.id;
        render();
        break;
      case 'book-filter-cat':
        ui.bookCategory = btn.dataset.cat || 'all';
        render();
        break;
      case 'book-complete-reading-quest': {
        const q = state.quests.find((x) => x.id === btn.dataset.id);
        if (!q) break;
        const today = todayStr();
        const log = getDayLog(today);
        if (!log.completedIds.includes(q.id)) {
          log.progress[q.id] = getQuestTarget(q);
          toggleQuestComplete(today, q.id);
        }
        break;
      }
      case 'book-toggle-read': {
        const bid = btn.dataset.id;
        const idx = state.tools.booksRead.indexOf(bid);
        if (idx >= 0) {
          state.tools.booksRead.splice(idx, 1);
        } else {
          const fx = getActiveGearEffects();
          const xp = Math.round(30 * (1 + fx.focusToolXpPct / 100));
          const sxp = Math.round(22 * (1 + (fx.statXpPct.wisdom || 0) / 100));
          state.tools.booksRead.push(bid);
          grantXp(xp, 'wisdom', sxp);
          showToast(isZh() ? `完成閱讀！+${xp} XP & Wisdom +${sxp}` : `Book marked read! +${xp} XP`);
        }
        saveState();
        render();
        checkNewAchievementUnlocks();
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
      case 'med-program': {
        const prog = MEDITATION_PROGRAMS.find((p) => p.id === btn.dataset.id) || MEDITATION_PROGRAMS[0];
        timers.meditation.running = false;
        stopMeditationAmbient();
        timers.meditation.programId = prog.id;
        timers.meditation.patternId = prog.defaultPatternId;
        timers.meditation.ambientId = prog.defaultAmbientId;
        timers.meditation.durationMin = prog.defaultMin;
        timers.meditation.remainingSec = prog.defaultMin * 60;
        timers.meditation.elapsedSec = 0;
        timers.meditation.startedAt = 0;
        timers.meditation.cueIdx = 0;
        const pat = BREATH_PATTERNS.find((p) => p.id === prog.defaultPatternId) || BREATH_PATTERNS[0];
        timers.meditation.phaseIdx = 0;
        timers.meditation.phaseSecLeft = pat.phases[0][1];
        render();
        break;
      }
      case 'med-ambient': {
        const layId = btn.dataset.id || 'none';
        timers.meditation.ambientId = layId;
        if (timers.meditation.running) {
          if (layId === 'none') stopMeditationAmbient();
          else startMeditationAmbient(layId);
        } else {
          stopMeditationAmbient();
        }
        render();
        break;
      }
      case 'med-pattern': {
        timers.meditation.running = false;
        stopMeditationAmbient();
        timers.meditation.patternId = btn.dataset.id;
        const pat = BREATH_PATTERNS.find((p) => p.id === btn.dataset.id) || BREATH_PATTERNS[0];
        timers.meditation.phaseIdx = 0;
        timers.meditation.phaseSecLeft = pat.phases[0][1];
        render();
        break;
      }
      case 'med-dur':
        timers.meditation.running = false;
        stopMeditationAmbient();
        timers.meditation.durationMin = Number(btn.dataset.min) || 3;
        timers.meditation.remainingSec = timers.meditation.durationMin * 60;
        timers.meditation.elapsedSec = 0;
        timers.meditation.startedAt = 0;
        timers.meditation.cueIdx = 0;
        render();
        break;
      case 'med-voice':
        timers.meditation.voice = !timers.meditation.voice;
        if (timers.meditation.voice) speakCue(isZh() ? '語音引導已開啟' : 'Voice cues enabled');
        else { try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
        render();
        break;
      case 'med-toggle':
        timers.meditation.running = !timers.meditation.running;
        if (timers.meditation.running) {
          if (!timers.meditation.startedAt) {
            timers.meditation.startedAt = Date.now() - (timers.meditation.elapsedSec || 0) * 1000;
          }
          if (timers.meditation.ambientId && timers.meditation.ambientId !== 'none') {
            startMeditationAmbient(timers.meditation.ambientId);
          }
          const prog = MEDITATION_PROGRAMS.find((p) => p.id === timers.meditation.programId) || MEDITATION_PROGRAMS[0];
          const cueObj = prog.cues[clamp(timers.meditation.cueIdx || 0, 0, prog.cues.length - 1)] || prog.cues[0];
          speakCue(isZh() ? cueObj.zh : cueObj.en);
        } else {
          stopMeditationAmbient();
          try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
        }
        render();
        break;
      case 'med-reset': {
        timers.meditation.running = false;
        stopMeditationAmbient();
        try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
        timers.meditation.remainingSec = timers.meditation.durationMin * 60;
        timers.meditation.elapsedSec = 0;
        timers.meditation.startedAt = 0;
        timers.meditation.cueIdx = 0;
        const pat = BREATH_PATTERNS.find((p) => p.id === timers.meditation.patternId) || BREATH_PATTERNS[0];
        timers.meditation.phaseIdx = 0;
        timers.meditation.phaseSecLeft = pat.phases[0][1];
        render();
        break;
      }
      case 'med-complete-now':
        finishMeditationSession(true);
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
      case 'jr-toggle-tag': {
        const cur = ui.journalTags.length ? ui.journalTags.slice() : ((ui.editingJournalId && (state.journal.find((j) => j.id === ui.editingJournalId) || {}).tags) || []).slice();
        const i = cur.indexOf(btn.dataset.tag);
        if (i >= 0) cur.splice(i, 1); else cur.push(btn.dataset.tag);
        ui.journalTags = cur.length ? cur : ['__none__'];
        btn.classList.toggle('active', cur.includes(btn.dataset.tag));
        break;
      }
      case 'jr-tag-filter':
        ui.journalTagFilter = btn.dataset.tag;
        render();
        break;
      case 'jr-voice-note':
        toggleJournalVoiceNote();
        break;
      case 'jr-clear-voice':
        ui.journalVoiceNote = '';
        if (ui.editingJournalId) { const je2 = state.journal.find((j) => j.id === ui.editingJournalId); if (je2) je2.voiceNote = ''; }
        render();
        break;
      case 'jr-mood-filter':
        ui.journalMoodFilter = btn.dataset.mood;
        render();
        break;
      case 'jr-edit': {
        ui.editingJournalId = btn.dataset.id;
        const je = state.journal.find((j) => j.id === btn.dataset.id);
        ui.journalPhotos = je ? ((je.photos && je.photos.length) ? je.photos.slice(0, 4) : (je.photoDataUrl ? [je.photoDataUrl] : [])) : [];
        ui.journalPhotoPreview = ui.journalPhotos[0] || '';
        ui.journalTags = je && je.tags && je.tags.length ? je.tags.slice() : ['__none__'];
        ui.journalVoiceNote = '';
        render();
        break;
      }
      case 'jr-remove-photo': {
        const idx = parseInt(btn.dataset.idx, 10);
        if (!isNaN(idx)) ui.journalPhotos.splice(idx, 1);
        ui.journalPhotoPreview = ui.journalPhotos[0] || '';
        render();
        break;
      }
      case 'jr-cancel-edit':
        ui.editingJournalId = null;
        ui.journalPhotoPreview = '';
        ui.journalPhotos = [];
        ui.journalTags = [];
        ui.journalVoiceNote = '';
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
      case 'card-rarity-filter':
        ui.cardRarityFilter = btn.dataset.rarity || 'all';
        render();
        break;
      case 'pin-card':
        state.cards.pinnedCardId = btn.dataset.id;
        saveState();
        render();
        break;
      case 'flip-tarot-preview':
        ui.cardFlipping = true;
        playSfx('card');
        render();
        setTimeout(() => { ui.cardFlipping = false; }, 520);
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
        checkNewAchievementUnlocks();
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
      case 'toggle-reminder-slot': {
        const r = ensureRemindersShape();
        const slotKey = btn.dataset.slot || 'evening';
        if (r[slotKey]) {
          r[slotKey].enabled = !r[slotKey].enabled;
          if (slotKey === 'evening') {
            state.settings.reminderEnabled = r[slotKey].enabled;
          }
          saveState();
          scheduleReminders();
          render();
        }
        break;
      }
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
        triggerAppNotification(
          'Life Reset',
          isZh() ? '通知測試成功！準備完成今日任務延續連勝。' : 'Reminder test successful! Keep your streak alive.',
          { tag: 'lr-test' }
        );
        break;
      case 'gen-sync-code':
        encodeSyncCode(state).then((code) => {
          ui.exportedSyncCode = code;
          if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
          state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
          saveState();
          render();
          checkNewAchievementUnlocks();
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
        state = migrateLoadedState(incoming);
        if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
        state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
        ui.pendingSyncState = null;
        ui.syncCodeInput = '';
        ui.exportedSyncCode = '';
        saveState();
        scheduleReminders();
        closeModal();
        ui.tab = 'home';
        ui.subView = 'main';
        render();
        checkNewAchievementUnlocks();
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
      const difficulty = ['easy', 'medium', 'hard'].includes(String(fd.get('difficulty'))) ? String(fd.get('difficulty')) : 'medium';
      const xp = clamp(Number(fd.get('xp')) || 30, 10, 80);
      const target = clamp(Number(fd.get('target')) || 1, 1, 30000);
      const step = clamp(Number(fd.get('step')) || 1, 1, Math.max(1, target));
      const unit = String(fd.get('unit') || '').trim() || (isZh() ? '次' : 'done');
      if (!title) return;
      if (ui.editingQuestId) {
        const q = state.quests.find((x) => x.id === ui.editingQuestId);
        if (q) {
          q.titleZh = title;
          q.titleEn = title;
          q.stat = stat;
          q.difficulty = difficulty;
          q.xp = xp;
          q.statXp = Math.round(xp * 0.72);
          q.target = target;
          q.step = step;
          q.unitZh = unit;
          q.unitEn = unit;
        }
      } else {
        state.quests.push({
          id: uid('q'),
          titleZh: title,
          titleEn: title,
          stat,
          difficulty,
          xp,
          statXp: Math.round(xp * 0.72),
          target,
          step,
          unitZh: unit,
          unitEn: unit,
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
      checkNewAchievementUnlocks();
      showToast(firstToday ? (isZh() ? 'Check-in 已儲存！+10 XP' : 'Check-in saved! +10 XP') : (isZh() ? 'Check-in 已更新' : 'Check-in updated'));
      return;
    }

    if (form.id === 'create-challenge-form') {
      const fd = new FormData(form);
      const type = ['streak', 'quests', 'xp'].includes(String(fd.get('type'))) ? String(fd.get('type')) : 'streak';
      const durationDays = clamp(Number(fd.get('durationDays')) || 7, 7, 21);
      const meta = getChallengeMeta(type, durationDays);
      const customTitle = String(fd.get('title') || '').trim();
      const startDate = todayStr();
      const endDate = addDays(startDate, durationDays - 1);
      const ch = {
        id: uid('ch'),
        title: customTitle || (isZh() ? meta.labelZh : meta.labelEn),
        type,
        durationDays,
        target: meta.target,
        rewardXp: meta.rewardXp,
        startDate,
        endDate,
        createdBy: state.profile.name,
        oppName: '',
        oppValue: 0,
        oppUpdatedAt: null,
        rewardClaimed: false,
        createdAt: Date.now()
      };
      if (!state.season.challenges) state.season.challenges = [];
      state.season.challenges.unshift(ch);
      if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
      state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
      ui.exportedChallengeCode = buildChallengeInviteCode(ch);
      ui.exportedChallengeId = ch.id;
      ui.exportedChallengeKind = 'invite';
      saveState();
      render();
      checkNewAchievementUnlocks();
      showToast(isZh() ? '挑戰已建立並產生 LRC1 挑戰碼！' : 'Challenge created & LRC1 code ready!');
      return;
    }

    if (form.id === 'import-challenge-form') {
      const fd = new FormData(form);
      const raw = String(fd.get('code') || '').trim();
      if (!state.season.challenges) state.season.challenges = [];
      if (raw.startsWith('LRC1-')) {
        try {
          const obj = JSON.parse(decodeBase64Utf8(raw.slice(5)));
          if (!obj || !obj.id || !obj.type || !obj.startDate || !obj.endDate) throw new Error('bad');
          const existing = state.season.challenges.find((x) => x.id === obj.id);
          if (existing) {
            existing.oppName = String(obj.senderName || 'Friend').slice(0, 24);
            existing.oppValue = Math.max(0, Number(obj.senderVal) || 0);
            existing.oppUpdatedAt = obj.sentAt || todayStr();
          } else {
            state.season.challenges.unshift({
              id: String(obj.id),
              title: String(obj.title || 'Friend Challenge').slice(0, 48),
              type: ['streak', 'quests', 'xp'].includes(obj.type) ? obj.type : 'streak',
              durationDays: Number(obj.durationDays) || 7,
              target: Math.max(1, Number(obj.target) || 7),
              rewardXp: Math.max(40, Number(obj.rewardXp) || 120),
              startDate: String(obj.startDate),
              endDate: String(obj.endDate),
              createdBy: String(obj.senderName || 'Friend').slice(0, 24),
              oppName: String(obj.senderName || 'Friend').slice(0, 24),
              oppValue: Math.max(0, Number(obj.senderVal) || 0),
              oppUpdatedAt: obj.sentAt || todayStr(),
              rewardClaimed: false,
              createdAt: Date.now()
            });
          }
          if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
          state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
          ui.challengeCodeInput = '';
          saveState();
          render();
          checkNewAchievementUnlocks();
          showToast(isZh() ? `已加入 ${obj.senderName || '朋友'} 的挑戰！` : `Joined ${obj.senderName || 'friend'}'s challenge!`);
        } catch (e) {
          showToast(isZh() ? 'LRC1 挑戰碼格式無效' : 'Invalid LRC1 challenge code');
        }
        return;
      }
      if (raw.startsWith('LRU1-')) {
        try {
          const obj = JSON.parse(decodeBase64Utf8(raw.slice(5)));
          if (!obj || !obj.id) throw new Error('bad');
          const ch = state.season.challenges.find((x) => x.id === obj.id);
          if (!ch) {
            showToast(isZh() ? '找不到對應挑戰，請先匯入該挑戰的 LRC1 挑戰碼！' : 'Matching challenge not found. Import its LRC1 invite first.');
            return;
          }
          ch.oppName = String(obj.senderName || ch.oppName || 'Friend').slice(0, 24);
          ch.oppValue = Math.max(0, Number(obj.senderVal) || 0);
          ch.oppUpdatedAt = obj.sentAt || todayStr();
          if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
          state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
          ui.challengeCodeInput = '';
          saveState();
          render();
          checkNewAchievementUnlocks();
          showToast(isZh() ? `已同步 ${ch.oppName} 的最新進度！` : `Synced ${ch.oppName}'s latest progress!`);
        } catch (e) {
          showToast(isZh() ? 'LRU1 更新碼格式無效' : 'Invalid LRU1 update code');
        }
        return;
      }
      showToast(isZh() ? '代碼需以 LRC1- 或 LRU1- 開頭' : 'Code must start with LRC1- or LRU1-');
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
        if (!state.metrics || typeof state.metrics !== 'object') state.metrics = { earlyQuests: 0, socialSyncCount: 0 };
        state.metrics.socialSyncCount = (state.metrics.socialSyncCount || 0) + 1;
        ui.friendCodeInput = '';
        saveState();
        render();
        checkNewAchievementUnlocks();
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
      checkNewAchievementUnlocks();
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
        category: 'habits',
        readMin: 3,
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
          entry.photos = (ui.journalPhotos || []).slice(0, 4);
          entry.photoDataUrl = entry.photos[0] || '';
          entry.tags = (ui.journalTags || []).filter((x) => x !== '__none__');
          if (ui.journalVoiceNote) entry.voiceNote = ui.journalVoiceNote;
        }
        ui.editingJournalId = null;
        ui.journalPhotoPreview = '';
        ui.journalPhotos = [];
        ui.journalTags = [];
        ui.journalVoiceNote = '';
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
        photoDataUrl: (ui.journalPhotos && ui.journalPhotos[0]) || ui.journalPhotoPreview || '',
        photos: (ui.journalPhotos || []).slice(0, 4),
        tags: (ui.journalTags || []).filter((x) => x !== '__none__'),
        voiceNote: ui.journalVoiceNote || '',
        createdAt: Date.now()
      });
      ui.journalPhotoPreview = '';
      ui.journalPhotos = [];
      ui.journalTags = [];
      ui.journalVoiceNote = '';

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
      checkNewAchievementUnlocks();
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
        if (tEl.dataset.obField === 'bedTime' && ui.onboardDraft.answers) {
          ui.onboardDraft.answers.bedTime = tEl.value;
        }
      } else if (tEl.dataset.obAnsNum && ui.onboardDraft && ui.onboardDraft.answers) {
        ui.onboardDraft.answers[tEl.dataset.obAnsNum] = Number(tEl.value) || 0;
      } else if (tEl.dataset.obRange && ui.onboardDraft) {
        ui.onboardDraft.answers[tEl.dataset.obRange] = Number(tEl.value);
        const suffix = tEl.dataset.obRange === 'sleepHours' || tEl.dataset.obRange === 'screenHours' ? 'h'
          : (tEl.dataset.obRange === 'exercisePerWeek' ? 'x'
          : (tEl.dataset.obRange === 'readingMinutes' ? 'm'
          : (tEl.dataset.obRange === 'waterCups' ? (isZh() ? '杯' : 'c') : '')));
        const valEl = document.querySelector(`[data-ob-val="${tEl.dataset.obRange}"]`)
          || (tEl.previousElementSibling && tEl.previousElementSibling.querySelector('strong'));
        if (valEl) valEl.textContent = `${tEl.value}${suffix}`;
      } else if (tEl.id === 'ci-energy') {
        const ciEl = document.querySelector('[data-ci-energy]');
        if (ciEl) ciEl.textContent = tEl.value;
      } else if (tEl.dataset.uiInput) {
        ui[tEl.dataset.uiInput] = tEl.value;
        if (tEl.dataset.uiInput === 'workoutSearch' || tEl.dataset.uiInput === 'foodSearch' || tEl.dataset.uiInput === 'journalSearch' || tEl.dataset.uiInput === 'bookSearch') {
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
      } else if (tEl.dataset.medVol !== undefined) {
        const pct = clamp(Number(tEl.value) || 0, 0, 100);
        setMeditationAmbientVolume(pct / 100);
        updateLiveText('med-vol-pct', `${pct}%`);
        updateLiveText('med-vol-hdr', `${pct}%`);
      } else if (tEl.id === 'friend-code-in') {
        ui.friendCodeInput = tEl.value;
      } else if (tEl.id === 'challenge-code-in') {
        ui.challengeCodeInput = tEl.value;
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
      } else if (tEl.dataset.reminderSlot !== undefined) {
        const r = ensureRemindersShape();
        const slotKey = tEl.dataset.reminderSlot;
        if (r[slotKey]) {
          r[slotKey].time = tEl.value || r[slotKey].time;
          if (slotKey === 'evening') state.settings.reminderTime = r[slotKey].time;
          saveState();
          scheduleReminders();
          render();
        }
      } else if (tEl.dataset.settingTime !== undefined) {
        const r = ensureRemindersShape();
        state.settings.reminderTime = tEl.value || '21:00';
        r.evening.time = state.settings.reminderTime;
        saveState();
        scheduleReminders();
      } else if (tEl.dataset.photoTarget && tEl.files && tEl.files[0]) {
        const target = tEl.dataset.photoTarget;
        if (target === 'journal' && tEl.files.length > 1) {
          const files = Array.from(tEl.files).slice(0, Math.max(0, 4 - (ui.journalPhotos || []).length));
          Promise.all(files.map((f) => compressImageFile(f).catch(() => null))).then((urls) => {
            urls.filter(Boolean).forEach((u) => ui.journalPhotos.push(u));
            ui.journalPhotos = ui.journalPhotos.slice(0, 4);
            ui.journalPhotoPreview = ui.journalPhotos[0] || '';
            render();
            showToast(isZh() ? `已載入 ${ui.journalPhotos.length}/4 張相片` : `${ui.journalPhotos.length}/4 photos ready`);
          });
        } else {
          compressImageFile(tEl.files[0]).then((dataUrl) => {
            if (target === 'calorie') {
              ui.caloriePhotoPreview = dataUrl;
              ui.calorieAiStatus = '';
              ui.calorieAiError = false;
              render();
              analyzeMealPhotoWithGemini(dataUrl);
            } else {
              if ((ui.journalPhotos || []).length < 4) ui.journalPhotos.push(dataUrl);
              ui.journalPhotoPreview = ui.journalPhotos[0] || dataUrl;
              render();
              showToast(isZh() ? `相片已壓縮並載入（${ui.journalPhotos.length}/4）` : `Photo ready (${ui.journalPhotos.length}/4)`);
            }
          }).catch(() => {
            showToast(isZh() ? '相片處理失敗或檔案過大' : 'Photo could not be processed');
          });
        }
      } else if (tEl.dataset.importHealth !== undefined && tEl.files && tEl.files[0]) {
        parseAppleHealthXmlFile(tEl.files[0]);
      } else if (tEl.dataset.importJson !== undefined && tEl.files && tEl.files[0]) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            if (!parsed || typeof parsed !== 'object' || !('totalXp' in parsed)) throw new Error('Invalid');
            state = migrateLoadedState(parsed);
            saveState();
            scheduleReminders();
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

  function applyCodeDeepLink() {
    try {
      const code = new URLSearchParams(window.location.search).get('code');
      if (!code) return;
      const c = code.trim();
      if (!state.onboarded || !state.paywallUnlocked) {
        ui.pendingImportCode = c;
        return;
      }
      routeImportCode(c);
    } catch (e) { /* ignore malformed code link */ }
  }

  function routeImportCode(c) {
    if (c.startsWith('LR1-')) {
      ui.friendCodeInput = c; ui.tab = 'season'; ui.subView = 'profile';
    } else if (c.startsWith('LRC1-') || c.startsWith('LRU1-')) {
      ui.challengeCodeInput = c; ui.tab = 'season'; ui.subView = 'main';
      if (ui.seasonTab !== undefined) ui.seasonTab = 'friends';
    } else if (c.startsWith('LRS2-') || c.startsWith('LRS1-')) {
      ui.syncCodeInput = c; ui.tab = 'tools'; ui.subView = 'settings';
    } else return;
    setTimeout(() => showToast(isZh() ? '已自動填入代碼，㩒匯入就得' : 'Code auto-filled — tap Import'), 600);
    try { window.history.replaceState({}, '', window.location.pathname); } catch (e) {}
  }

  function init() {
    state = loadState();
    evaluateHardModeMissedDays();
    applyScreenDeepLink();
    applyCodeDeepLink();
    setupDelegatedEvents();
    ensureTicker();
    scheduleReminders();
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
        scheduleReminders();
      }
    });
    window.addEventListener('pagehide', () => {
      timers.meditation.running = false;
      stopMeditationAmbient();
      try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    });
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
