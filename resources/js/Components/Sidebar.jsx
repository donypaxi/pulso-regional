import { Link, usePage } from "@inertiajs/react";

export default function Sidebar({ open, setOpen }) {
  const { url, props } = usePage();
  const user = props.auth?.user;

  const menuItems = [
    { name: "Dashboard Global", href: "/dashboard", icon: "•", roles: [1, 2, 3] },
    { name: "Evaluaciones", href: "/evaluaciones", icon: "•", roles: [1, 2] },
    { name: "Reportes", href: "/reportes", icon: "•", roles: [1, 2, 3] },
    { name: "Mis Exámenes", href: "/mis-examenes", icon: "•", roles: [3] },
    { name: "Gestión de Instituciones", href: "/instituciones", icon: "•", roles: [1, 2] },
    { name: "Gestión de docentes", href: "/docentes", icon: "•", roles: [1, 2] },
    { name: "Usuarios", href: "/usuarios", icon: "•", roles: [1] },
    { name: "Configuraciones", href: "/configuraciones", icon: "•", roles: [1] },
  ];

  const allowedMenuItems = menuItems.filter((item) =>
    item.roles.includes(user?.id_role)
  );

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-72 bg-[#02113a] text-white
          flex flex-col border-r border-slate-800
          transform transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:shrink-0
        `}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
          <div className="text-lg font-bold tracking-wide">PULSO-REGIONAL</div>

          <button
            onClick={() => setOpen(false)}
            className="lg:hidden text-white text-xl"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            {user?.nombre?.charAt(0) || "U"}
          </div>

          <div className="min-w-0">
            <div className="text-xs text-slate-400">Usuario</div>

            <div className="font-semibold text-white leading-tight truncate">
              {user ? `${user.nombre} ${user.apellidos}` : "Invitado"}
            </div>

            <div className="text-xs text-slate-300 truncate">
              {user?.rol || "Sin rol"}
            </div>

            <div className="text-xs text-slate-400 truncate">
              {user?.institucion || "Sin institución"}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-300 mb-5">
            Menú
          </p>

          <nav className="space-y-2">
            {allowedMenuItems.map((item) => {
              const active = url === item.href;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`
                    flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] transition
                    ${
                      active
                        ? "bg-blue-600 text-white"
                        : "text-slate-100 hover:bg-white/10"
                    }
                  `}
                >
                  <span className="text-lg leading-none">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/10">
          <Link
            href="/logout"
            method="post"
            as="button"
            className="w-full rounded-2xl bg-red-600 hover:bg-red-500 px-4 py-3 text-left font-medium transition"
          >
            Cerrar sesión
          </Link>
        </div>
      </aside>
    </>
  );
}