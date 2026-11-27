import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import siteConfig from './tools-config.json';
import EthercatImage from './icons/EthercatImage.jsx';
import {
  Search,
  Code,
  Image as ImageIcon,
  Palette,
  Shield,
  Clock,
  Calculator,
  Terminal,
  FileText,
  Compass,
  ArrowRight,
  LayoutGrid,
  Cpu,
  Type,
  Columns3,
  Waves,
  Monitor,
  ExternalLink,
  Sun,
  Moon,
  X,
} from 'lucide-react';

const IconMap = {
  Code,
  ImageIcon,
  Search,
  Palette,
  Shield,
  Clock,
  Calculator,
  Terminal,
  FileText,
  Compass,
  LayoutGrid,
  Cpu,
  Type,
  Columns3,
  Waves,
  EthercatImage,
};

const ICON_TONE_MAP = {
  'bg-blue-600': 'bg-[#2563eb] text-white',
  'bg-teal-600': 'bg-[#0d9488] text-white',
  'bg-indigo-600': 'bg-[#4f46e5] text-white',
  'bg-violet-600': 'bg-[#7c3aed] text-white',
  'bg-cyan-600': 'bg-[#0891b2] text-white',
  'bg-slate-50': 'bg-white text-slate-700',
};

function getToolSlug(url) {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (parsed.hostname === 'github.com' && segments.length >= 2) {
      return `gh/${segments[1]}`;
    }
    if (segments.length > 0) {
      return `/${segments[segments.length - 1]}`;
    }
    return parsed.hostname;
  } catch {
    return '';
  }
}

function getInitialTheme() {
  try {
    return localStorage.getItem('devbox-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function detectApplePlatform() {
  if (typeof navigator === 'undefined') return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');
  const [theme, setTheme] = useState(getInitialTheme);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const searchInputRef = useRef(null);
  const cardRefs = useRef({});
  const isApple = useMemo(() => detectApplePlatform(), []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('devbox-theme', theme);
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
  }, [theme]);

  const indexedTools = useMemo(
    () =>
      siteConfig.tools.map((tool, idx) => ({
        ...tool,
        catalogIndex: String(idx + 1).padStart(2, '0'),
        slug: getToolSlug(tool.url),
      })),
    []
  );

  const stats = useMemo(() => {
    const desktopCount = indexedTools.filter((tool) => tool.platform === 'desktop').length;
    return {
      total: indexedTools.length,
      web: indexedTools.length - desktopCount,
      desktop: desktopCount,
    };
  }, [indexedTools]);

  const categoryItems = useMemo(() => {
    const counts = new Map();
    for (const tool of indexedTools) {
      counts.set(tool.category, (counts.get(tool.category) || 0) + 1);
    }
    return [
      { label: '全部', count: indexedTools.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [indexedTools]);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return indexedTools.filter((tool) => {
      const matchesSearch =
        !query ||
        [
          tool.name,
          tool.desc,
          tool.slug,
          tool.platform === 'desktop' ? '桌面端 desktop GitHub' : 'web 在线',
        ].some((value) => value.toLowerCase().includes(query));
      const matchesCategory = activeCategory === '全部' || tool.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [indexedTools, searchQuery, activeCategory]);

  const safeActiveIndex =
    activeIndex >= 0 && activeIndex < filteredTools.length ? activeIndex : -1;

  useEffect(() => {
    if (safeActiveIndex < 0) return;
    const activeTool = filteredTools[safeActiveIndex];
    const cardEl = activeTool ? cardRefs.current[activeTool.id] : null;
    if (cardEl && typeof cardEl.scrollIntoView === 'function') {
      cardEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [safeActiveIndex, filteredTools]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setActiveCategory('全部');
    setActiveIndex(-1);
    searchInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const target = event.target;
      const isEditable =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        setActiveIndex(filteredTools.length > 0 ? 0 : -1);
        return;
      }

      if (
        event.key === '/' &&
        !isEditable &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        setActiveIndex(filteredTools.length > 0 ? 0 : -1);
        return;
      }

      if (event.key === 'Escape') {
        if (searchQuery) {
          event.preventDefault();
          setSearchQuery('');
          setActiveIndex(-1);
        } else if (document.activeElement === searchInputRef.current || safeActiveIndex >= 0) {
          event.preventDefault();
          searchInputRef.current?.blur();
          setActiveIndex(-1);
        }
        return;
      }

      const canNavigateCards =
        filteredTools.length > 0 &&
        (document.activeElement === searchInputRef.current ||
          safeActiveIndex >= 0 ||
          !isEditable);

      if (event.key === 'ArrowDown' && canNavigateCards) {
        event.preventDefault();
        setActiveIndex((prev) => {
          if (prev < 0 || prev >= filteredTools.length - 1) return 0;
          return prev + 1;
        });
        return;
      }

      if (event.key === 'ArrowUp' && canNavigateCards) {
        event.preventDefault();
        setActiveIndex((prev) => {
          if (prev <= 0 || prev >= filteredTools.length) return filteredTools.length - 1;
          return prev - 1;
        });
        return;
      }

      if (
        event.key === 'Enter' &&
        safeActiveIndex >= 0 &&
        (document.activeElement === searchInputRef.current ||
          document.activeElement === document.body)
      ) {
        const selected = filteredTools[safeActiveIndex];
        if (selected) {
          event.preventDefault();
          const cardEl = cardRefs.current[selected.id];
          if (cardEl) {
            cardEl.click();
          } else {
            window.location.assign(selected.url);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredTools, safeActiveIndex, searchQuery]);

  const handleSearchChange = (event) => {
    const nextValue = event.target.value;
    setSearchQuery(nextValue);
    setActiveIndex(nextValue.trim() ? 0 : -1);
  };

  const handleCategorySelect = (label) => {
    setActiveCategory(label);
    setActiveIndex(-1);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between gap-3">
            <a
              href={import.meta.env.BASE_URL}
              className="flex items-center gap-2.5 min-w-0 whitespace-nowrap group outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-md"
            >
              <img
                src={`${import.meta.env.BASE_URL}logo.svg`}
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 shrink-0 rounded-[7px] shadow-xs transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <span className="text-[16px] sm:text-[17px] font-bold tracking-[-0.02em] text-[var(--ink)]">
                {siteConfig.site.logoText}{' '}
                <span className="font-normal text-[var(--ink-muted)]">
                  {siteConfig.site.logoHighlight}
                </span>
              </span>
            </a>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
                title={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 sm:px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)] transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                <span className="hidden sm:inline">{theme === 'dark' ? '浅色' : '深色'}</span>
              </button>

              {siteConfig.site.navLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)] transition-colors whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  {link.label}
                  <ExternalLink size={12} className="opacity-70" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </header>

      <section className="workbench-band border-b border-[var(--border)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.11em] text-[var(--ink-muted)] mb-2">
                <span className="h-1.5 w-1.5 rounded-[1px] bg-[var(--accent)]" aria-hidden="true" />
                <span>Local Workbench · Zero Cloud Upload</span>
              </div>
              <h1 className="text-2xl sm:text-[30px] font-bold tracking-[-0.025em] text-[var(--ink)] leading-tight">
                {siteConfig.site.hero.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed text-pretty">
                {siteConfig.site.hero.subtitle}
              </p>
            </div>

            <div
              aria-label="工具统计"
              className="hidden sm:inline-flex items-center self-start md:self-auto rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]/90 backdrop-blur-xs divide-x divide-[var(--border)] shrink-0"
            >
              <div className="px-3.5 py-2 text-left">
                <div className="font-mono-tech text-[16px] font-semibold leading-none text-[var(--ink)]">
                  {String(stats.total).padStart(2, '0')}
                </div>
                <div className="mt-1 text-[11px] text-[var(--ink-muted)]">全部工具</div>
              </div>
              <div className="px-3.5 py-2 text-left">
                <div className="font-mono-tech text-[16px] font-semibold leading-none text-[var(--accent)]">
                  {String(stats.web).padStart(2, '0')}
                </div>
                <div className="mt-1 text-[11px] text-[var(--ink-muted)]">Web 在线</div>
              </div>
              <div className="px-3.5 py-2 text-left">
                <div className="font-mono-tech text-[16px] font-semibold leading-none text-[var(--ink)]">
                  {String(stats.desktop).padStart(2, '0')}
                </div>
                <div className="mt-1 text-[11px] text-[var(--ink-muted)]">桌面端</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 max-w-xl group">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <Search
                size={16}
                className="text-[var(--ink-muted)] group-focus-within:text-[var(--accent)] transition-colors"
              />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              role="searchbox"
              aria-label="搜索工具"
              className="block h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] pl-10 pr-24 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-ring)] outline-none transition-all"
              placeholder="搜索工具名称、用途或「桌面」..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            <div className="absolute inset-y-0 right-0 flex items-center gap-1.5 pr-2.5">
              {searchQuery ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveIndex(-1);
                      searchInputRef.current?.focus();
                    }}
                    aria-label="清除搜索关键词"
                    className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                  <kbd className="keycap hidden sm:inline-flex">Esc</kbd>
                </>
              ) : (
                <span className="pointer-events-none hidden sm:inline-flex items-center gap-1">
                  {isSearchFocused ? (
                    <kbd className="keycap">Esc</kbd>
                  ) : (
                    <kbd className="keycap">{isApple ? '⌘ K' : 'Ctrl K'}</kbd>
                  )}
                </span>
              )}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="工具分类"
            className="inline-flex items-center self-start md:self-auto rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-1 gap-1"
          >
            {categoryItems.map(({ label, count }) => {
              const isActive = activeCategory === label;
              return (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategorySelect(label)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--ink)] border border-[var(--border)] shadow-2xs'
                      : 'border border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`font-mono-tech text-[11px] ${
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
          <div className="font-mono-tech">
            INDEX ·{' '}
            <span className="text-[var(--ink)] font-medium">{filteredTools.length}</span> /{' '}
            {stats.total}
            {activeCategory !== '全部' ? ` · ${activeCategory}` : ''}
            {searchQuery.trim() ? ` · "${searchQuery.trim()}"` : ''}
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1">
              <kbd className="keycap">/</kbd> 搜索
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="keycap">↑↓</kbd> 选择
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="keycap">↵</kbd> 打开
            </span>
          </div>
        </div>

        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTools.map((tool, index) => {
              const IconComponent = IconMap[tool.icon] || LayoutGrid;
              const isDesktop = tool.platform === 'desktop';
              const isActive = index === safeActiveIndex;
              const tileTone = ICON_TONE_MAP[tool.color] || 'bg-[#2563eb] text-white';

              return (
                <a
                  key={tool.id}
                  ref={(el) => {
                    if (el) {
                      cardRefs.current[tool.id] = el;
                    } else {
                      delete cardRefs.current[tool.id];
                    }
                  }}
                  href={tool.url}
                  data-active={isActive ? 'true' : undefined}
                  onMouseEnter={() => {
                    if (safeActiveIndex >= 0) setActiveIndex(index);
                  }}
                  style={{ animationDelay: `${Math.min(index * 24, 220)}ms` }}
                  className="tool-card card-reveal group flex flex-col rounded-xl p-5 overflow-hidden cursor-pointer outline-none"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    {tool.iconImage ? (
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[11px] overflow-hidden ${
                          tool.id === 'vofa-protocol-workbench'
                            ? 'bg-white ring-1 ring-black/8 shadow-2xs'
                            : ''
                        }`}
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}${tool.iconImage}`}
                          alt=""
                          width={44}
                          height={44}
                          className="h-11 w-11 object-contain"
                        />
                      </div>
                    ) : (
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] ring-1 ring-inset ring-black/10 shadow-2xs ${tileTone}`}
                      >
                        <IconComponent size={21} strokeWidth={1.75} />
                      </div>
                    )}

                    <div className="flex flex-col items-end gap-1.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] opacity-75">
                          {tool.catalogIndex}
                        </span>
                        <span className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]">
                          {tool.category}
                        </span>
                      </div>
                      {isDesktop ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--desktop-border)] bg-[var(--desktop-bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--desktop-ink)]">
                          <Monitor size={11} />
                          桌面端
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <h2
                    className={`text-[15.5px] font-semibold tracking-[-0.01em] leading-snug mb-2 transition-colors ${
                      isActive
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--ink)] group-hover:text-[var(--accent)]'
                    }`}
                  >
                    {tool.name}
                  </h2>

                  <p className="text-[13px] text-[var(--ink-secondary)] leading-[1.6] line-clamp-3 mb-4">
                    {tool.desc}
                  </p>

                  <div className="mt-auto pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--ink-muted)] group-hover:text-[var(--accent)]'
                      }`}
                    >
                      {isDesktop ? '查看 GitHub' : '立即使用'}
                      {isDesktop ? (
                        <ExternalLink size={13} />
                      ) : (
                        <ArrowRight
                          size={14}
                          className={`transition-transform duration-200 ${
                            isActive ? 'translate-x-0.5' : 'group-hover:translate-x-0.5'
                          }`}
                        />
                      )}
                    </span>

                    {isActive ? (
                      <kbd className="keycap">↵ 打开</kbd>
                    ) : (
                      <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] opacity-70 truncate max-w-[130px] group-hover:opacity-100 transition-opacity">
                        {tool.slug}
                      </span>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] py-16 px-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] mb-4">
              <Search className="h-5 w-5 text-[var(--ink-muted)]" />
            </div>
            <h2 className="text-base font-semibold text-[var(--ink)] mb-1.5">未找到匹配的工具</h2>
            <p className="text-sm text-[var(--ink-secondary)] max-w-sm">
              没有找到与「<span className="text-[var(--ink)] font-medium">{searchQuery}</span>」相关的工具，可以换个关键词或重置筛选条件。
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex h-9 items-center rounded-lg bg-[var(--accent)] px-4 text-xs font-medium text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              清除搜索条件
            </button>
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-[var(--border)] bg-[var(--bg-surface)] py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <p>{siteConfig.site.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <span className="font-mono-tech">纯本地计算 · 数据不上传云端</span>
            {siteConfig.site.footer.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors"
              >
                {link.label}
                <ExternalLink size={11} />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
