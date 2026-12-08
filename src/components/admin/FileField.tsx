"use client";

import { useRef, useState, useTransition } from "react";
import { uploadMediaAction } from "@/lib/actions";

interface Props {
  name?: string;
  value: string;
  /** What the file picker accepts, e.g. "application/pdf" */
  accept?: string;
  onChange?: (url: string) => void;
}

/** A single uploaded file that is not a picture (PDF document, MP3 music). */
export default function FileField({ name, value, accept = "application/pdf", onChange }: Props) {
  const [url, setUrl] = useState(value);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (u: string) => {
    setUrl(u);
    onChange?.(u);
  };

  const upload = (f: File) => {
    const fd = new FormData();
    fd.append("file", f);
    setErr("");
    start(async () => {
      const r = await uploadMediaAction(fd);
      if (r.ok && r.url) set(r.url);
      else setErr(r.message);
    });
  };

  return (
    <div className="img-field">
      {name && <input type="hidden" name={name} value={url} />}
      <div className="img-actions">
        <input className="mono" value={url} onChange={(e) => set(e.target.value)} placeholder="/uploads/file" />
        <div className="row">
          <button type="button" className="btn small" disabled={pending} onClick={() => fileRef.current?.click()}>
            {pending ? "Uploading…" : "Upload new"}
          </button>
          {url && <a className="btn small ghost" href={url} target="_blank" rel="noopener">Open ↗</a>}
          {url && <button type="button" className="btn small ghost" onClick={() => set("")}>Clear</button>}
        </div>
        {err && <div className="alert err tiny">{err}</div>}
        <input
          ref={fileRef}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
