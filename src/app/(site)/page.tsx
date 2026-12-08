import { Fragment } from "react";
import Script from "next/script";
import { getSiteContent } from "@/lib/content";
import { structuredData } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

const cssUrl = (u: string) => `url("${u.replace(/["\\\n\r]/g, "")}")`;
const on = (v?: string) => v === "1" || v === "true";

/** Section ids used by the design (site.css / site.js) for each navigation target stored in the admin. */
const SECTION_ID: Record<string, string> = {
  residences: "res",
  highlights: "t1",
  location: "loc",
  amenities: "amen",
  legacy: "leg",
  legal: "legal",
};
const href = (target: string) => `#${SECTION_ID[target] ?? target}`;

/** Renders "a.b.c" as a.<wbr>b.c like the original RERA link (break points after all but the last dot). */
function wbrDots(text: string) {
  const parts = text.split(".");
  return parts.map((p, i) => (
    <Fragment key={i}>
      {p}
      {i < parts.length - 1 && "."}
      {i < parts.length - 2 && <wbr />}
    </Fragment>
  ));
}

/** A heading whose words rise one after another (".w > span" in site.css). */
/** Split a short name into two balanced lines (phones show each part on its own line). */
function twoLines(name: string): [string, string] {
  const w = name.trim().split(/\s+/);
  if (w.length < 2) return [name.trim(), ""];
  let best = 1, diff = Infinity;
  for (let i = 1; i < w.length; i++) {
    const d = Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length);
    if (d < diff) { diff = d; best = i; }
  }
  return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
}

function Words({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w">
            <span style={{ "--i": i } as React.CSSProperties}>{w}</span>
          </span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}

export default async function HomePage() {
  const { settings: s, nav, slides, highlights, amenities, legal } = await getSiteContent();

  const visible: Record<string, boolean> = {
    residences: on(s.show_residences),
    highlights: on(s.show_highlights),
    location: on(s.show_location),
    amenities: on(s.show_amenities),
    legacy: on(s.show_legacy),
    legal: on(s.show_legal),
  };
  const navOk = (t: string) => visible[t] !== false;
  const menu = nav.filter((n) => n.showInNav && navOk(n.target));
  const index = nav.filter((n) => n.showInIndex && navOk(n.target));

  const rootVars = `:root{--i-hero:${cssUrl(s.hero_image)};--i-exp:${cssUrl(s.experience_image)};--i-amen:${cssUrl(s.amenities_image)};--i-leg:${cssUrl(s.legacy_image)}}${s.hero_mobile_image ? `@media (max-width:767px){:root{--i-hero:${cssUrl(s.hero_mobile_image)}}}` : ""}`;
  const legacyParas = (s.legacy_body || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const ai = s.artist_impression_label;
  const heroChars = [...(s.hero_title || "")];
  const menuLinks = (
    <>
      <a href="#top">{s.nav_home_label}</a>
      {menu.map((n) => (
        <a key={n.id} href={href(n.target)}>{n.label}</a>
      ))}
    </>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: rootVars }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(s) }} />

      <header id="hd">
        <a className="logo" href="#top">{s.logo_text}</a>
        <nav aria-label="Sections">{menuLinks}</nav>
        <button className="mbtn" type="button" data-open-dialog="menuDlg" aria-label="Open menu"><i></i><i></i><i></i></button>
      </header>
      <dialog id="menuDlg" className="menu-dlg" aria-label="Menu">
        <div className="md-top">
          <span className="md-logo">{s.logo_text}</span>
          <button className="md-x" type="button" data-close-dialog="" aria-label="Close menu"></button>
        </div>
        <nav className="md-nav">{menuLinks}</nav>
      </dialog>

      <section id="top" aria-label={s.hero_title}>
        <div className="img" id="himg"></div>
        <div className="sh"></div>
        <span className="tag">{ai}</span>
        <a className="hero-rera hbtn" href="#exp">
          {s.hero_button} <span aria-hidden="true">{"→"}</span>
        </a>
        <div className="ht" id="ht">
          <h1 aria-label={s.hero_title}>
            {heroChars.map((c, i) => (
              <span key={i} aria-hidden="true" className={c === " " ? "ch sp" : "ch"} style={{ "--i": i } as React.CSSProperties}>
                {c === " " ? " " : c}
              </span>
            ))}
          </h1>
          <div className="loc up" style={{ "--d": "2.4s" } as React.CSSProperties}>{s.hero_eyebrow}</div>
          <div className="sub gt up" style={{ "--d": "2.7s" } as React.CSSProperties}>{s.hero_sub}</div>
        </div>
      </section>

      <section id="exp" className="obs" aria-label="Experience">
        <div className="in2">
          <div className="ex-btns">
            <button type="button" className="hero-rera" data-open-dialog="reraModal">{s.rera_button_label}</button>
            {visible.legal && <a href="#legal" className="hero-rera">{s.legal_button_label}</a>}
          </div>
          <ol className="ex-list">
            {index.map((n, i) => (
              <li key={n.id} style={{ "--i": i } as React.CSSProperties}>
                <a href={href(n.target)}>
                  <span className="ex-n">{n.number}</span>
                  <span className="ex-t">{n.label}</span>
                  <span className="ex-a" aria-hidden="true">{"→"}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {visible.residences && (
        <section id="res">
          <div className="hdr"><h2 id="rh">{s.residences_heading}</h2></div>
          <div className="cards" id="cards" data-cur="View">
            {slides.map((sl) => (
              <div className="card" key={sl.id} role="img" aria-label={sl.alt}>
                <i
                  data-par="-.1"
                  style={{
                    "--bg": cssUrl(sl.image),
                    ...(sl.mobileImage ? { "--bg-m": cssUrl(sl.mobileImage) } : {}),
                    ...(sl.position ? { "--pos": sl.position } : {}),
                  } as React.CSSProperties}
                ></i>
                <div className="dm"></div>
                <span className="tag">{ai}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {visible.highlights && (
        <section id="t1" className="obs">
          <div className="t1s">
            <div className="pill up">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M7.5 12.5l3 3 6-6.5" /></svg>
              {s.highlights_seal}
            </div>
            <ul className="bento">
              {highlights.map((h, i) => (
                <li className="fc" key={h.id} style={{ "--i": i } as React.CSSProperties}>
                  <span className="fn">{String(i + 1).padStart(2, "0")}</span>
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: h.icon }} />
                  <b>{h.title}</b>
                  <span className="fd">{h.subtitle}</span>
                </li>
              ))}
            </ul>
            <div className="t1bar"><i></i></div>
          </div>
        </section>
      )}

      {visible.location && (
        <section
          id="loc"
          className="obs"
          aria-label="Location"
          data-embed={s.location_embed_url}
          data-title={s.location_big_title}
          data-pin={s.location_pin_label}
          data-pin-sub={s.location_pin_sub}
          data-map-url={s.location_map_url}
        >
          <div className="gl-grid">
            <div className="gl-text">
              <h2>{s.location_heading}</h2>
              <p className="gl-addr">
                <a href={s.location_map_url} target="_blank" rel="noopener" dangerouslySetInnerHTML={{ __html: s.location_address }} />
              </p>
              <p className="gl-para">{s.location_para}</p>
              <a className="dir-btn" href={s.location_map_url} target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
                {s.location_directions_label}
                <span aria-hidden="true">{"→"}</span>
              </a>
            </div>
            <figure className="gl-map">
              <a href={s.location_map_url} target="_blank" rel="noopener" aria-label="Open in Google Maps">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.location_map_image} alt={s.location_map_alt} />
              </a>
              {s.location_map_caption && <figcaption>{s.location_map_caption}</figcaption>}
            </figure>
          </div>
        </section>
      )}

      {visible.amenities && (
        <section id="amen" className="obs" aria-label="Amenities">
          <div className="panel" id="panel">
            <div className="bg" data-par="-.14"></div>
            <div className="c">
              <h2 className="gh"><Words text={s.amenities_title} /></h2>
              <ul className="amg">
                {amenities.map((a, i) => (
                  <li className="am" key={a.id} style={{ "--i": i } as React.CSSProperties}>
                    <span className="ring">
                      <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: a.icon }} />
                    </span>
                    <span className="nm">
                      {(() => {
                        const [l1, l2] = twoLines(a.name);
                        return (
                          <>
                            <span className="nl">{l1}</span>
                            {l2 && <> <span className="nl">{l2}</span></>}
                          </>
                        );
                      })()}
                    </span>
                  </li>
                ))}
              </ul>
              {s.amenities_more && <p className="more2 up" style={{ "--d": ".8s" } as React.CSSProperties}>{s.amenities_more}</p>}
            </div>
            <span className="tag">{ai}</span>
          </div>
        </section>
      )}

      {visible.legacy && (
        <section id="leg" className="obs">
          <div className="legs">
            <div className="bg2"></div>
            <div className="c">
              <div className="lg-l">
                <div className="numrow">
                  <div className="big gt" id="bigy">
                    <span id="yr">{s.legacy_number}</span>
                    {s.legacy_number_suffix && <sup>{s.legacy_number_suffix}</sup>}
                  </div>
                  <div className="yrs up">{s.legacy_number_label}</div>
                </div>
                <h2><Words text={s.legacy_title} /></h2>
              </div>
              <div className="lgcard">
                {legacyParas.map((p, i) => (
                  <p key={i} className="up" style={{ "--d": `${0.3 + i * 0.15}s` } as React.CSSProperties}>{p}</p>
                ))}
              </div>
            </div>
            <div className="rail"><i></i></div>
            <div className="ring"></div>
            <div className="spot"></div>
            <div className="lgrid"></div>
          </div>
        </section>
      )}

      <section id="legal" className="obs">
        {visible.legal && (
          <>
            <div className="legal-intro">
              <h2><Words text={s.legal_heading} /></h2>
              <p className="up" style={{ "--d": ".3s" } as React.CSSProperties}>{s.legal_intro}</p>
            </div>
            <div className="legal-list">
              {legal.map((sec) => {
                let n = 0;
                return (
                  <details key={sec.id}>
                    <summary>
                      {sec.title}
                      <span className="legal-toggle"></span>
                    </summary>
                    {sec.paragraphs.map((p) => {
                      if (p.kind === "heading") {
                        n = 0;
                        return <p key={p.id} className="legal-h" dangerouslySetInnerHTML={{ __html: p.content }} />;
                      }
                      if (p.kind === "numbered") {
                        n += 1;
                        return <p key={p.id} dangerouslySetInnerHTML={{ __html: `<span class="legal-num">${n}.</span> ${p.content}` }} />;
                      }
                      return <p key={p.id} dangerouslySetInnerHTML={{ __html: p.content }} />;
                    })}
                  </details>
                );
              })}
            </div>
          </>
        )}
        <div className="g-contact-row">
          <button type="button" className="hero-rera g-contact-btn" data-open-dialog="contactDlg">{s.contact_button_label}</button>
        </div>
        <footer className="g-foot">
          <div className="footer-top"><span>{s.footer_address}</span></div>
          <div className="footer-rera">{s.footer_rera}</div>
        </footer>
      </section>

      <dialog id="contactDlg" className="contact-dlg" aria-label={s.contact_title}>
        <div className="cd-in">
          <button type="button" className="cd-close" aria-label="Close" data-close-dialog="">{"×"}</button>
          <h3>{s.contact_title}</h3>
          <span className="cd-rule" aria-hidden="true"></span>
          <p dangerouslySetInnerHTML={{ __html: s.contact_text }} />
        </div>
      </dialog>

      <dialog id="reraModal" className="rera-modal" aria-label={s.rera_number}>
        <div className="rera-modal-inner">
          <button type="button" className="rera-close" data-close-dialog="" aria-label="Close">{"×"}</button>
          <p className="rera-number">{s.rera_number}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="rera-qr" src={s.rera_qr_image} alt={s.rera_qr_alt} />
          <p className="rera-note">
            {s.rera_note_before}{" "}
            <a href={s.rera_url} target="_blank" rel="noopener">{wbrDots(s.rera_link_label)}</a>{" "}
            {s.rera_note_after}
          </p>
        </div>
      </dialog>

      <Script src="/site.js?v=10" strategy="afterInteractive" />
    </>
  );
}
