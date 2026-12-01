import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";
import { getSupabaseClient } from "../lib/supabase.js";

export default function Recovery() {
  const [feedback, setFeedback] = useState({ message: "", type: "success" });
  const [submitting, setSubmitting] = useState(false);
  const { user, loading } = useAuth();
  const location = useLocation();
  const recoveryLink = new URLSearchParams(location.search).get("recovery") === "1";
  const updatingPassword = recoveryLink && Boolean(user);

  async function sendRecoveryEmail(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitting(true);
    setFeedback({ message: "", type: "success" });
    try {
      const { error } = await getSupabaseClient().auth.resetPasswordForEmail(
        data.get("email").trim(),
        { redirectTo: `${window.location.origin}/recuperar-senha?recovery=1` },
      );
      if (error) throw error;
      setFeedback({
        message: "Se houver uma conta com esse e-mail, enviaremos um link para redefinir a senha.",
        type: "success",
      });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Não foi possível solicitar a recuperação.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function updatePassword(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = data.get("senha");
    if (password !== data.get("confirmar")) {
      setFeedback({ message: "As senhas digitadas não são iguais. Tente novamente.", type: "error" });
      return;
    }

    setSubmitting(true);
    setFeedback({ message: "", type: "success" });
    try {
      const { error } = await getSupabaseClient().auth.updateUser({ password });
      if (error) throw error;
      setFeedback({ message: "Senha alterada com sucesso. Você já pode acessar sua conta.", type: "success" });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Não foi possível alterar a senha.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="main-content-page">
    <PageHeader badge="Segurança da Conta" title={updatingPassword ? "Confirmar Nova Senha" : "Recuperar Senha"}>
      {updatingPassword
        ? "Digite e confirme sua nova senha."
        : "Informe seu e-mail e enviaremos um link seguro para redefinir sua senha."}
    </PageHeader>
    <div className="connection-container"><div className="connection-card-form">
      <Feedback {...feedback} />
      {recoveryLink && loading
        ? <p>Validando o link de recuperação...</p>
        : updatingPassword
          ? <form onSubmit={updatePassword}>
            <FormField id="rec-nova-senha" label="Nova Senha"><input id="rec-nova-senha" name="senha" type="password" minLength={6} placeholder="Digite a nova senha" required className="search-input" /></FormField>
            <FormField id="rec-confirma-senha" label="Confirmar Nova Senha"><input id="rec-confirma-senha" name="confirmar" type="password" minLength={6} placeholder="Repita a nova senha" required className="search-input" /></FormField>
            <button type="submit" className="btn-primary btn-full" disabled={submitting}>{submitting ? "Salvando..." : "Confirmar Alteração de Senha ✅"}</button>
          </form>
          : recoveryLink
            ? <><Feedback message="O link de recuperação expirou ou não é válido. Solicite um novo link." type="error" /><Link to="/login">Voltar para o Login</Link></>
            : <form onSubmit={sendRecoveryEmail}>
              <FormField id="rec-email" label="E-mail utilizado no login"><input id="rec-email" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
              <button type="submit" className="btn-primary btn-full" disabled={submitting}>{submitting ? "Enviando..." : "Enviar link de recuperação 🔍"}</button>
              <p className="auth-switch">Lembrou a senha? <Link to="/login">Voltar para o Login</Link></p>
            </form>}
    </div></div>
  </main>;
}
