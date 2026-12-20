/**
 * 四叶集 · 渐进增强脚本
 * 纯原生 TypeScript，无任何运行时依赖。
 * 1) 主题切换  2) 页头与移动端菜单  3) 阅读进度  4) 目录高亮
 * 5) 代码复制  6) 复制文章链接  7) 文章列表搜索 / 分类筛选  8) 回到顶部
 */

const root = document.documentElement;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续尝试兼容方案
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    // execCommand 已标记为废弃，但仍是旧浏览器 / 非安全上下文下最可靠的兜底方案
    const legacyDocument = document as unknown as { execCommand?: (commandId: string) => boolean };
    const ok = legacyDocument.execCommand?.('copy') ?? false;
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

/* --------------------------------------------------------------------------
   1. 主题切换
   -------------------------------------------------------------------------- */
const themeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'));

function syncThemeButtons(): void {
  const isDark = root.dataset.theme === 'dark';
  for (const button of themeButtons) {
    const label = isDark ? '切换到浅色模式' : '切换到深色模式';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.setAttribute('aria-pressed', String(isDark));
  }
}

function syncThemeColorMeta(theme: string): void {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => meta.remove());
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = theme === 'dark' ? '#0f1612' : '#f6f2e9';
  document.head.appendChild(meta);
}

syncThemeButtons();

for (const button of themeButtons) {
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('clover-theme', next);
    } catch {
      // 无痕模式等场景下忽略存储失败
    }
    syncThemeButtons();
    syncThemeColorMeta(next);
  });
}

/* --------------------------------------------------------------------------
   2. 页头滚动态与移动端菜单
   -------------------------------------------------------------------------- */
const header = document.querySelector<HTMLElement>('[data-header]');
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const mobileNav = document.querySelector<HTMLElement>('[data-mobile-nav]');

function updateHeader(): void {
  header?.classList.toggle('is-scrolled', window.scrollY > 8);
}

function setMenu(open: boolean): void {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  mobileNav.classList.toggle('is-open', open);
  header?.classList.toggle('menu-open', open);
}

menuButton?.addEventListener('click', () => {
  setMenu(!(mobileNav?.classList.contains('is-open') ?? false));
});

mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileNav?.classList.contains('is-open')) {
    setMenu(false);
    menuButton?.focus();
  }
});

document.addEventListener('click', (event) => {
  if (!mobileNav?.classList.contains('is-open') || !header) return;
  if (!header.contains(event.target as Node)) setMenu(false);
});

window.matchMedia('(min-width: 901px)').addEventListener('change', (event) => {
  if (event.matches) setMenu(false);
});

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* --------------------------------------------------------------------------
   3. 阅读进度条
   -------------------------------------------------------------------------- */
const progressBar = document.querySelector<HTMLElement>('[data-reading-progress]');

if (progressBar) {
  let progressTicking = false;

  const updateProgress = (): void => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
    progressTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!progressTicking) {
        progressTicking = true;
        window.requestAnimationFrame(updateProgress);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', updateProgress);
  updateProgress();
}

/* --------------------------------------------------------------------------
   4. 文章目录滚动高亮
   -------------------------------------------------------------------------- */
const toc = document.querySelector<HTMLElement>('[data-toc]');

if (toc) {
  const tocLinks = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[data-toc-link]'));
  const tocItems = tocLinks
    .map((link) => ({
      link,
      heading: document.getElementById(link.dataset.tocLink ?? ''),
    }))
    .filter((item): item is { link: HTMLAnchorElement; heading: HTMLElement } => item.heading !== null);

  const setActiveToc = (id: string): void => {
    for (const { link } of tocItems) {
      const active = (link.dataset.tocLink ?? '') === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };

  let tocTicking = false;

  const updateToc = (): void => {
    let current = '';
    for (const { heading } of tocItems) {
      if (heading.getBoundingClientRect().top <= 148) current = heading.id;
      else break;
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
    if (atBottom && tocItems.length > 0) current = tocItems[tocItems.length - 1].heading.id;
    setActiveToc(current);
    tocTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!tocTicking) {
        tocTicking = true;
        window.requestAnimationFrame(updateToc);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', updateToc);
  updateToc();
}

/* --------------------------------------------------------------------------
   5. 代码块一键复制
   -------------------------------------------------------------------------- */
document.querySelectorAll<HTMLElement>('.prose pre').forEach((pre) => {
  const parent = pre.parentElement;
  if (!parent || parent.classList.contains('code-shell')) return;

  const shell = document.createElement('div');
  shell.className = 'code-shell';
  parent.insertBefore(shell, pre);
  shell.appendChild(pre);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-code';
  button.textContent = '复制';
  button.setAttribute('aria-label', '复制代码');
  shell.appendChild(button);

  let resetTimer: number | undefined;

  button.addEventListener('click', async () => {
    const code = pre.querySelector('code')?.innerText ?? pre.innerText;
    const ok = await copyText(code.replace(/\n$/, ''));
    button.textContent = ok ? '已复制' : '复制失败';
    button.classList.toggle('is-copied', ok);
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      button.textContent = '复制';
      button.classList.remove('is-copied');
    }, 1800);
  });
});

/* --------------------------------------------------------------------------
   5.5 宽表格横向滚动容器
   -------------------------------------------------------------------------- */
document.querySelectorAll<HTMLTableElement>('.prose table').forEach((table) => {
  if (table.parentElement?.classList.contains('table-scroll')) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'table-scroll';
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', '表格（可横向滚动）');
  wrapper.tabIndex = 0;

  const columns = table.querySelectorAll('thead th').length;
  if (columns >= 3) table.style.minWidth = '540px';

  table.parentElement?.insertBefore(wrapper, table);
  wrapper.appendChild(table);
});

/* --------------------------------------------------------------------------
   6. 复制文章链接
   -------------------------------------------------------------------------- */
document.querySelectorAll<HTMLButtonElement>('[data-copy-link]').forEach((button) => {
  const label = button.querySelector<HTMLElement>('[data-copy-label]');
  const originalLabel = label?.textContent ?? '复制链接';
  let resetTimer: number | undefined;

  button.addEventListener('click', async () => {
    const ok = await copyText(window.location.href.split('#')[0]);
    if (label) label.textContent = ok ? '链接已复制' : '复制失败';
    button.classList.toggle('is-copied', ok);
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      if (label) label.textContent = originalLabel;
      button.classList.remove('is-copied');
    }, 2200);
  });
});

/* --------------------------------------------------------------------------
   7. 文章列表：搜索 + 分类筛选
   -------------------------------------------------------------------------- */
const explorer = document.querySelector<HTMLElement>('[data-post-explorer]');

if (explorer) {
  const rows = Array.from(explorer.querySelectorAll<HTMLElement>('[data-post-row]'));
  const list = explorer.querySelector<HTMLElement>('[data-post-list]');
  const searchInput = explorer.querySelector<HTMLInputElement>('[data-post-search]');
  const filters = Array.from(explorer.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  const status = explorer.querySelector<HTMLElement>('[data-post-status]');
  const emptyState = explorer.querySelector<HTMLElement>('[data-post-empty]');
  const resetButton = explorer.querySelector<HTMLButtonElement>('[data-post-reset]');

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('category') ?? 'all';
  if (!filters.some((filter) => filter.dataset.filter === activeCategory)) activeCategory = 'all';
  let query = '';

  const applyFilters = (syncUrl: boolean): void => {
    const keyword = query.trim().toLowerCase();
    let visible = 0;

    for (const row of rows) {
      const matchCategory = activeCategory === 'all' || row.dataset.category === activeCategory;
      const matchQuery = keyword === '' || (row.dataset.search ?? '').includes(keyword);
      const show = matchCategory && matchQuery;
      row.hidden = !show;

      if (show) {
        visible += 1;
        const indexLabel = row.querySelector<HTMLElement>('[data-row-index]');
        if (indexLabel) indexLabel.textContent = String(visible).padStart(2, '0');
      }
    }

    for (const filter of filters) {
      const active = filter.dataset.filter === activeCategory;
      filter.classList.toggle('is-active', active);
      filter.setAttribute('aria-pressed', String(active));
    }

    if (status) {
      status.textContent = visible === rows.length ? `共 ${rows.length} 篇文章` : `显示 ${visible} / ${rows.length} 篇`;
    }
    if (emptyState) emptyState.hidden = visible !== 0;
    if (list) list.hidden = visible === 0;

    if (syncUrl) {
      const url = new URL(window.location.href);
      if (activeCategory === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', activeCategory);
      window.history.replaceState(null, '', url);
    }
  };

  for (const filter of filters) {
    filter.addEventListener('click', () => {
      activeCategory = filter.dataset.filter ?? 'all';
      applyFilters(true);
    });
  }

  searchInput?.addEventListener('input', () => {
    query = searchInput.value;
    applyFilters(false);
  });

  searchInput?.addEventListener('search', () => {
    query = searchInput.value;
    applyFilters(false);
  });

  resetButton?.addEventListener('click', () => {
    activeCategory = 'all';
    query = '';
    if (searchInput) searchInput.value = '';
    applyFilters(true);
    searchInput?.focus();
  });

  applyFilters(false);
}

/* --------------------------------------------------------------------------
   8. 回到顶部
   -------------------------------------------------------------------------- */
const backToTop = document.querySelector<HTMLButtonElement>('[data-back-to-top]');

if (backToTop) {
  const updateBackToTop = (): void => {
    backToTop.classList.toggle('is-visible', window.scrollY > 640);
  };

  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}
