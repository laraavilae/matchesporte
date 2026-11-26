import React from "react";
import { Link } from "react-router-dom";

const features = [
  { to: "/jogadores", icon: "🏃", title: "Para Atletas", description: "Divulgue seu perfil, histórico e conquistas para clubes e olheiros de forma profissional." },
  { to: "/equipes", icon: "⚽", title: "Para Equipes", description: "Encontre novos talentos com filtros avançados e agilize o processo de recrutamento." },
  { to: "/conexoes", icon: "🤝", title: "Conexões Diretas", description: "Agende avaliações e feche parcerias diretamente pela plataforma com segurança." },
];

export default function Home() {
  return <>
    <section className="hero" id="home">
      <div className="hero-content">
        <span className="badge">⚡ Conexão Esportiva Inteligente</span>
        <h1>Do lazer ao profissional: encontre sua partida e jogue perto de você</h1>
        <p>Conectamos atletas em busca de oportunidades e pessoas que só querem reunir a galera para praticar esporte sem complicação.</p>
        <div className="hero-buttons">
          <a href="#recursos" className="btn-primary">Explorar Recursos</a>
          <Link to="/contato" className="btn-secondary">Fale Conosco</Link>
        </div>
      </div>
    </section>
    <section id="recursos" className="features">
      <div className="features-container">
        <h2>O que oferecemos</h2>
        <div className="features-grid">
          {features.map(({ to, icon, title, description }) => <Link to={to} className="feature-card" key={title}>
            <div className="feature-icon">{icon}</div>
            <h3>{title}</h3>
            <p>{description} <strong>Clique para ver &rarr;</strong></p>
          </Link>)}
        </div>
      </div>
    </section>
  </>;
}
