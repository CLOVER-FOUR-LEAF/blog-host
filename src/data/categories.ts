export const CATEGORY_IDS = ['tech', 'life', 'reading', 'thinking'] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  id: CategoryId;
  name: string;
  english: string;
  tagline: string;
  description: string;
  /** 分类强调色（亮色主题） */
  color: string;
  /** 分类强调色（暗色主题） */
  colorDark: string;
  /** 浅色底（亮色主题） */
  soft: string;
  /** 浅色底（暗色主题） */
  softDark: string;
  /** 分类序号，用于编辑式排版 */
  index: string;
}

export const categories: Category[] = [
  {
    id: 'tech',
    name: '技术手记',
    english: 'NOTES ON BUILDING',
    tagline: '把复杂的事，讲得简单一点',
    description: '关于前端、静态站点、排版与效率工具的实践笔记。少一点术语堆砌，多一点“为什么”。',
    color: '#2F6B4F',
    colorDark: '#8FC7A6',
    soft: '#E2EDE4',
    softDark: '#1E3328',
    index: '01',
  },
  {
    id: 'life',
    name: '生活随笔',
    english: 'NOTES ON LIVING',
    tagline: '在寻常日子里，练习发现',
    description: '城市漫步、周末实验与那些不赶时间的时刻。生活本身，就是最值得记录的选题。',
    color: '#A64E2C',
    colorDark: '#EBA27F',
    soft: '#F6E4D8',
    softDark: '#38251D',
    index: '02',
  },
  {
    id: 'reading',
    name: '阅读观影',
    english: 'NOTES ON READING',
    tagline: '在别人的故事里，照见自己',
    description: '读过的书、看过的电影，以及它们在往后的日子里慢慢发酵出的回声。',
    color: '#405796',
    colorDark: '#9DB2EB',
    soft: '#E4E9F6',
    softDark: '#1F2A44',
    index: '03',
  },
  {
    id: 'thinking',
    name: '思维方法',
    english: 'NOTES ON THINKING',
    tagline: '把想法写清楚，是理解的开始',
    description: '关于写作、专注、学习与自我管理的练习。没有捷径，只有可以重复的小动作。',
    color: '#855E18',
    colorDark: '#E2B96B',
    soft: '#F3E9D2',
    softDark: '#362B18',
    index: '04',
  },
];

const categoryMap = new Map(categories.map((category) => [category.id, category]));

export function getCategory(id: CategoryId): Category {
  return categoryMap.get(id) ?? categories[0];
}

/** 供内联 style 使用：同时注入亮 / 暗主题下的强调色变量 */
export function categoryStyle(category: Category): string {
  return `--cat-light:${category.color};--cat-dark:${category.colorDark};--cat-soft-light:${category.soft};--cat-soft-dark:${category.softDark};`;
}
