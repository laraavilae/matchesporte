import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";
import { getSupabaseClient } from "../lib/supabase.js";

export default function Connections() {
  const { user } = useAuth();
  const location = useLocation();
  const [profiles, setProfiles] = useState([]);
  const [recipientId, setRecipientId] = useState(location.state?.recipientId || "");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", type: "success" });

  useEffect(() => {
    let active = true;

    async function loadProfiles() {
      setLoading(true);
      try {
        const { data, error } = await getSupabaseClient()
          .from("profiles")
          .select("user_id, display_name, account_type, sport")
          .eq("is_listed", true)
          .neq("user_id", user.id)
          .order("display_name");
        if (error) throw error;
        if (active) setProfiles(data || []);
      } catch (error) {
        if (active) {
          setFeedback({
            message: error instanceof Error ? error.message : "Não foi possível carregar os destinatários.",
            type: "error",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfiles();
    return () => { active = false; };
  }, [user]);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setFeedback({ message: "", type: "success" });
    try {
      const { error } = await getSupabaseClient().from("connection_requests").insert({
        sender_user_id: user.id,
        recipient_user_id: data.get("destinatario"),
        sport: data.get("modalidade"),
        message: data.get("mensagem").trim(),
      });
      if (error) throw error;
      form.reset();
      setRecipientId("");
      setFeedback({ message: "Mensagem enviada! Sua solicitação foi salva.", type: "success" });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Não foi possível enviar a solicitação.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="main-content-page">
    <PageHeader badge="Match & Chat Direto" title="Central de Conexões Diretas">
      Escolha um atleta ou equipe cadastrada e envie uma mensagem de conexão.
    </PageHeader>
    <div className="connection-container"><div className="connection-card-form">
      <h2>Enviar mensagem</h2><Feedback {...feedback} />
      {loading
        ? <p>Carregando destinatários...</p>
        : <form onSubmit={submit}>
          <FormField id="destinatario" label="Atleta ou equipe">
            <select id="destinatario" name="destinatario" className="filter-select" required value={recipientId} onChange={(event) => setRecipientId(event.target.value)}>
              <option value="" disabled>Selecione um destinatário</option>
              {profiles.map((profile) => <option value={profile.user_id} key={profile.user_id}>
                {profile.display_name}{profile.sport ? ` — ${profile.sport}` : ""} ({profile.account_type})
              </option>)}
            </select>
          </FormField>
          <FormField id="modalidade" label="Modalidade">
            <select id="modalidade" name="modalidade" className="filter-select" required defaultValue="">
              <option value="" disabled>Selecione uma modalidade</option>
              <option value="Futebol">Futebol</option><option value="Basquete">Basquete</option>
              <option value="Vôlei">Vôlei</option><option value="Futsal">Futsal</option>
              <option value="Handebol">Handebol</option><option value="Outro">Outro</option>
            </select>
          </FormField>
          <FormField id="mensagem" label="Mensagem para o destinatário">
            <textarea id="mensagem" name="mensagem" rows="5" maxLength={5000} placeholder="Escreva sua mensagem..." required className="search-input" />
          </FormField>
          <button type="submit" className="btn-primary btn-full" disabled={submitting || profiles.length === 0}>
            {submitting ? "Enviando..." : "Enviar Mensagem Direta 🚀"}
          </button>
        </form>}
    </div></div>
  </main>;
}
