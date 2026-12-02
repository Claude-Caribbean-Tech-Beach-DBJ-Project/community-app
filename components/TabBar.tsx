"use client";
// The bottom tab bar on every page: Home · My file · Learn · Coach.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookIcon, ChatIcon, FolderIcon, HomeIcon } from "./icons";

type Props = { labels: { home: string; file: string; learn: string; coach: string } };

/** Highlights the current tab (reads the address, so it sits inside <Suspense> in the layout). */
export default function TabBar({ labels }: Props) {
  return <TabBarView labels={labels} path={usePathname()} />;
}

/** The bar itself; with no path (while loading) no tab is highlighted. */
export function TabBarView({ labels, path = "" }: Props & { path?: string }) {
  const tabs = [
    { href: "/", label: labels.home, Icon: HomeIcon, active: path === "/" },
    { href: "/file", label: labels.file, Icon: FolderIcon, active: path.startsWith("/file") || path === "/start" || path === "/options" || path === "/lenders" },
    { href: "/learn", label: labels.learn, Icon: BookIcon, active: path.startsWith("/learn") || path === "/help" },
    { href: "/coach", label: labels.coach, Icon: ChatIcon, active: path === "/coach" },
  ];

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-black/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto flex max-w-md">
        {tabs.map(({ href, label, Icon, active }) => (
          <li key={href} className="flex-1">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
                active ? "text-brand" : "text-muted"
              }`}
            >
              <Icon size={22} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
