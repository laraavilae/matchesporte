import React, { useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";
import { getSupabaseClient } from "../lib/supabase.js";

export default function Contact() {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState({ message: "", type: "success" });
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setFeedback({ message: "", type: "success" });
    try {
      const { error } = await getSupabaseClient().from("contact_messages").insert({
        user_id: user?.id || null,
        name: data.get("nome").trim(),
        email: data.get("email").trim(),
        subject: data.get("assunto"),
        message: data.get("mensagem").trim(),
      });
      if (error) throw error;
      form.reset();
      setFeedback({ message: "Mensagem enviada com sucesso! Entraremos em contato em breve.", type: "success" });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Não foi possível enviar sua mensagem.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="main-content-page">
    <PageHeader badge="Fale Conosco" title="Entre em Contato com a Equipe">
      Tem dúvidas, sugestões ou deseja parcerias institucionais com a MatchEsporte? Envie-nos uma mensagem.
    </PageHeader>
    <div className="connection-container"><div className="connection-card-form">
      <h2>Formulário de Atendimento</h2>
      <Feedback {...feedback} />
      <form onSubmit={submit}>
        <FormField id="nome-contato" label="Seu Nome Completo"><input id="nome-contato" name="nome" type="text" placeholder="Ex: João da Silva" required className="search-input" /></FormField>
        <FormField id="email-contato" label="Seu E-mail"><input id="email-contato" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
        <FormField id="assunto" label="Assunto"><select id="assunto" name="assunto" className="filter-select" required defaultValue="duvida"><option value="duvida">Dúvida Geral</option><option value="parceria">Parceria com Clubes</option><option value="imprensa">Imprensa / Mídia</option><option value="outro">Outro Assunto</option></select></FormField>
        <FormField id="mensagem-contato" label="Sua Mensagem"><textarea id="mensagem-contato" name="mensagem" rows="5" placeholder="Escreva sua mensagem detalhadamente..." required className="search-input" /></FormField>
        <button type="submit" className="btn-primary btn-full" disabled={submitting}>{submitting ? "Enviando..." : "Enviar Mensagem 📨"}</button>
      </form>
    </div></div>
  </main>;
}
