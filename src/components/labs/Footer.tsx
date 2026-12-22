import { Link } from "@tanstack/react-router";
import itecLogo from "@/assets/brand/itec.webp";
import { ITEC_SITE_URL, whatsappUrl } from "@/lib/contact-info";
import { DEMOS } from "./demos";
import { LogoMark } from "./Logo";

const serviceLinks = [
  { label: "Analítica de datos y BI", hash: "analitica" },
  { label: "Analista Nocturno e IA privada", hash: "asistentes-ai" },
  { label: "Ingeniería de datos y ETL", hash: "ingenieria" },
  { label: "Modelado predictivo", hash: "predictivo" },
  { label: "Visión por computadora", hash: "vision" },
  { label: "Capacitación y mentoría", hash: "capacitacion" },
];

const linkClass = "hover:underline underline-offset-4";

export function Footer() {
  return (
    <footer className="band-night bg-background text-foreground">
      <div className="mx-auto max-w-[1320px] px-6 py-14">
        {/* Same strip the institutional site uses to tie its brands together */}
        <div className="flex items-center gap-5">
          <a href={ITEC_SITE_URL} target="_blank" rel="noreferrer" aria-label="iTec Río Cuarto">
            <img
              src={itecLogo}
              alt=""
              width={72}
              height={72}
              className="h-18 w-18"
              loading="lazy"
            />
          </a>
          <span aria-hidden className="h-0.5 flex-1 bg-foreground" />
          <Link to="/" aria-label="iTec Labs, inicio">
            <LogoMark className="h-18 w-18" />
          </Link>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <p className="max-w-sm text-muted-foreground">
            iTec Labs es el área de investigación, desarrollo e innovación de iTec Río Cuarto.
            Llevamos la ciencia de datos y la inteligencia artificial a empresas e instituciones de
            la región.
          </p>
          <div>
            <h2 className="font-display text-lg font-medium">Servicios</h2>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              {serviceLinks.map((it) => (
                <li key={it.hash}>
                  <Link to="/servicios" hash={it.hash} className={linkClass}>
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-lg font-medium">Demos</h2>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              {DEMOS.map((d) => (
                <li key={d.to}>
                  <Link to={d.to} className={`${linkClass} inline-flex items-center gap-2`}>
                    <span className={`h-2.5 w-2.5 rounded-full ${d.dot}`} />
                    {d.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/laboratorio" className={linkClass}>
                  Laboratorio de notebooks
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-lg font-medium">Contacto</h2>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>Lucas Javier Pérez, investigador responsable</li>
              <li>
                <a href={whatsappUrl()} target="_blank" rel="noreferrer" className={linkClass}>
                  Escribir por WhatsApp
                </a>
              </li>
              <li>
                <Link to="/contacto" hash="consulta" className={linkClass}>
                  Enviar una consulta
                </Link>
              </li>
              <li>Constitución 716, Río Cuarto, Córdoba</li>
            </ul>
          </div>
        </div>
        <p className="mt-12 text-sm text-muted-foreground">© 2026 iTec Labs, iTec Río Cuarto</p>
      </div>
    </footer>
  );
}
