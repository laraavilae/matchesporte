import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Feedback, PageHeader } from "../components/Layout.jsx";
import { getSupabaseClient } from "../lib/supabase.js";

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTeams() {
      setLoading(true);
      setError("");
      try {
        const { data, error: queryError } = await getSupabaseClient()
          .from("teams")
          .select("id, owner_user_id, name, description, sport, city, opportunities(id, title, position, sport)")
          .eq("is_active", true)
          .order("created_at", { ascending: false });
        if (queryError) throw queryError;
        if (active) setTeams(data || []);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar as equipes.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTeams();
    return () => { active = false; };
  }, []);

  return <main className="main-content-page">
    <PageHeader badge="Clubes & Olheiros" title="Encontre Oportunidades em Equipes">
      Conheça equipes cadastradas e encontre oportunidades abertas no Supabase.
    </PageHeader>
    {error && <Feedback message={error} type="error" />}
    {loading
      ? <p>Carregando equipes...</p>
      : teams.length
        ? <div className="directory-grid">
          {teams.map((team) => {
            const vacancies = (team.opportunities || [])
              .map((opportunity) => opportunity.position || opportunity.title)
              .filter(Boolean)
              .join(", ");
            return <article className="directory-card" key={team.id}>
              <div className="card-top-info">
                <span className="status-badge hiring-status">{vacancies ? "Buscando Atletas" : "Equipe cadastrada"}</span>
                <span className="sport-tag">{team.sport || "Multiesporte"}</span>
              </div>
              <div className="profile-avatar-placeholder team-badge-bg">🏟️</div>
              <h3>{team.name}</h3>
              <p className="profile-subtitle">{team.description || "Equipe esportiva"}</p>
              <div className="profile-stats">
                <div><span>Vagas abertas:</span> {vacancies || "Consulte a equipe"}</div>
                <div><span>Local:</span> {team.city || "Não informado"}</div>
              </div>
              <Link to="/conexoes" state={{ recipientId: team.owner_user_id }} className="btn-primary btn-full">Enviar Currículo / Proposta</Link>
            </article>;
          })}
        </div>
        : <p className="empty-state">Nenhuma equipe ativa cadastrada no Supabase.</p>}
  </main>;
}
