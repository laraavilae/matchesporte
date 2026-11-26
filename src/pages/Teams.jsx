import React from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/Layout.jsx";

const teams = [
  { sport: "Futebol Profissional", status: "Buscando Atletas", icon: "🛡️", name: "Desportiva Ferroviária", subtitle: "Categoria de Base (Sub-20)", vacancies: "Atacantes e Volantes", city: "Cariacica, ES" },
  { sport: "Basquete", status: "Peneira Aberta", icon: "🏀", name: "Capixaba Basketball Academy", subtitle: "Centro de Alta Performance", vacancies: "Armadores e Pivôs", city: "Vitória, ES" },
  { sport: "Futsal", status: "Buscando Atletas", icon: "⚡", name: "Praia Clube Esportes", subtitle: "Equipe Principal & Sub-23", vacancies: "Alas e Goleiros", city: "Vila Velha, ES" },
];

export default function Teams() {
  return <main className="main-content-page">
    <PageHeader badge="Clubes & Olheiros" title="Encontre Oportunidades em Equipes">
      Conecte-se com olheiros profissionais, centros de treinamento e clubes de expressão em busca de novos talentos.
    </PageHeader>
    <div className="directory-grid">
      {teams.map((team) => <article className="directory-card" key={team.name}>
        <div className="card-top-info"><span className="status-badge hiring-status">{team.status}</span><span className="sport-tag">{team.sport}</span></div>
        <div className="profile-avatar-placeholder team-badge-bg">{team.icon}</div>
        <h3>{team.name}</h3><p className="profile-subtitle">{team.subtitle}</p>
        <div className="profile-stats"><div><span>Vagas Abertas:</span> {team.vacancies}</div><div><span>Local:</span> {team.city}</div></div>
        <Link to="/conexoes" className="btn-primary btn-full">Enviar Currículo / Proposta</Link>
      </article>)}
    </div>
  </main>;
}
