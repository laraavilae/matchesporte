import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";
import { getSupabaseClient } from "../lib/supabase.js";

function getInitialForm(user) {
  return {
    teamName: "",
    responsibleName: user.user_metadata?.display_name || user.user_metadata?.name || "",
    phone: user.user_metadata?.phone || "",
    email: user.email || "",
    address: user.user_metadata?.address || "",
    sport: "",
  };
}

export default function Teams() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState({ message: "", type: "success" });
  const [form, setForm] = useState(() => getInitialForm(user));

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

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function registerTeam(event) {
    event.preventDefault();
    setSaving(true);
    setFeedback({ message: "", type: "success" });

    try {
      const supabase = getSupabaseClient();
      const { data: team, error: teamError } = await supabase.from("teams")
        .insert({
          owner_user_id: user.id,
          name: form.teamName.trim(),
          sport: form.sport.trim(),
        })
        .select("id, owner_user_id, name, description, sport, city")
        .single();
      if (teamError) throw teamError;

      const { error: detailsError } = await supabase.from("team_private_details").insert({
        team_id: team.id,
        responsible_name: form.responsibleName.trim(),
        responsible_phone: form.phone.trim(),
        responsible_email: form.email.trim(),
        address: form.address.trim(),
      });
      if (detailsError) {
        const { error: cleanupError } = await supabase.from("teams").delete().eq("id", team.id);
        if (cleanupError) {
          throw new Error(`${detailsError.message} A equipe foi criada, mas não foi possível removê-la após a falha ao salvar os dados do responsável: ${cleanupError.message}`);
        }
        throw detailsError;
      }

      setTeams((current) => [{ ...team, opportunities: [] }, ...current]);
      setForm(getInitialForm(user));
      setFeedback({ message: "Equipe cadastrada com sucesso!", type: "success" });
    } catch (saveError) {
      setFeedback({
        message: saveError instanceof Error ? saveError.message : "Não foi possível cadastrar a equipe.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return <main className="main-content-page">
    <PageHeader badge="Clubes & Olheiros" title="Encontre Oportunidades em Equipes">
      Cadastre sua equipe ou conheça equipes esportivas e oportunidades abertas.
    </PageHeader>

    <section className="team-registration-card" aria-labelledby="team-registration-title">
      <h2 id="team-registration-title">Cadastrar equipe</h2>
      <Feedback {...feedback} />
      <form onSubmit={registerTeam}>
        <FormField id="team-name" label="Nome da equipe">
          <input id="team-name" name="teamName" type="text" value={form.teamName} onChange={updateForm} required maxLength={150} className="search-input" />
        </FormField>
        <FormField id="team-responsible-name" label="Nome do responsável pela equipe">
          <input id="team-responsible-name" name="responsibleName" type="text" value={form.responsibleName} onChange={updateForm} required maxLength={150} className="search-input" />
        </FormField>
        <FormField id="team-phone" label="Telefone do responsável">
          <input id="team-phone" name="phone" type="tel" value={form.phone} onChange={updateForm} required maxLength={30} className="search-input" />
        </FormField>
        <FormField id="team-email" label="E-mail do responsável">
          <input id="team-email" name="email" type="email" value={form.email} onChange={updateForm} required maxLength={320} className="search-input" />
        </FormField>
        <FormField id="team-address" label="Endereço da equipe">
          <input id="team-address" name="address" type="text" value={form.address} onChange={updateForm} required maxLength={300} className="search-input" />
        </FormField>
        <FormField id="team-sport" label="Modalidade">
          <input id="team-sport" name="sport" type="text" value={form.sport} onChange={updateForm} required maxLength={100} placeholder="Ex.: Futebol, vôlei, basquete" className="search-input" />
        </FormField>
        <button type="submit" className="btn-primary btn-full" disabled={saving}>
          {saving ? "Cadastrando..." : "Cadastrar equipe"}
        </button>
      </form>
    </section>

    {error && <Feedback message={error} type="error" />}
    <h2 className="team-directory-title">Equipes cadastradas</h2>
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
