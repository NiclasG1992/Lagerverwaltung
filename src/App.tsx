import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
import { Item } from "./types";
import { ItemEditor } from "./ui/ItemEditor";
import { ImportExport } from "./ui/ImportExport";
import { BarcodeSheet } from "./ui/BarcodeSheet";
import { Bestellliste } from "./ui/Bestellliste";
import { Scanner } from "./ui/Scanner";

type Tab = "artikel" | "scanner" | "import" | "etiketten" | "bestellliste" | "konto";

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [tab, setTab] = useState<Tab>("artikel");
  const [items, setItems] = useState<Item[]>([]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Item | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, s) => setSession(s));
    return () => sub?.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) loadItems(); }, [session]);

  async function loadItems() {
    const { data, error } = await supabase.from("items").select("*").order("name", { ascending: true });
    if (error) alert(error.message); else setItems((data || []) as Item[]);
  }

  async function addEmpty() {
    const { data, error } = await supabase.from("items").insert({
      warengruppe: "", artikel: "", name: "Neuer Artikel", ort: "", bestand: 0,
      einheit: "", barcode: "", mindestbestand: 0,
    }).select().single();
    if (error) return alert(error.message);
    setItems(prev => [data as Item, ...prev]);
  }

  const filtered = useMemo(() => {
    if (!query) return items;
    const q = query.toLowerCase();
    return items.filter(i =>
      [i.warengruppe, i.artikel, i.name, i.ort, i.einheit, i.barcode]
        .filter(Boolean)
        .some(v => String(v).toLowerCase().includes(q))
    );
  }, [items, query]);

  if (!session) return <AuthScreen />;

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">📦 Lagerverwaltung</h1>
        <nav className="flex gap-2">
          <TabBtn id="artikel" tab={tab} setTab={setTab}>Artikel</TabBtn>
          <TabBtn id="scanner" tab={tab} setTab={setTab}>Scanner</TabBtn>
          <TabBtn id="import" tab={tab} setTab={setTab}>Import/Export</TabBtn>
          <TabBtn id="etiketten" tab={tab} setTab={setTab}>Barcodes drucken</TabBtn>
          <TabBtn id="bestellliste" tab={tab} setTab={setTab}>Bestellliste</TabBtn>
          <TabBtn id="konto" tab={tab} setTab={setTab}>Konto</TabBtn>
        </nav>
      </header>

      {tab === "artikel" && (
        <section className="space-y-3">
          <div className="card flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <input className="input w-full md:w-80" placeholder="Suche nach Name, Barcode, Ort..."
                   value={query} onChange={(e) => setQuery(e.target.value)} />
            <div className="flex gap-2">
              <button className="btn" onClick={addEmpty}>Neuer Artikel</button>
              <button className="btn-ghost" onClick={loadItems}>Aktualisieren</button>
            </div>
          </div>

          <div className="card overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="p-2">Warengruppe</th>
                  <th className="p-2">Artikel</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Ort</th>
                  <th className="p-2">Bestand</th>
                  <th className="p-2">Einheit</th>
                  <th className="p-2">Barcode</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(it => (
                  <tr key={it.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-2">{it.warengruppe}</td>
                    <td className="p-2">{it.artikel}</td>
                    <td className="p-2">{it.name}</td>
                    <td className="p-2">{it.ort}</td>
                    <td className="p-2">{it.bestand}</td>
                    <td className="p-2">{it.einheit}</td>
                    <td className="p-2">{it.barcode}</td>
                    <td className="p-2"><button className="btn-ghost" onClick={()=>setEditing(it)}>Bearbeiten</button></td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td className="p-4 text-slate-500" colSpan={8}>Keine Artikel gefunden.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "scanner" && (
        <section className="card">
          <Scanner onCode={(code) => {
            const match = items.find(i => i.barcode === code);
            if (match) alert(`Gefunden: ${match.name} (Bestand: ${match.bestand ?? 0})`);
            else alert(`Kein Artikel mit Barcode ${code} gefunden.`);
          }}/>
        </section>
      )}

      {tab === "import" && (
        <section className="grid md:grid-cols-2 gap-4">
          <ImportExport items={items} onImported={loadItems}/>
        </section>
      )}

      {tab === "etiketten" && (
        <section className="card">
          <BarcodeSheet items={items}/>
        </section>
      )}

      {tab === "bestellliste" && (
        <section className="card">
          <Bestellliste items={items}/>
        </section>
      )}

      {tab === "konto" && (
        <div className="card flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Konto</h3>
            <p className="text-slate-600">Angemeldet. Du kannst dich hier abmelden.</p>
          </div>
          <button className="btn" onClick={()=>supabase.auth.signOut()}>Abmelden</button>
        </div>
      )}

      {editing && (
        <ItemEditor
          item={editing}
          onClose={()=>setEditing(null)}
          onSave={(u)=>{ setItems(prev => prev.map(p => p.id === u.id ? u : p)); setEditing(null); }}
          onDeleted={()=>{ if (editing) setItems(prev => prev.filter(p => p.id !== editing.id)); setEditing(null); }}
        />
      )}
    </div>
  );
}

function TabBtn(props:{id:Tab; tab:Tab; setTab:(t:Tab)=>void; children:React.ReactNode}) {
  const active = props.tab === props.id;
  return (
    <button className={active ? "btn" : "btn-ghost"} onClick={()=>props.setTab(props.id)}>
      {props.children}
    </button>
  );
}

function AuthScreen() {
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [mode, setMode] = useState<"login"|"signup">("login");
  async function submit(e:React.FormEvent){ e.preventDefault();
    try {
      if (mode==="login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pw }); if (error) throw error;
      } else {
        const { error: sErr } = await supabase.auth.signUp({ email, password: pw, options:{ emailRedirectTo: window.location.origin }});
        if (sErr) throw sErr;
        const { error: lErr } = await supabase.auth.signInWithPassword({ email, password: pw }); if (lErr) throw lErr;
      }
    } catch (err:any) { alert(err?.message ?? String(err)); console.error(err); }
  }
  return (
    <div className="min-h-[100svh] grid place-items-center p-6">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4">
        <h2 className="text-xl font-semibold">{mode==="login"?"Anmelden":"Konto erstellen"}</h2>
        <div><div className="label">E-Mail</div>
          <input className="input w-full" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
        </div>
        <div><div className="label">Passwort</div>
          <input className="input w-full" type="password" value={pw} onChange={e=>setPw(e.target.value)} required />
        </div>
        <div className="flex gap-2">
          <button className="btn w-full" type="submit">{mode==="login"?"Login":"Konto erstellen"}</button>
          <button type="button" className="btn-ghost w-full" onClick={()=>setMode(mode==="login"?"signup":"login")}>
            {mode==="login"?"Konto erstellen":"Schon ein Konto? Login"}
          </button>
        </div>
      </form>
    </div>
  );
}

