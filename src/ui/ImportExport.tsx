import React, { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { supabase } from "../lib/supabase";
import { Item } from "../types";

export function ImportExport({ items, onImported }:{ items: Item[]; onImported: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  function exportXlsx() {
    const rows = items.map(i => ({
      Warengruppe: i.warengruppe ?? "", Artikel: i.artikel ?? "", Name: i.name ?? "",
      Ort: i.ort ?? "", Bestand: i.bestand ?? 0, Einheit: i.einheit ?? "",
      Barcode: i.barcode ?? "", Mindestbestand: i.mindestbestand ?? 0,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Artikel");
    XLSX.writeFile(wb, "artikel.xlsx");
  }

  async function importXlsx(f: File) {
    setBusy(true);
    try {
      const data = await f.arrayBuffer();
      const wb = XLSX.read(data);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(ws);
      const mapped = rows.map(r => ({
        warengruppe: String(r.Warengruppe ?? ""),
        artikel: String(r.Artikel ?? ""),
        name: String(r.Name ?? ""),
        ort: String(r.Ort ?? ""),
        bestand: Number(r.Bestand ?? 0),
        einheit: String(r.Einheit ?? ""),
        barcode: String(r.Barcode ?? ""),
        mindestbestand: Number(r.Mindestbestand ?? 0),
      }));
      const { error } = await supabase.from("items").upsert(mapped, { onConflict: "artikel" });
      if (error) throw error;
      alert(`Import abgeschlossen: ${mapped.length} Zeilen.`);
      onImported();
    } catch (e:any) {
      alert("Import-Fehler: " + (e?.message ?? String(e)));
    } finally { setBusy(false); }
  }

  return (
    <div className="card space-y-3">
      <h3 className="text-lg font-semibold">Import & Export</h3>
      <div className="flex gap-2 flex-wrap">
        <button className="btn" onClick={exportXlsx}>Export als Excel (.xlsx)</button>
        <button className="btn-ghost" onClick={()=>fileRef.current?.click()}>Excel importieren</button>
        <input ref={fileRef} type="file" accept=".xlsx" className="hidden"
               onChange={(e)=> e.target.files && importXlsx(e.target.files[0])}/>
      </div>
      {busy && <p>Import läuft…</p>}
      <p className="text-sm text-slate-600">Erwartete Spalten: <i>Warengruppe, Artikel, Name, Ort, Bestand, Einheit, Barcode, Mindestbestand</i></p>
    </div>
  );
}
