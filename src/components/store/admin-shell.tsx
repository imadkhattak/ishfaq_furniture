import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Mail,
  Boxes,
  FileChartColumn,
  Settings,
  ArrowUpRight,
  LogOut,
  Activity,
  Image,
} from "lucide-react";
import { getAdminData } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { useStore } from "./store-provider";
export const adminNavigation = [
  { section: "overview", label: "Overview", icon: LayoutDashboard },
  { section: "products", label: "Products", icon: Package },
  { section: "inventory", label: "Inventory", icon: Boxes },
  { section: "orders", label: "Orders", icon: ShoppingBag },
  { section: "customers", label: "Customers", icon: Users },
  { section: "messages", label: "Messages", icon: Mail },
  { section: "reports", label: "Reports", icon: FileChartColumn },
  { section: "content", label: "Website content", icon: Image },
  { section: "activity", label: "Activity log", icon: Activity },
  { section: "settings", label: "Settings", icon: Settings },
];
export function AdminShell() {
  const fetch = useServerFn(getAdminData);
  const query = useQuery({ queryKey: ["admin"], queryFn: () => fetch() });
  const store = useStore();
  const location = useLocation();
  if (query.isPending) return <div className="p-12 text-sm">Loading your administration area…</div>;
  if (query.isError)
    return (
      <div className="p-12">
        <h1 className="text-3xl">Administration could not load.</h1>
        <Button className="mt-5" onClick={() => void query.refetch()}>
          Try again
        </Button>
      </div>
    );
  if (!query.data.allowed)
    return (
      <div className="mx-auto max-w-lg px-6 py-24">
        <div className="brand-wordmark">LUXE LIVING</div>
        <h1 className="mt-10 text-4xl">Administrator access required.</h1>
        <p className="mt-5 text-sm leading-7 text-muted-foreground">
          This account is not authorized to manage the store. Sign in with the verified
          administrator email provided during setup.
        </p>
        <Button variant="outline" className="mt-7" onClick={() => void store.signOut()}>
          Sign out
        </Button>
        <Button variant="link" asChild>
          <Link to="/">Return to store</Link>
        </Button>
      </div>
    );
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/admin">
          <div className="brand-wordmark text-2xl">LUXE LIVING</div>
        </Link>
        <p className="mb-9 mt-3 text-[9px] uppercase tracking-widest text-muted-foreground">
          Store administration
        </p>
        <nav>
          {adminNavigation.map(({ section, label, icon: Icon }) =>
            section === "overview" ? (
              <Link key={section} to="/admin" data-active={location.pathname === "/admin"}>
                <Icon size={17} />
                {label}
              </Link>
            ) : (
              <Link
                key={section}
                to="/admin/$section"
                params={{ section }}
                data-active={location.pathname === `/admin/${section}`}
              >
                <Icon size={17} />
                {label}
              </Link>
            ),
          )}
        </nav>
        <div className="mt-10 border-t border-border pt-5">
          <Link to="/">
            <ArrowUpRight size={17} />
            View store
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => void store.signOut()}
          >
            <LogOut />
            Sign out
          </Button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex h-20 items-center justify-between border-b border-border bg-card px-6 md:px-10">
          <span className="text-xs text-muted-foreground">Your store, thoughtfully managed.</span>
          <span className="text-xs">Administrator</span>
        </header>
        <div className="p-6 md:p-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
