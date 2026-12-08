"use client";

import { useRef, useState, useTransition } from "react";
import { uploadMediaAction } from "@/lib/actions";

interface Props {
  /** Picture addresses, one per line */
  value: string;
  onChange: (value: string) => void;
}

/** An ordered set of pictures (the pages of a document). Stored as one address per line. */
export default function ImagesField({ value, onChange }: Props) {
  const [urls, setUrls] = useState(() => value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean));
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (next: string[]) => {
    setUrls(next);
    onChange(next.join("\n"));
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= urls.length) return;
    const n = [...urls];
    [n[i], n[j]] = [n[j], n[i]];
    set(n);
  };

  const upload = (files: FileList) => {
    // Keep the pages in file-name order (page-1, page-2, … page-10)
    const sorted = Array.from(files).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const fd = new FormData();
    for (const f of sorted) fd.append("file", f);
    setErr("");
    start(async () => {
      const r = await uploadMediaAction(fd);
      if (r.ok && r.urls?.length) set([...urls, ...r.urls]);
      else setErr(r.message);
    });
  };

  return (
    <div className="img-field">
      <div className="pages-grid">
        {urls.length === 0 && <span className="muted tiny">No pages yet.</span>}
        {urls.map((u, i) => (
          <figure className="page-item" key={`${u}-${i}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt={`Page ${i + 1}`} loading="lazy" />
            <figcaption>
              <span className="tiny muted">{i + 1}</span>
              <button type="button" className="btn icon" title="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}>←</button>
              <button type="button" className="btn icon" title="Move later" disabled={i === urls.length - 1} onClick={() => move(i, 1)}>→</button>
              <button type="button" className="btn icon danger" title="Remove page" onClick={() => set(urls.filter((_, j) => j !== i))}>×</button>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="row">
        <button type="button" className="btn small" disabled={pending} onClick={() => fileRef.current?.click()}>
          {pending ? "Uploading…" : "Add page pictures"}
        </button>
      </div>
      {err && <div className="alert err tiny">{err}</div>}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) upload(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
