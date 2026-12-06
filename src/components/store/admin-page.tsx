import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  Pencil,
  Archive,
  Download,
  Copy,
  Check,
  Package,
  Mail,
  Users,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  getAdminData,
  saveProduct,
  archiveProduct,
  changeStock,
  updateMessage,
  saveSettings,
} from "@/lib/admin.functions";
import { categories, money, type Product } from "@/lib/store";
import { toast } from "sonner";
function exportCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) {
    toast.info("No records to export");
    return;
  }
  const keys = Object.keys(rows[0] ?? {});
  const quote = (v: unknown) =>
    `"${String(v ?? "")
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""')}"`;
  const csv = [
    keys.map(quote).join(","),
    ...rows.map((r) => keys.map((k) => quote(r[k])).join(",")),
  ].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `luxe-${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
export function AdminPage({ section = "overview" }: { section?: string }) {
  const fetch = useServerFn(getAdminData);
  const save = useServerFn(saveProduct);
  const archive = useServerFn(archiveProduct);
  const adjust = useServerFn(changeStock);
  const messageAction = useServerFn(updateMessage);
  const settingsAction = useServerFn(saveSettings);
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin"], queryFn: () => fetch() });
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [stockId, setStockId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!data?.allowed) return null;
  const refresh = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["admin"] }),
      qc.invalidateQueries({ queryKey: ["store"] }),
    ]);
  };
  const products = data.products.filter((p) =>
    `${p.name} ${p.sku}`.toLowerCase().includes(search.toLowerCase()),
  );
  async function productSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await save({
        data: {
          ...(edit ? { id: edit.id } : {}),
          name: String(f.get("name")),
          slug: String(f.get("slug")),
          sku: String(f.get("sku")),
          category_slug: String(f.get("category")),
          description: String(f.get("description")),
          price: Number(f.get("price")),
          image_url: String(f.get("image")),
          material: String(f.get("material")),
          dimensions: String(f.get("dimensions")),
          published: f.get("published") === "on",
          featured: f.get("featured") === "on",
        },
      });
      toast.success("Product saved");
      setEdit(null);
      setNewProduct(false);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to save product");
    } finally {
      setBusy(false);
    }
  }
  async function stockSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!stockId) return;
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      await adjust({
        data: { id: stockId, change: Number(f.get("change")), reason: String(f.get("reason")) },
      });
      toast.success("Stock adjustment recorded");
      setStockId(null);
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Adjustment failed");
    } finally {
      setBusy(false);
    }
  }
  async function settingsSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      await settingsAction({
        data: {
          store_name: String(f.get("store_name")),
          announcement: String(f.get("announcement")),
          hero_title: String(f.get("hero_title")),
        },
      });
      toast.success("Website settings saved");
      await refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Settings could not save");
    } finally {
      setBusy(false);
    }
  }
  const title =
    section === "overview"
      ? "Store overview"
      : section === "content"
        ? "Website content"
        : section === "activity"
          ? "Activity log"
          : section[0]?.toUpperCase() + section.slice(1);
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-muted-foreground">LUXE LIVING / Administration</p>
          <h1 className="mt-3 text-4xl">{title}</h1>
        </div>
        {section === "products" && (
          <Button variant="editorial" onClick={() => setNewProduct(true)}>
            <Plus />
            Add product
          </Button>
        )}
        {["reports", "products", "customers"].includes(section) && (
          <Button
            variant="outline"
            onClick={() =>
              exportCsv(
                section,
                section === "customers"
                  ? data.customers
                  : data.products.map((p) => ({
                      name: p.name,
                      sku: p.sku,
                      category: p.category_slug,
                      price: p.price,
                      stock: p.stock,
                      published: p.published,
                    })),
              )
            }
          >
            <Download />
            Export CSV
          </Button>
        )}
      </div>
      {section === "overview" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Products", value: data.counts.products, icon: Package },
              { label: "Orders", value: data.counts.orders, icon: ShoppingBag },
              { label: "Customers", value: data.counts.customers, icon: Users },
              { label: "New messages", value: data.counts.messages, icon: Mail },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-md border border-border bg-card p-5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{label}</span>
                  <Icon size={17} />
                </div>
                <p className="mt-5 text-3xl">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section>
              <h2 className="mb-5 text-2xl">Recent orders</h2>
              {data.orders.length ? (
                <table className="data-table">
                  <tbody>
                    {data.orders.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td>{o.order_number}</td>
                        <td>{o.status}</td>
                        <td>{money(o.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="border-y border-border py-10 text-sm text-muted-foreground">
                  No orders yet. Checkout is not enabled.
                </div>
              )}
            </section>
            <section>
              <h2 className="mb-5 text-2xl">Latest messages</h2>
              {data.messages.length ? (
                data.messages.slice(0, 4).map((m) => (
                  <div key={m.id} className="border-b border-border py-4">
                    <p className="text-sm">{m.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {m.name} · {m.status}
                    </p>
                  </div>
                ))
              ) : (
                <div className="border-y border-border py-10 text-sm text-muted-foreground">
                  No customer messages yet.
                </div>
              )}
            </section>
          </div>
          <p className="mt-8 text-xs text-muted-foreground">
            All counts are from current store records. Catalog products are marked as sample
            inventory.
          </p>
        </>
      )}
      {["products", "inventory", "reports"].includes(section) && (
        <>
          <input
            className="form-field mb-6 max-w-sm"
            aria-label="Search products"
            placeholder="Search products or SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="overflow-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img src={p.image_url} alt="" className="h-11 w-11 object-cover" />
                        <div>
                          {p.name}
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            {p.is_demo ? "Sample inventory" : "Store product"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>{p.sku}</td>
                    <td>{money(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>{p.published ? "Published" : "Archived"}</td>
                    <td>
                      <div className="flex gap-1">
                        {section === "inventory" ? (
                          <Button size="sm" variant="outline" onClick={() => setStockId(p.id)}>
                            Adjust stock
                          </Button>
                        ) : (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${p.name}`}
                              onClick={() => setEdit(p)}
                            >
                              <Pencil />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Archive ${p.name}`}
                              onClick={() => setDeleteId(p.id)}
                            >
                              <Archive />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {section === "inventory" && (
            <section className="mt-10">
              <h2 className="mb-4 text-2xl">Stock movement history</h2>
              {data.stock.length ? (
                <table className="data-table">
                  <tbody>
                    {data.stock.map((s) => (
                      <tr key={s.id}>
                        <td>{s.products?.name}</td>
                        <td>
                          {s.quantity_change > 0 ? "+" : ""}
                          {s.quantity_change}
                        </td>
                        <td>{s.reason}</td>
                        <td>{new Date(s.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-muted-foreground">No stock adjustments recorded.</p>
              )}
            </section>
          )}
        </>
      )}
      {section === "messages" && (
        <>
          <input
            className="form-field mb-6 max-w-sm"
            aria-label="Search messages"
            placeholder="Search inbox…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {data.messages
            .filter((m) =>
              `${m.name} ${m.subject} ${m.email}`.toLowerCase().includes(search.toLowerCase()),
            )
            .map((m) => (
              <article key={m.id} className="mb-5 rounded-md border border-border bg-card p-6">
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <h2 className="text-2xl">{m.subject}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {m.name} · {m.email} · {new Date(m.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <select
                    aria-label={`Status for ${m.subject}`}
                    value={m.status}
                    className="form-field w-auto"
                    onChange={async (e) => {
                      const parsed = ["new", "open", "resolved", "archived"].find(
                        (s) => s === e.target.value,
                      );
                      if (!parsed) return;
                      try {
                        await messageAction({
                          data: {
                            id: m.id,
                            status: parsed as "new" | "open" | "resolved" | "archived",
                          },
                        });
                        toast.success("Message status updated");
                        await refresh();
                      } catch {
                        toast.error("Message could not update");
                      }
                    }}
                  >
                    <option>new</option>
                    <option>open</option>
                    <option>resolved</option>
                    <option>archived</option>
                  </select>
                </div>
                <p className="mt-5 whitespace-pre-wrap text-sm leading-7">{m.message}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-5"
                  onClick={async () => {
                    await navigator.clipboard.writeText(m.email);
                    toast.success("Email address copied");
                  }}
                >
                  <Copy />
                  Copy email address
                </Button>
                <span className="ml-3 text-[10px] text-muted-foreground">
                  Email replies are not configured
                </span>
              </article>
            ))}
          {!data.messages.length && (
            <p className="py-12 text-sm text-muted-foreground">Your inbox is empty.</p>
          )}
        </>
      )}
      {section === "customers" && (
        <div className="overflow-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Registration date</th>
                <th>Customer reference</th>
              </tr>
            </thead>
            <tbody>
              {data.customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.display_name || "Customer"}</td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td>{c.id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {section === "orders" && (
        <div className="border-y border-border py-12 text-sm text-muted-foreground">
          {data.orders.length
            ? `${data.orders.length} order records available.`
            : "No orders have been placed. Payments and fulfillment are not configured."}
        </div>
      )}
      {["settings", "content"].includes(section) && (
        <form className="max-w-2xl space-y-6" onSubmit={settingsSubmit}>
          {[
            { key: "store_name", label: "Store name" },
            { key: "announcement", label: "Announcement text" },
            { key: "hero_title", label: "Homepage headline" },
          ].map((f) => (
            <label key={f.key} className="block">
              <span className="form-label">{f.label}</span>
              <input
                name={f.key}
                className="form-field"
                defaultValue={data.settings[f.key] ?? ""}
                required={f.key !== "announcement"}
                maxLength={f.key === "store_name" ? 80 : f.key === "hero_title" ? 150 : 200}
              />
            </label>
          ))}
          <Button type="submit" variant="editorial" disabled={busy}>
            <Check />
            {busy ? "Saving…" : "Save changes"}
          </Button>
          <p className="text-xs text-muted-foreground">
            Payment, shipping and email integrations are not enabled.
          </p>
        </form>
      )}
      {section === "activity" && (
        <div>
          {data.activity.length ? (
            data.activity.map((a) => (
              <div
                key={a.id}
                className="flex justify-between gap-5 border-b border-border py-4 text-xs"
              >
                <span>{a.action}</span>
                <span className="text-muted-foreground">
                  {new Date(a.created_at).toLocaleString()}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No administration activity recorded.</p>
          )}
        </div>
      )}
      {![
        "overview",
        "products",
        "inventory",
        "reports",
        "customers",
        "orders",
        "messages",
        "settings",
        "content",
        "activity",
      ].includes(section) && (
        <p className="text-sm text-muted-foreground">
          This administration section has not been configured.
        </p>
      )}
      <Dialog
        open={!!edit || newProduct}
        onOpenChange={(open) => {
          if (!open) {
            setEdit(null);
            setNewProduct(false);
          }
        }}
      >
        <DialogContent className="max-h-[90svh] overflow-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{edit ? "Edit product" : "Add product"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={productSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { key: "name", label: "Product name", value: edit?.name },
                { key: "slug", label: "URL slug", value: edit?.slug },
                { key: "sku", label: "SKU", value: edit?.sku },
                { key: "price", label: "Price (£)", value: edit?.price },
                { key: "material", label: "Material", value: edit?.material },
                { key: "dimensions", label: "Dimensions", value: edit?.dimensions },
              ].map((f) => (
                <label key={f.key}>
                  <span className="form-label">{f.label}</span>
                  <input
                    className="form-field"
                    name={f.key}
                    defaultValue={f.value ?? ""}
                    required
                    type={f.key === "price" ? "number" : "text"}
                    min={f.key === "price" ? 0 : undefined}
                    step={f.key === "price" ? "0.01" : undefined}
                  />
                </label>
              ))}
            </div>
            <label className="block">
              <span className="form-label">Category</span>
              <select
                name="category"
                className="form-field"
                defaultValue={edit?.category_slug ?? "sofas"}
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="form-label">Secure image URL</span>
              <input
                className="form-field"
                name="image"
                required
                defaultValue={edit?.image_url ?? ""}
              />
            </label>
            <label className="block">
              <span className="form-label">Description</span>
              <textarea
                className="form-field"
                name="description"
                rows={3}
                defaultValue={edit?.description ?? ""}
              />
            </label>
            <div className="flex gap-6 text-xs">
              <label>
                <input
                  type="checkbox"
                  name="published"
                  defaultChecked={edit?.published ?? true}
                  className="mr-2"
                />
                Published
              </label>
              <label>
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={edit?.featured ?? false}
                  className="mr-2"
                />
                Featured
              </label>
            </div>
            <p className="text-xs text-muted-foreground">
              New products start at zero stock. Record stock changes in Inventory.
            </p>
            <Button variant="editorial" disabled={busy}>
              {busy ? "Saving…" : "Save product"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!stockId}
        onOpenChange={(open) => {
          if (!open) setStockId(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record stock adjustment</DialogTitle>
          </DialogHeader>
          <form onSubmit={stockSubmit} className="space-y-5">
            <label className="block">
              <span className="form-label">Quantity change (use minus to remove)</span>
              <input
                name="change"
                type="number"
                required
                className="form-field"
                min={-10000}
                max={10000}
              />
            </label>
            <label className="block">
              <span className="form-label">Reason</span>
              <textarea name="reason" required maxLength={500} className="form-field" />
            </label>
            <Button variant="editorial" disabled={busy}>
              Record adjustment
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive this product?</AlertDialogTitle>
            <AlertDialogDescription>
              The product will be hidden from the store. Its record and inventory history will be
              kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deleteId) return;
                try {
                  await archive({ data: { id: deleteId } });
                  setDeleteId(null);
                  toast.success("Product archived");
                  await refresh();
                } catch {
                  toast.error("Product could not be archived");
                }
              }}
            >
              Archive product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
