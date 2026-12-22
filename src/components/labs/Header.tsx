import { Link, useLocation } from "@tanstack/react-router";
import { Moon, Sun, Menu } from "lucide-react";
import { Logo } from "./Logo";
import { RollText } from "./RollText";
import { useTheme } from "../theme-provider";
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetTitle } from "@/components/ui/sheet";

type NavItem = {
  to:
    | "/"
    | "/servicios"
    | "/analista-nocturno"
    | "/demo-tambo"
    | "/demo-agro"
    | "/datalake"
    | "/laboratorio"
    | "/contacto";
  label: string;
  exact?: boolean;
  /** Logo color of the demo this link opens */
  dot?: string;
};

const navLinks: NavItem[] = [
  { to: "/", label: "Inicio", exact: true },
  { to: "/servicios", label: "Servicios" },
  { to: "/analista-nocturno", label: "Analista Nocturno", dot: "bg-labs-red" },
  { to: "/demo-agro", label: "Agro", dot: "bg-labs-green" },
  { to: "/demo-tambo", label: "Tambo", dot: "bg-labs-yellow" },
  { to: "/datalake", label: "Data Lake", dot: "bg-labs-blue" },
  { to: "/laboratorio", label: "Laboratorio" },
  { to: "/contacto", label: "Contacto" },
];

const ITEM =
  "roll-host inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-2 py-1.5 text-[15px] xl:px-3 transition-colors";

export function Header() {
  const { theme, toggle } = useTheme();
  // The landing has a single look, its own night sky, so it takes no theme switch
  const onLanding = useLocation({ select: (location) => location.pathname === "/" });

  return (
    <header
      className={`sticky top-0 z-50 border-b text-foreground ${
        onLanding
          ? "band-cosmos -mb-17 border-transparent bg-[#0f2d45]/55 backdrop-blur-md"
          : "border-border bg-background"
      }`}
    >
      <div className="mx-auto flex h-17 max-w-[1320px] items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-3">
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <button
                  aria-label="Abrir menú"
                  className="grid h-11 w-11 place-items-center rounded-md hover:bg-accent transition-colors"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[290px] overflow-y-auto bg-background p-0 text-foreground"
              >
                <SheetTitle className="flex h-17 items-center border-b border-border px-5">
                  <Logo />
                </SheetTitle>
                <nav className="flex flex-col gap-1 p-4">
                  {navLinks.map((link) => (
                    <SheetClose asChild key={link.to}>
                      <Link
                        to={link.to}
                        activeOptions={link.exact ? { exact: true } : undefined}
                        className="flex h-11 items-center gap-2.5 rounded-md px-3 text-base hover:bg-accent transition-colors"
                        activeProps={{ className: "bg-accent font-semibold" }}
                      >
                        {link.dot && <span className={`h-2.5 w-2.5 rounded-full ${link.dot}`} />}
                        {link.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
          <Link to="/" aria-label="iTec Labs, inicio">
            <Logo />
          </Link>
        </div>

        <nav className="hidden items-center lg:flex">
          {navLinks.slice(1).map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={ITEM}
              activeProps={{ className: "border-primary text-foreground" }}
              inactiveProps={{
                className:
                  "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
              }}
            >
              {link.dot && <span className={`roll-dot h-2 w-2 rounded-full ${link.dot}`} />}
              <RollText>{link.label}</RollText>
            </Link>
          ))}
        </nav>

        <button
          onClick={toggle}
          aria-label={theme === "dark" ? "Usar tema claro" : "Usar tema oscuro"}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-md hover:bg-accent transition-colors ${onLanding ? "invisible" : ""}`}
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
    </header>
  );
}
