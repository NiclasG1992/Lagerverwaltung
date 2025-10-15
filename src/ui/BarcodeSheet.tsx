import React, { useState } from "react";
import { Item } from "../types";
import { Barcode } from "./Barcode";

export function BarcodeSheet({ items }:{ items: Item[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const selectedItems = items.filter(i => selected.includes(i.id)).filter(i => (i.barcode ?? "").trim().length>0);

  function toggle(id: string) { setSelected(s => s.includes(id) ? s.filter(x=>x!==id) : [...s, id]); }
  function print() { window.print(); }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button className="btn-ghost" onClick={()=>setSelected(items.map(i=>i.id))}>Alle auswählen</button>
        <button className="btn-ghost" onClick={()=>setSelected([])}>Auswahl leeren</button>
        <button className="btn" onClick={print}>Ausgewählte drucken</button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map(i => (
          <label key={i.id} className="card flex gap-3 items-center">
            <input type="checkbox" checked={selected.includes(i.id)} onChange={()=>toggle(i.id)} />
            <div>
              <div className="font-medium">{i.name}</div>
              <div className="text-sm text-slate-600">{i.artikel} · {i.ort}</div>
              <div className="text-xs text-slate-500">Barcode: {(i.barcode ?? "").trim() || "—"}</div>
            </div>
          </label>
        ))}
      </div>

      <div className="print:block hidden">
        <div className="grid grid-cols-2 gap-6 p-6">
          {selectedItems.map(i => (
            <div key={i.id} className="flex flex-col items-center justify-center">
              <div className="text-sm font-medium">{i.name}</div>
              <Barcode value={(i.barcode ?? "").trim()} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
