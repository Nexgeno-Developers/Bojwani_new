import { Fragment } from "react";
import Script from "next/script";
import { getSiteContent, lines } from "@/lib/content";
import { structuredData } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

type Css = React.CSSProperties;
const cssUrl = (u: string) => (u ? `url("${u.replace(/["\\\n\r]/g, "")}")` : "none");
const on = (v?: string) => v === "1" || v === "true";
const json = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
/** Wide screens end the italic lines with "..." ("Generations." -> "Generations..."). */
const dots = (t: string) => t.replace(/[.…\s]+$/, "") + "...";

/** Running letter number (--k) shared by the pieces of one animated heading. */
type Counter = { k: number };

/** Splits text into words and letters so each letter can rise in on its own (".wd" / ".lt" in site.css). */
function letters(text: string, c: Counter) {
  const words = text.split(/\s+/).filter(Boolean);
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="wd">
        {Array.from(w).map((ch, j) => (
          <span className="lt" key={j} style={{ "--k": c.k++ } as Css}>{ch}</span>
        ))}
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

/** The animated logo: the "B", the line under it, then the letters B-H-O-J-W-A-N-I (masks in /public/brand). */
const LOGO_PARTS: { cls: string; left: number; top: number; width: number; height: number; file: string; i?: number }[] = [
  { cls: "lp lb", left: 37.188, top: 0, width: 25.938, height: 66.572, file: "logo-b.png" },
  { cls: "lp ll", left: 0, top: 66.572, width: 100, height: 3.683, file: "logo-line.png" },
  ...[
    [0.156, 10.0], [13.594, 10.312], [27.5, 11.719], [41.25, 6.094],
    [50.469, 16.25], [67.656, 11.406], [82.031, 10.938], [97.188, 2.656],
  ].map(([left, width], i) => ({ cls: "lp lt", left, top: 70.255, width, height: 29.745, file: `logo-l${i}.png`, i })),
];

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="1.6"><path d="M2 8h11M9 4l4 4-4 4" /></svg>
);

const BackBar = () => (
  <div className="hbar solid nologo">
    <a className="back" href="#home" aria-label="Back">
      <svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M10.5 2.5L5 8l5.5 5.5" /></svg>
    </a>
  </div>
);

export default async function SitePage() {
  const { settings: s, ethos, homes, upcoming, documents } = await getSiteContent();

  const Ai = ({ className = "" }: { className?: string }) =>
    s.artist_label ? <span className={`ai ${className}`.trim()} aria-hidden="true">{s.artist_label}</span> : null;

  const PageTitle = ({ children }: { children: React.ReactNode }) => (
    <>
      <div className="sh-head" style={{ justifyContent: "center", textAlign: "center" }}><h2 style={{ margin: "0 auto" }}>{children}</h2></div>
      <div className="goldrule" />
    </>
  );

  const address = lines(s.office_address);
  const wall = lines(s.office_wall_text);
  const officeWords = s.office_title.trim().split(/\s+/);
  const docs = documents
    .map((d) => ({ title: d.title, subtitle: d.subtitle, pdf: d.pdf, pages: lines(d.pages) }))
    .filter((d) => d.pages.length);
  const volume = Math.min(100, Math.max(0, Number(s.music_volume) || 0)) / 100;
  const music = on(s.music_enabled) && s.music_file;

  const vars = `:root{--img-0:${cssUrl(s.bg_beige)};--img-1:${cssUrl(s.bg_ivory)};--img-2:${cssUrl(s.landing_image)};--img-5:${cssUrl(s.office_image)};--img-6:${cssUrl(s.home_image)}}`;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: vars }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(s) }} />

      <div className="phone">
        {/* ---------- first screen ---------- */}
        <section className="screen" id="landing" aria-label={s.site_title}>
          <div className="bg" role="img" aria-label={s.landing_image_alt} />
          <div className="veil" />
          <Ai />
          <a className="brand" href="#landing" aria-label="Bhojwani — replay">
            <span className="logo-anim" id="logoAnim" role="img" aria-label="Bhojwani">
              {LOGO_PARTS.map((p) => (
                <span
                  key={p.file}
                  className={p.cls}
                  style={{
                    left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%`, height: `${p.height}%`,
                    WebkitMaskImage: `url(/brand/${p.file})`, maskImage: `url(/brand/${p.file})`,
                    ...(p.i !== undefined ? { "--i": p.i } : {}),
                  } as Css}
                />
              ))}
            </span>
          </a>
          <div className="dkpic dk-only" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.landing_image} alt="" />
          </div>
          {(() => {
            const c: Counter = { k: 1 };
            return (
              <a className="dkx dk-only" href="#home" aria-label={`${s.landing_line1} ${s.landing_line2}`}>
                <span className="dkh" aria-hidden="true">
                  {letters(s.landing_line1, c)}
                  <br />
                  <em>{letters(dots(s.landing_line2), c)}</em>
                </span>
                <span className="dkx-arr" aria-hidden="true"><Arrow /></span>
              </a>
            );
          })()}
          <a className="enter" href="#home">
            <span className="t"><b>{s.landing_line1}<br />{s.landing_line2}</b></span>
            <span className="arr" aria-hidden="true"><Arrow /></span>
          </a>
        </section>

        {/* ---------- home: heading, then one page per section ---------- */}
        <section className="screen" id="home" hidden aria-label="Home">
          <div className="hbg" aria-hidden="true"><i id="hbgImg" /><Ai /></div>
          <div className="hc">
            <div className="hbar" id="hbar">
              <a className="brand2" href="#landing" aria-label="Bhojwani, go to first page"><span className="logo" /></a>
            </div>
            <div className="intro">
              <h1 className="rise-in" style={{ "--d": ".45s" } as Css}>{s.home_heading} <em>{s.home_heading_em}</em></h1>
              {(() => {
                const c: Counter = { k: 1 };
                return (
                  <h1 className="dkh dk-only" aria-hidden="true">
                    {letters(s.home_heading, c)}
                    <br />
                    <em>{letters(dots(s.home_heading_em), c)}</em>
                  </h1>
                );
              })()}
            </div>
            <div className="sheet">
              {on(s.show_ethos) && (
                <div className="pg0">
                  <PageTitle>{s.ethos_title}</PageTitle>
                  <ul className="hl" id="hlList">
                    {ethos.map((e, i) => (
                      <li key={e.id} className={e.hideOnDesktop ? "dk-hide" : undefined} style={{ "--i": i } as Css}>
                        <span className="ic" aria-hidden="true" />
                        <div>
                          <h3 aria-label={e.title}><span aria-hidden="true">{letters(e.title, { k: 1 })}</span></h3>
                          <p>{e.text}</p>
                        </div>
                        <i className="ln" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {on(s.show_legacy) && (
                <section className="legacy pg" aria-label={s.legacy_title}>
                  <PageTitle>{s.legacy_title}</PageTitle>
                  <h2 className="lgh" aria-label={s.legacy_heading}><span aria-hidden="true">{letters(s.legacy_heading, { k: 1 })}</span></h2>
                  <div className="lg-rule" />
                  {s.legacy_body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p, i) => (
                    <p className="pre" key={i}>{p}</p>
                  ))}
                </section>
              )}

              {on(s.show_completed) && (
                <section className="proj pg" aria-label={s.completed_title}>
                  <PageTitle>{s.completed_title}</PageTitle>
                  <div className="rail" id="rail">
                    {homes.map((h) => (
                      <figure className="pc" key={h.id}>
                        <div className="ph">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={h.image} alt={h.name} loading="lazy" />
                          <Ai />
                        </div>
                        <figcaption><b>{h.name}</b>{h.location && <em>{h.location}</em>}</figcaption>
                      </figure>
                    ))}
                  </div>
                  {s.completed_swipe && <p className="swipe">{s.completed_swipe}</p>}
                </section>
              )}

              {on(s.show_upcoming) && (
                <section className="pg soonpg" aria-label={s.upcoming_title}>
                  <PageTitle>{s.upcoming_title}</PageTitle>
                  <ul className="up">
                    {upcoming.map((u) => {
                      const body = (
                        <>
                          <div className="lh"><h3>{u.name}</h3></div>
                          <p>{u.text}</p>
                        </>
                      );
                      return (
                        <li className="pre" key={u.id}>
                          {u.opensProject ? <button type="button" className="upbtn" data-sketch="" aria-haspopup="dialog">{body}</button> : body}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {on(s.show_office) && (
                <section className="office pg" aria-label="Office">
                  <div className="mrb" aria-hidden="true" />
                  <Ai className="ai-of" />
                  <div className="ofdk dk-only">
                    <div className="ofdk-title"><h2>{s.office_title}</h2><div className="goldrule" /></div>
                    <div className="ofdk-txt">
                      {(() => {
                        const c: Counter = { k: 1 };
                        const head = officeWords.slice(0, -1).join(" ");
                        const tail = officeWords[officeWords.length - 1] || "";
                        return (
                          <h2 className="dkh" aria-label={s.office_title}>
                            <span aria-hidden="true">
                              {head && <>{letters(head, c)}<br /></>}
                              <em>{letters(`${tail}.`, c)}</em>
                            </span>
                          </h2>
                        );
                      })()}
                      <address className="ofdk-ad">
                        {address.map((l, i) => <span key={i} style={{ "--j": i } as Css}>{l}</span>)}
                      </address>
                      {s.office_email && (
                        <>
                          <p className="ofdk-lbl" style={{ "--j": address.length } as Css}>{s.office_email_label}</p>
                          <a className="ofdk-mail" style={{ "--j": address.length + 1 } as Css} href={`mailto:${s.office_email}`}>{s.office_email}</a>
                        </>
                      )}
                    </div>
                    <div className="dkpic" aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.office_image} alt="" />
                      <Ai />
                    </div>
                  </div>
                  <PageTitle>{s.office_title}</PageTitle>
                  <figure className="ofpic" aria-label={s.office_image_alt}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.office_image} alt={s.office_image_alt} />
                    <Ai />
                    {(() => {
                      const c: Counter = { k: 1 };
                      return (
                        <figcaption className="ofwall" aria-label={[wall.join(" "), s.office_email].filter(Boolean).join(". ")}>
                          <span aria-hidden="true">
                            {wall.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{letters(l, c)}</Fragment>)}
                          </span>
                          <span aria-hidden="true">{letters(s.office_email, ((c.k += 4), c))}</span>
                        </figcaption>
                      );
                    })()}
                  </figure>
                  <div className="ofcard">
                    <address>{address.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{l}</Fragment>)}</address>
                    {s.office_email && (
                      <>
                        <p className="of-lbl">{s.office_email_label}</p>
                        <a className="of-mail" href={`mailto:${s.office_email}`}>{s.office_email}</a>
                      </>
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </section>

        {/* ---------- documents ---------- */}
        <section className="screen" id="docs" hidden aria-label={s.documents_label}>
          <BackBar />
          <div className="wrapA">
            <div className="doccards">
              {docs.map((d, i) => (
                <button type="button" className="doccard thumb" data-doc={i} aria-label={`Open ${d.title || `document ${i + 1}`}`} key={i}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.pages[0]} alt="" />
                  <span className="go" aria-hidden="true">›</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- approvals ---------- */}
        <section className="screen" id="approvals" hidden aria-label={s.approvals_title}>
          <BackBar />
          <div className="wrapA">
            <div className="goldrule" style={{ width: 56, margin: "8px 0 0" }} />
            <h1>{s.approvals_title}</h1>
            <p>{s.approvals_text}</p>
          </div>
        </section>

        {/* ---------- project popup (sketch) ---------- */}
        <div className="cm" id="sketch" role="dialog" aria-modal="true" aria-labelledby="skT" hidden>
          <div className="card">
            <button className="x" type="button" id="skX" aria-label="Close">×</button>
            <div id="skStep1">
              <h2 id="skT">{s.project_region}</h2>
              <div className="gr" />
              <button type="button" className="locbtn" id="lpBtn"><span><b className="bul" aria-hidden="true" />{s.project_area}</span><i aria-hidden="true">›</i></button>
            </div>
            <div id="skStep2" hidden>
              <h2>{s.project_area}</h2>
              <div className="gr" />
              {(() => {
                const c: Counter = { k: 1 };
                return (
                  <p className="dkh dk-only skdk" aria-hidden="true">
                    {s.project_line1 && <span className="ln1">{letters(s.project_line1, c)}</span>}
                    {s.project_line2 && <span className="ln1">{letters(s.project_line2, c)}</span>}
                    {s.project_line3 && <em className="ln1">{letters(s.project_line3, c)}</em>}
                  </p>
                );
              })()}
              <div className="skimg" id="skImg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.project_image} alt={s.project_image_alt} />
                {on(s.show_documents) && docs.length > 0 && (
                  <div className="tg"><a className="tgdot" href="#lp-docs" aria-label={s.documents_label} /></div>
                )}
                <span className="tgname">{s.project_name}</span>
                <Ai />
              </div>
            </div>
          </div>
        </div>

        {/* ---------- document viewer ---------- */}
        <div className="dv" id="docView" role="dialog" aria-modal="true" aria-label="Document" hidden>
          <div className="dvbar"><div /><button className="x" type="button" id="dvX" aria-label="Close">×</button></div>
          <div className="dvpages" id="dvP" />
          <a className="dvpdf" id="dvPdf" target="_blank" rel="noopener">{s.documents_pdf_label}</a>
        </div>
      </div>

      {music && (
        <>
          <audio id="bgm" src={s.music_file} loop preload="auto" data-vol={volume} />
          <button id="snd" type="button" aria-label="Music off" aria-pressed="false" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor" />
              <g className="w" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M15.2 9.2a4 4 0 0 1 0 5.6" /><path d="M17.6 6.9a7.2 7.2 0 0 1 0 10.2" /></g>
              <path className="x" d="M15.5 9.5l5 5m0-5l-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </>
      )}

      <script id="docsData" type="application/json" dangerouslySetInnerHTML={{ __html: json(docs) }} />
      <Script src="/site.js?v=1" strategy="afterInteractive" />
    </>
  );
}
