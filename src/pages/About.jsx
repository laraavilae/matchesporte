import React from "react";
import { PageHeader } from "../components/Layout.jsx";

const members = [
  { name: "Lara Ávila", role: "Atleta", image: "/lara.jpeg", instagram: "https://www.instagram.com/lara_eae__/" },
  { name: "Sophia Gagno", role: "Criativa", image: "/sophia.jpeg", instagram: "https://www.instagram.com/sophigagnoo__/" },
  { name: "João Pedro", role: "Proativo", image: "/joao.jpeg", instagram: "https://www.instagram.com/_.aguiarx_/" },
];

export default function About() {
  return <>
    <section className="about-page-hero">
      <span className="badge">Apresentação Institucional</span>
      <h1>MatchEsporte: O Futuro do Recrutamento Esportivo</h1>
      <p>Desenvolvido para revolucionar a forma como o ecossistema esportivo se conecta, oferecendo uma interface intuitiva, eficiente e voltada para resultados de alta performance.</p>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-number">100%</div><div className="stat-label">Perfil Profissional</div></div>
        <div className="stat-card"><div className="stat-number">Direct</div><div className="stat-label">Conexão Atleta-Clube</div></div>
        <div className="stat-card"><div className="stat-number">Mobile</div><div className="stat-label">Nativo & Responsivo</div></div>
      </div>
    </section>
    <section className="about-details"><div className="about-grid">
      <div className="about-box"><h3>🎯 Nossa Missão</h3><p>Democratizar o acesso às oportunidades no esporte profissional e amador, permitindo que talentos de qualquer região sejam visualizados por olheiros e clubes sem barreiras geográficas.</p></div>
      <div className="about-box"><h3>🚀 Nossa Visão</h3><p>Tornar-se a principal plataforma de inteligência e recrutamento esportivo do mercado, promovendo conexões transparentes e impulsionando a carreira de novos atletas.</p></div>
    </div></section>
    <section id="equipe" className="team-section"><div className="team-container">
      <header className="team-header"><h2>Desenvolvedores & Criadores</h2><p>Conhecem o projeto de perto e fazem acontecer.</p></header>
      <div className="members-grid">
        {members.map(({ name, role, image, instagram }) => <article className="member-card" key={name}>
          <div className="member-avatar-img"><img src={image} alt={name} /></div>
          <h3>{name}</h3><p className="member-role"><strong>Habilidade:</strong> {role}</p>
          <a href={instagram} target="_blank" rel="noopener noreferrer" className="instagram-link">Instagram</a>
        </article>)}
      </div>
    </div></section>
  </>;
}
