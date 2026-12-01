import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { getSupabaseClient } from "../lib/supabase.js";

const links = [
  ["/inicio", "Início"],
  ["/jogadores", "Jogadores"],
  ["/equipes", "Equipes"],
  ["/conexoes", "Conexões"],
  ["/perfil", "Perfil"],
  ["/suporte", "Suporte"],
  ["/sobre", "Sobre o App"],
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const closeMenu = () => setMenuOpen(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  async function signOut() {
    setLogoutError("");
    try {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) throw error;
      closeMenu();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Não foi possível encerrar a sessão.");
    }
  }

  return (
    <header className="navbar">
      <Link to="/inicio" className="logo-brand" onClick={closeMenu}>
        <svg className="logo-icon-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <rect width="100" height="100" rx="24" fill="url(#logo-grad)" />
          <path d="M52 20L28 54H48L44 80L72 44H52L52 20Z" fill="white" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <defs><linearGradient id="logo-grad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stopColor="#FFA048" /><stop offset="1" stopColor="#FF6B00" /></linearGradient></defs>
        </svg>
        <span className="logo">Match<span>Esporte</span></span>
      </Link>
      <button className={`menu-toggle${menuOpen ? " active" : ""}`} type="button" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
        <span /><span /><span />
      </button>
      <nav id="nav-menu" className={menuOpen ? "active" : ""}>
        <ul>
          {links.map(([to, label]) => <li key={to}><NavLink to={to} onClick={closeMenu} className={({ isActive }) => isActive ? "active" : ""}>{label}</NavLink></li>)}
          <li>{user
            ? <button type="button" className="btn-nav" onClick={signOut}>Sair</button>
            : <NavLink to="/login" onClick={closeMenu} className={({ isActive }) => `btn-nav${isActive ? " active" : ""}`}>Entrar</NavLink>}</li>
        </ul>
      </nav>
      {logoutError && <p className="feedback feedback-error" role="alert">{logoutError}</p>}
    </header>
  );
}

export function Footer() {
  return <footer className="footer"><p>&copy; 2026 MatchEsporte. Todos os direitos reservados. <Link to="/suporte">Central de Suporte</Link></p></footer>;
}

export function PageHeader({ badge, title, children }) {
  return <section className="page-header-section"><span className="badge">{badge}</span><h1>{title}</h1>{children && <p>{children}</p>}</section>;
}

export function Feedback({ message, type = "success" }) {
  return message ? <div className={`feedback feedback-${type}`} role="status">{message}</div> : null;
}

export function FormField({ id, label, children }) {
  return <div className="form-group"><label htmlFor={id}>{label}</label>{children}</div>;
}
