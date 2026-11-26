import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/Layout.jsx";

const featuredPlayers = [
  { name: "Matheus Silva", sport: "Futebol", role: "Atacante (Centroavante) • 19 anos", icon: "⚽", details: [["Altura", "1.82m"], ["Pé Bom", "Destro"], ["Cidade", "Vitória, ES"]] },
  { name: "Lucas Gabriel", sport: "Basquete", role: "Armador (Point Guard) • 21 anos", icon: "🏀", details: [["Altura", "1.90m"], ["Envergadura", "2.02m"], ["Cidade", "Vila Velha, ES"]] },
  { name: "Carlos Eduardo", sport: "Vôlei", role: "Ponteiro / Oposto • 20 anos", icon: "🏐", status: "Em Avaliação", details: [["Alcance", "3.35m"], ["Bloqueio", "3.15m"], ["Cidade", "Serra, ES"]] },
];

const demoPlayers = [
  ["Ana Clara Souza", "Vôlei", "Levantadora", 19, "1.75m", "Vitória, ES", "🏐"],
  ["Pedro Henrique", "Futebol", "Goleiro", 20, "1.88m", "Vila Velha, ES", "⚽"],
  ["Mariana Costa", "Basquete", "Ala", 21, "1.78m", "Serra, ES", "🏀"],
  ["Gabriel Santos", "Futebol", "Meio-campista", 22, "1.80m", "Cariacica, ES", "⚽"],
  ["Beatriz Oliveira", "Vôlei", "Líbero", 20, "1.68m", "Vila Velha, ES", "🏐"],
  ["Rafael Mendes", "Futsal", "Ala", 19, "1.76m", "Vitória, ES", "🥅"],
  ["Isabela Ferreira", "Basquete", "Armadora", 22, "1.72m", "Serra, ES", "🏀"],
  ["João Pedro Alves", "Futebol", "Zagueiro", 21, "1.84m", "Cariacica, ES", "⚽"],
  ["Camila Rodrigues", "Handebol", "Ponta", 20, "1.70m", "Vitória, ES", "🤾"],
].map(([name, sport, position, age, height, city, icon]) => ({
  name, sport, role: `${position} • ${age} anos`, icon,
  details: [["Altura", height], ["Modalidade", sport], ["Cidade", city]],
}));

function getRegisteredPlayers() {
  try {
    const users = JSON.parse(localStorage.getItem("matchEsporte_usuarios") || "[]");
    if (!Array.isArray(users)) return [];
    return users.map((user) => ({
      name: user.nome, sport: user.modalidade || "Multiesporte / Atleta", role: "Novo Membro", icon: "⭐",
      photo: user.fotoPerfil, bio: user.bio,
      details: [["Altura/Detalhe", "Não informada"], ["Modalidade", user.modalidade || "Multiesporte / Atleta"], ["Local/Endereço", user.endereco || "Espírito Santo"]],
    }));
  } catch {
    return [];
  }
}

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function PlayerCard({ player }) {
  return <article className="directory-card">
    <div className="card-top-info">
      <span className="status-badge active-status">{player.status || "Disponível"}</span>
      <span className="sport-tag">{player.sport}</span>
    </div>
    {player.photo
      ? <div className="profile-avatar-placeholder"><img src={player.photo} alt="" /></div>
      : <div className="profile-avatar-placeholder">{player.icon}</div>}
    <h3>{player.name}</h3>
    <p className="profile-subtitle">{player.role}</p>
    {player.bio && <p className="profile-subtitle">{player.bio}</p>}
    <div className="profile-stats">
      {player.details.map(([label, value]) => <div key={label}><span>{label}:</span> {value}</div>)}
    </div>
    <Link to="/conexoes" className="btn-primary btn-full">Solicitar Conexão</Link>
  </article>;
}

export default function Players() {
  const [query, setQuery] = useState("");
  const [sport, setSport] = useState("");
  const players = useMemo(() => [...featuredPlayers, ...demoPlayers, ...getRegisteredPlayers()], []);
  const visiblePlayers = players.filter((player) => {
    const matchesText = normalize(`${player.name} ${player.sport} ${player.role} ${player.details.map((item) => item[1]).join(" ")}`).includes(normalize(query));
    return matchesText && (!sport || normalize(player.sport).includes(normalize(sport)));
  });

  return <main className="main-content-page">
    <PageHeader badge="Talentos em Destaque" title="Atletas Prontos para o Mercado">
      Descubra promessas do esporte com perfis, histórico de desempenho e estatísticas.
    </PageHeader>
    <div className="filter-bar">
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar por nome, esporte ou posição..." className="search-input" aria-label="Pesquisar atletas" />
      <select value={sport} onChange={(event) => setSport(event.target.value)} className="filter-select" aria-label="Filtrar por modalidade">
        <option value="">Todas as Modalidades</option>
        <option value="futebol">Futebol</option><option value="basquete">Basquete</option>
        <option value="volei">Vôlei</option><option value="futsal">Futsal</option><option value="handebol">Handebol</option>
      </select>
    </div>
    {visiblePlayers.length
      ? <div className="directory-grid">{visiblePlayers.map((player, index) => <PlayerCard key={`${player.name}-${index}`} player={player} />)}</div>
      : <p className="empty-state">Nenhum atleta encontrado.</p>}
  </main>;
}
