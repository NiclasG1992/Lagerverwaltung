import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { Item } from "../types";

export function ItemEditor({
  item, onClose, onSave, onDeleted
}: {
  item: Item;
  onClose: () => void;
  onSave: (i: Item) => void;
  onDeleted: () => void;
}) {
  const [form, setForm] = useState<Item>({ ...item });
  function set<K extends keyof Item>(k: K, v: Item[K]) { setForm(f => ({ ...f, [k]: v })); }

  async function save() {
    const { data, error } = await supabase.from("items").update({
      warengruppe: form.warengruppe, artikel: form.artikel, name: form.name,
      ort: form.ort, bestand: form.bestand, einheit: form.einheit,
      barcode: form.barcode, mindestbestand: form.mindestbestand,
    }).eq("id", item.id).select().single();
    if (error) return alert(error.message);
    onSave(data as Item); onClose();
  }

  async function del() {
    if (!confirm("Diesen Artikel wirklich löschen?")) return;
    const { error } = await supabase.from("items").delete().eq("id", item.id);
    if (error) return alert(error.message);
    onDeleted(); onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/30 grid place-items-center p-4 z-50">
      <div className="card w-full max-w-2xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Artikel bearbeiten</h3>
          <button className="btn-ghost" onClick={onClose}>Schließen</button>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Warengruppe" value={form.warengruppe||""} onChange={v=>set("warengruppe", v)} />
          <Field label="Artikelnummer" value={form.artikel||""} onChange={v=>set("artikel", v)} />
          <Field label="Name" value={form.name||""} onChange={v=>set("name", v)} />
          <Field label="Ort" value={form.ort||""} onChange={v=>set("ort", v)} />
          <NumberField label="Bestand" value={form.bestand??0} onChange={v=>set("bestand", v)} />
          <Field label="Einheit" value={form.einheit||""} onChange={v=>set("einheit", v)} />
          <Field label="Barcode" value={form.barcode||""} onChange={v=>set("barcode", v)} />
          <NumberField label="Mindestbestand" value={form.mindestbestand??0} onChange={v=>set("mindestbestand", v)} />
        </div>
        <div className="flex gap-2 justify-end">
          <button className="btn-ghost" onClick={del}>Löschen</button>
          <button className="btn" onClick={save}>Speichern</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }:{label:string;value:string;onChange:(v:string)=>void}) {
  return (<div><div className="label">{label}</div>
    <input className="input w-full" value={value} onChange={e=>onChange(e.target.value)} /></div>);
}
function NumberField({ label, value, onChange }:{label:string;value:number;onChange:(v:number)=>void}) {
  return (<div><div className="label">{label}</div>
    <input className="input w-full" type="number" value={value} onChange={e=>onChange(Number(e.target.value))} /></div>);
}
