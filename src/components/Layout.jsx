import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon, ThemeToggle } from "./ui.jsx";

/**
 * Application shell: a grouped sidebar on desktop, a slide-over drawer on
 * mobile, and a compact top bar that always exposes the theme toggle.
 */
export default function Layout({ nav, page, go, theme, onToggleTheme, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const activeGroup = nav.find((group) => group.items.some((item) => item.id === page || item.children?.some((c) => c.id === page)));

  useEffect(() => {
    setDrawerOpen(false);
  }, [page]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const title = findTitle(nav, page);

  return (
    <div className="min-h-screen">
      {/* desktop sidebar ------------------------------------------------- */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-ink-900/80 backdrop-blur-xl transition-[width] duration-300 lg:flex ${
          collapsed ? "w-[74px]" : "w-[258px]"
        }`}
      >
        <SidebarContent nav={nav} page={page} go={go} collapsed={collapsed} theme={theme} onToggleTheme={onToggleTheme} />
        <div className="mt-auto border-t border-line p-3">
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-500 transition hover:bg-slate-500/10 hover:text-slate-300"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Icon name="chevron" size={14} className={collapsed ? "" : "rotate-180"} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* mobile drawer ---------------------------------------------------- */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 38 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-line bg-ink-900 lg:hidden"
            >
              <div className="flex items-center justify-between px-4 pt-4">
                <span className="font-mono text-[10px] tracking-[0.16em] text-slate-500 uppercase">Navigation</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-slate-400"
                >
                  <Icon name="close" size={15} />
                </button>
              </div>
              <SidebarContent nav={nav} page={page} go={go} collapsed={false} theme={theme} onToggleTheme={onToggleTheme} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* content ---------------------------------------------------------- */}
      <div className={`flex min-h-screen flex-col transition-[padding] duration-300 ${collapsed ? "lg:pl-[74px]" : "lg:pl-[258px]"}`}>
        <header className="sticky top-0 z-30 border-b border-line bg-[var(--header-bg)] backdrop-blur-xl">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-slate-300 lg:hidden"
            >
              <Icon name="menu" size={16} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-slate-200">{title}</p>
              <p className="hidden truncate font-mono text-[10px] tracking-[0.14em] text-slate-500 uppercase sm:block">
                {activeGroup?.label ?? "CSC313"} · Data Structures Lab
              </p>
            </div>
            <span className="hidden rounded-full border border-line px-2.5 py-1 font-mono text-[10px] text-slate-500 sm:inline">
              CSC313
            </span>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pt-6 pb-16 sm:px-6">{children}</main>

        <footer className="border-t border-line px-4 py-6 sm:px-6">
          <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <p className="text-[11px] text-slate-500">
              © 2026 <span className="text-slate-400">WEGHA DSA</span> · All rights reserved — built for CSC313 Data
              Structures, Faculty of Artificial Intelligence, Delta University for Science &amp; Technology
            </p>
            <a
              href="https://github.com/IABAI-2005"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[11px] text-brand-300 transition hover:text-brand-200 hover:underline"
            >
              crafted by IABAI-2005
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

function findTitle(nav, page) {
  for (const group of nav) {
    for (const item of group.items) {
      if (item.id === page) return item.label;
      const child = item.children?.find((c) => c.id === page);
      if (child) return `${item.label} · ${child.label}`;
    }
  }
  return "WEGHA DSA";
}

function SidebarContent({ nav, page, go, collapsed, theme, onToggleTheme }) {
  const [openGroup, setOpenGroup] = useState(() => {
    const parent = nav.flatMap((g) => g.items).find((item) => item.children?.some((c) => c.id === page));
    return parent?.id ?? null;
  });

  return (
    <>
      <button
        type="button"
        onClick={() => go("home")}
        className={`flex items-center gap-2.5 px-4 py-5 text-left ${collapsed ? "justify-center px-2" : ""}`}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-flare-400 font-mono text-[12px] font-bold text-white shadow-[0_6px_18px_-6px_rgba(99,102,241,0.7)]">
          WD
        </span>
        {!collapsed && (
          <span className="leading-tight">
            <span className="block text-[14px] font-bold text-fg">WEGHA DSA</span>
            <span className="block font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">Data Structures Lab</span>
          </span>
        )}
      </button>

      <nav className="flex-1 space-y-6 overflow-y-auto px-2.5 pb-4">
        {nav.map((group) => (
          <div key={group.id}>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 font-mono text-[9.5px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = page === item.id;
                const childActive = item.children?.some((c) => c.id === page);
                const expanded = openGroup === item.id || childActive;
                return (
                  <li key={item.id}>
                    <NavRow
                      item={item}
                      active={isActive}
                      collapsed={collapsed}
                      onClick={() => {
                        go(item.id);
                        if (item.children) setOpenGroup(item.id);
                      }}
                      trailing={
                        item.children && !collapsed ? (
                          <span
                            role="presentation"
                            onClick={(event) => {
                              event.stopPropagation();
                              setOpenGroup(expanded ? null : item.id);
                            }}
                          >
                            <Icon
                              name="chevron"
                              size={13}
                              className={`text-slate-600 transition-transform ${expanded ? "rotate-90" : ""}`}
                            />
                          </span>
                        ) : null
                      }
                    />
                    {item.children && expanded && !collapsed && (
                      <ul className="mt-0.5 space-y-0.5 border-l border-line pl-3 ml-4">
                        {item.children.map((child) => (
                          <li key={child.id}>
                            <button
                              type="button"
                              onClick={() => go(child.id)}
                              className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition ${
                                page === child.id
                                  ? "bg-brand-500/15 font-medium text-brand-300"
                                  : "text-slate-400 hover:bg-slate-500/10 hover:text-slate-200"
                              }`}
                            >
                              <span className={`h-1 w-1 rounded-full ${page === child.id ? "bg-brand-400" : "bg-slate-600"}`} />
                              {child.label}
                              {child.tag ? (
                                <span className="ml-auto rounded bg-raised px-1.5 py-0.5 font-mono text-[9px] text-slate-500">
                                  {child.tag}
                                </span>
                              ) : null}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={`border-t border-line px-3 py-3 ${collapsed ? "flex justify-center" : ""}`}>
        {collapsed ? (
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
            <span className="text-[11px] text-slate-400">{theme === "dark" ? "Dark mode" : "Light mode"}</span>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
        )}
      </div>
    </>
  );
}

function NavRow({ item, active, collapsed, onClick, trailing }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={`relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition ${
        active ? "font-semibold text-brand-300" : "text-slate-400 hover:bg-slate-500/10 hover:text-slate-200"
      } ${collapsed ? "justify-center px-0" : ""}`}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="absolute inset-0 rounded-xl border border-brand-400/30 bg-brand-500/12"
        />
      )}
      <span className={`relative ${active ? "text-brand-300" : "text-slate-500"}`}>
        <Icon name={item.icon} size={16} />
      </span>
      {!collapsed && <span className="relative flex-1 truncate">{item.label}</span>}
      {!collapsed && trailing}
    </button>
  );
}
