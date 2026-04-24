import { CraftingRecipe, ItemDef } from './types';

export const ITEMS: { [id: string]: ItemDef } = {
  branch: {
    id: 'branch',
    name: 'Branch',
    nameTh: 'กิ่งไม้',
    icon: '🌳',
    description: 'A small tree branch.',
    descriptionTh: 'กิ่งไม้ขนาดเล็ก'
  },
  stone: {
    id: 'stone',
    name: 'Stone',
    nameTh: 'หิน',
    icon: '🪨',
    description: 'A smooth stone.',
    descriptionTh: 'ก้อนหินเรียบ'
  },
  berry: {
    id: 'berry',
    name: 'Berry',
    nameTh: 'เบอร์รี่',
    icon: '🫐',
    description: 'A wild forest berry.',
    descriptionTh: 'เบอร์รี่ป่า'
  },
  grass: {
    id: 'grass',
    name: 'Dry Grass',
    nameTh: 'หญ้าแห้ง',
    icon: '🌿',
    description: 'Dry grass for starting fires or weaving.',
    descriptionTh: 'หญ้าแห้งสำหรับก่อไฟหรือสาน'
  },
  meat_raw: {
    id: 'meat_raw',
    name: 'Raw Meat',
    nameTh: 'เนื้อสด',
    icon: '🥩',
    description: 'Fresh meat from the wild. Needs cooking.',
    descriptionTh: 'เนื้อสดจากธรรมชาติ ควรทำให้สุกก่อนกิน'
  },
  leather: {
    id: 'leather',
    name: 'Animal Hide',
    nameTh: 'หนังสัตว์',
    icon: '🛖',
    description: 'Tough animal hide for crafting.',
    descriptionTh: 'หนังสัตว์ที่ทนทานสำหรับการคราฟต์'
  },
  axe_stone: {
    id: 'axe_stone',
    name: 'Stone Axe',
    nameTh: 'ขวานหิน',
    icon: '🪓',
    description: 'Better for chopping wood.',
    descriptionTh: 'ใช้สำหรับตัดไม้ได้ดีขึ้น'
  },
  spear_stone: {
    id: 'spear_stone',
    name: 'Stone Spear',
    nameTh: 'หอกหิน',
    icon: '🦯',
    description: 'Ideal for hunting wildlife.',
    descriptionTh: 'เหมาะสำหรับการล่าสัตว์'
  },
  campfire: {
    id: 'campfire',
    name: 'Campfire',
    nameTh: 'กองไฟ',
    icon: '🔥',
    description: 'Keep warm and cook food.',
    descriptionTh: 'ให้ความอบอุ่นและทำอาหาร'
  },
  shelter_small: {
    id: 'shelter_small',
    name: 'Small Shelter',
    nameTh: 'เพิงพักขนาดเล็ก',
    icon: '⛺',
    description: 'A simple leaf shelter.',
    descriptionTh: 'ที่พักอย่างง่ายจากใบไม้'
  }
};

export const RECIPES: CraftingRecipe[] = [
  {
    id: 'craft_axe_stone',
    name: 'Stone Axe',
    nameTh: 'ขวานหิน',
    ingredients: { branch: 2, stone: 2 },
    output: 'axe_stone',
    outputCount: 1,
    category: 'tool'
  },
  {
    id: 'craft_spear_stone',
    name: 'Stone Spear',
    nameTh: 'หอกหิน',
    ingredients: { branch: 3, stone: 1 },
    output: 'spear_stone',
    outputCount: 1,
    category: 'combat'
  },
  {
    id: 'craft_campfire',
    name: 'Campfire',
    nameTh: 'กองไฟ',
    ingredients: { branch: 5, stone: 3, grass: 2 },
    output: 'campfire',
    outputCount: 1,
    category: 'survival'
  },
  {
    id: 'craft_shelter',
    name: 'Small Shelter',
    nameTh: 'เพิงพักขนาดเล็ก',
    ingredients: { branch: 10, grass: 10 },
    output: 'shelter_small',
    outputCount: 1,
    category: 'building'
  }
];

export const TRANSLATIONS = {
  th: {
    play: 'เข้าป่า',
    settings: 'ปรับแต่ง',
    crafting: 'จุดคราฟต์ไอเทม',
    inventory: 'ช่องเก็บของ',
    skills: 'ทักษะความสามารถ',
    health: 'พลังชีวิต',
    hunger: 'ความหิว',
    thirst: 'ความกระหาย',
    temp: 'อุณหภูมิ',
    energy: 'ความเหนื่อย',
    survival_mode: 'โหมดเอาตัวรอด',
    sandbox_mode: 'โหมดแซนด์บ็อกซ์',
    story_mode: 'โหมดเนื้อเรื่อง',
    multiplayer: 'เล่นออนไลน์',
    join_friends: 'เล่นกับเพื่อน',
    interact: 'กระทำ',
    collect: 'เก็บ',
    build: 'สร้าง',
    hunting: 'เริ่มการล่า...',
    body_temp: 'อุณหภูมิร่างกาย',
    condition_fine: 'ปกติ',
    day_count: 'วันที่',
    weather_sunny: 'ท้องฟ้าแจ่มใส',
    weather_rainy: 'ฝนตกหนัก',
    weather_stormy: 'พายุเข้ากะทันหัน',
    weather_snowy: 'หิมะตกหนาวเหน็บ',
    disaster_wildfire: 'ระวัง! ไฟป่าลุกลาม',
    disaster_earthquake: 'แผ่นดินไหว!',
    skill_survival: 'เอาตัวรอด',
    skill_combat: 'การต่อสู้',
    skill_crafting: 'งานช่าง',
    skill_exploration: 'การสำรวจ'
  },
  en: {
    play: 'Start Journey',
    settings: 'Settings',
    crafting: 'Crafting Station',
    inventory: 'Inventory',
    skills: 'Skills & Aptitudes',
    health: 'Health',
    hunger: 'Hunger',
    thirst: 'Thirst',
    temp: 'Temperature',
    energy: 'Energy',
    survival_mode: 'Survival Mode',
    sandbox_mode: 'Sandbox',
    story_mode: 'Story Mode',
    multiplayer: 'Multiplayer',
    join_friends: 'Join Friends',
    interact: 'Interact',
    collect: 'Collect',
    build: 'Build',
    hunting: 'Hunting...',
    body_temp: 'Body Temp',
    condition_fine: 'Healthy',
    day_count: 'Day',
    weather_sunny: 'Clear Skies',
    weather_rainy: 'Heavy Rain',
    weather_stormy: 'Severe Storm',
    weather_snowy: 'Extreme Cold',
    disaster_wildfire: 'WILDFIRE DETECTED',
    disaster_earthquake: 'EARTHQUAKE!',
    skill_survival: 'Survival',
    skill_combat: 'Combat',
    skill_crafting: 'Crafting',
    skill_exploration: 'Exploration'
  }
};
