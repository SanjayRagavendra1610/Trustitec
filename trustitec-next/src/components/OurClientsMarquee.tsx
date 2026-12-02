import type { ClientLogo } from "@/lib/db";

export default function OurClientsMarquee({ logos }: { logos: ClientLogo[] }) {
  if (!logos.length) return null;

  // Ensure smooth seamless scrolling even when only 1-4 logos exist
  const baseGroup: ClientLogo[] = [];
  while (baseGroup.length < Math.max(6, logos.length)) {
    baseGroup.push(...logos);
  }

  return (
    <section className="tt-clients-section section-padding tt-section-alt" id="our-clients">
      <div className="container">
        <div className="tt-clients-header-row">
          <div className="tt-clients-header-left">
            <div className="tt-clients-eyebrow">
              <span className="tt-clients-eyebrow-line" />
              <span>TRUSTED BY &middot; OUR CLIENTS</span>
            </div>
            <h2 className="tt-clients-heading">
              BRANDS &amp; ORGANIZATIONS WE&apos;VE{" "}
              <span className="tt-clients-heading-accent">WORKED WITH.</span>
            </h2>
          </div>
          <p className="tt-clients-header-desc">
            Global mortgage lenders, title companies, enterprises and growing businesses across the
            USA, India and beyond.
          </p>
        </div>
      </div>

      <div className="tt-clients-marquee" aria-label="Our Client Companies">
        <div className="tt-clients-track">
          <div className="tt-clients-group">
            {baseGroup.map((logo, idx) => (
              <div className="tt-client-logo-card" key={`g1-${logo.id}-${idx}`} title={logo.name}>
                <img src={logo.logo_url} alt={logo.name} loading="lazy" />
              </div>
            ))}
          </div>
          <div className="tt-clients-group" aria-hidden="true">
            {baseGroup.map((logo, idx) => (
              <div className="tt-client-logo-card" key={`g2-${logo.id}-${idx}`}>
                <img src={logo.logo_url} alt="" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
