import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Feedback, PageHeader } from "../components/Layout.jsx";
import { getAvatarUrl, getSupabaseClient } from "../lib/supabase.js";

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

function PlayerCard({ player }) {
  const avatarUrl = getAvatarUrl(player.avatar_path);
  return <article className="directory-card">
    <div className="card-top-info">
      <span className="status-badge active-status">Disponível</span>
      <span className="sport-tag">{player.sport || "Modalidade não informada"}</span>
    </div>
    {avatarUrl
      ? <div className="profile-avatar-placeholder"><img src={avatarUrl} alt="" /></div>
      : <div className="profile-avatar-placeholder">⭐</div>}
    <h3>{player.display_name}</h3>
    <p className="profile-subtitle">{player.position || "Atleta"}</p>
    {player.bio && <p className="profile-subtitle">{player.bio}</p>}
    <div className="profile-stats">
      <div><span>Modalidade:</span> {player.sport || "Não informada"}</div>
      <div><span>Cidade:</span> {player.city || "Não informada"}</div>
    </div>
    <Link to="/conexoes" state={{ recipientId: player.user_id }} className="btn-primary btn-full">Solicitar Conexão</Link>
  </article>;
}

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [query, setQuery] = useState("");
  const [sport, setSport] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPlayers() {
      setLoading(true);
      setError("");
      try {
        const { data, error: queryError } = await getSupabaseClient()
          .from("profiles")
          .select("user_id, display_name, sport, position, city, bio, avatar_path")
          .eq("account_type", "athlete")
          .eq("is_listed", true)
          .order("created_at", { ascending: false });
        if (queryError) throw queryError;
        if (active) setPlayers(data || []);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar os atletas.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPlayers();
    return () => { active = false; };
  }, []);

  const visiblePlayers = useMemo(() => players.filter((player) => {
    const text = normalize(`${player.display_name} ${player.sport || ""} ${player.position || ""} ${player.city || ""} ${player.bio || ""}`);
    return text.includes(normalize(query)) && (!sport || normalize(player.sport || "").includes(normalize(sport)));
  }), [players, query, sport]);

  return <main className="main-content-page">
    <PageHeader badge="Talentos em Destaque" title="Atletas Prontos para o Mercado">
      Descubra atletas com perfis e informações cadastrados na plataforma.
    </PageHeader>
    <div className="filter-bar">
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar por nome, esporte ou posição..." className="search-input" aria-label="Pesquisar atletas" />
      <select value={sport} onChange={(event) => setSport(event.target.value)} className="filter-select" aria-label="Filtrar por modalidade">
        <option value="">Todas as Modalidades</option>
        <option value="futebol">Futebol</option><option value="basquete">Basquete</option>
        <option value="volei">Vôlei</option><option value="futsal">Futsal</option><option value="handebol">Handebol</option>
      </select>
    </div>
    {error && <Feedback message={error} type="error" />}
    {loading
      ? <p>Carregando atletas...</p>
      : visiblePlayers.length
        ? <div className="directory-grid">{visiblePlayers.map((player) => <PlayerCard key={player.user_id} player={player} />)}</div>
        : <p className="empty-state">Nenhum atleta encontrado no Supabase.</p>}
  </main>;
}
