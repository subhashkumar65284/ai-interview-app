import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Dashboard", key: "01" },
  { to: "/interviews/new", label: "New Session", key: "02" },
  { to: "/history", label: "History", key: "03" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="w-full md:w-60 md:min-h-screen bg-panel border-r border-panelLine flex md:flex-col justify-between">
      <div>
        <div className="px-6 py-6 border-b border-panelLine">
          <div className="font-display text-2xl text-paper tracking-tight">Panel</div>
          <div className="font-mono text-[11px] text-amber mt-1">INTERVIEW SIMULATOR</div>
        </div>
        <nav className="flex md:flex-col gap-1 p-3">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  isActive
                    ? "bg-ink text-amber border border-panelLine"
                    : "text-mist hover:text-paper hover:bg-ink/60"
                }`
              }
            >
              <span className="font-mono text-xs text-amberDim">{l.key}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="hidden md:block p-4 border-t border-panelLine">
        <div className="text-sm text-paper truncate">{user?.name}</div>
        <div className="text-xs text-mist truncate mb-3">{user?.email}</div>
        <button
          onClick={logout}
          className="w-full text-xs font-mono text-mist border border-panelLine rounded-md py-2 hover:text-alert hover:border-alert transition-colors"
        >
          SIGN OUT
        </button>
      </div>
    </aside>
  );
}
