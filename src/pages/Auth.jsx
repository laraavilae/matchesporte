import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";
import { getSupabaseClient, isSupabaseConfigured } from "../lib/supabase.js";

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Ocorreu um erro ao acessar sua conta.";
}

export default function Auth() {
  const [registering, setRegistering] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", type: "success" });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from?.pathname || "/inicio";

  async function submitLogin(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitting(true);
    setFeedback({ message: "", type: "success" });
    try {
      const { error } = await getSupabaseClient().auth.signInWithPassword({
        email: data.get("email").trim(),
        password: data.get("senha"),
      });
      if (error) throw error;
      navigate(returnTo, { replace: true });
    } catch (error) {
      setFeedback({ message: getErrorMessage(error), type: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  async function submitRegistration(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    setFeedback({ message: "", type: "success" });
    try {
      const { data: result, error } = await getSupabaseClient().auth.signUp({
        email: data.get("email").trim(),
        password: data.get("senha"),
        options: {
          data: {
            display_name: data.get("nome").trim(),
            phone: data.get("telefone").trim(),
            address: data.get("endereco").trim(),
            birth_date: data.get("nascimento"),
            cpf: data.get("cpf").replace(/\D/g, ""),
          },
        },
      });
      if (error) throw error;

      if (result.session) {
        navigate(returnTo, { replace: true });
        return;
      }

      form.reset();
      setRegistering(false);
      setFeedback({
        message: "Conta criada. Verifique seu e-mail para confirmar o cadastro antes de entrar.",
        type: "success",
      });
    } catch (error) {
      setFeedback({ message: getErrorMessage(error), type: "error" });
    } finally {
      setSubmitting(false);
    }
  }

  function switchForm(nextForm) {
    setRegistering(nextForm);
    setFeedback({ message: "", type: "success" });
  }

  return <main className="main-content-page">
    <PageHeader badge="Acesso à Plataforma" title={registering ? "Criar Conta no MatchEsporte" : "Entrar no MatchEsporte"}>
      {registering ? "Preencha seus dados para aparecer no diretório de atletas." : "Acesse sua conta para se conectar com atletas e equipes."}
    </PageHeader>
    <div className="connection-container"><div className="connection-card-form">
      {!isSupabaseConfigured && <Feedback message="Supabase ainda não configurado neste deploy. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nas variáveis de ambiente do projeto." type="error" />}
      <Feedback {...feedback} />
      {registering ? <form onSubmit={submitRegistration}>
        <FormField id="cad-nome" label="Nome Completo"><input id="cad-nome" name="nome" type="text" placeholder="Ex: João da Silva" required maxLength={100} className="search-input" /></FormField>
        <FormField id="cad-email" label="E-mail"><input id="cad-email" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
        <FormField id="cad-senha" label="Senha da Conta"><input id="cad-senha" name="senha" type="password" placeholder="Crie uma senha segura" required minLength={6} className="search-input" /></FormField>
        <FormField id="cad-endereco" label="Endereço"><input id="cad-endereco" name="endereco" type="text" placeholder="Ex: Rua Principal, 123 - Vitória, ES" required className="search-input" /></FormField>
        <FormField id="cad-telefone" label="Telefone / Telemóvel"><input id="cad-telefone" name="telefone" type="tel" placeholder="(27) 99999-9999" required className="search-input" /></FormField>
        <FormField id="cad-nascimento" label="Data de Nascimento"><input id="cad-nascimento" name="nascimento" type="date" required className="search-input" /></FormField>
        <FormField id="cad-cpf" label="CPF"><input id="cad-cpf" name="cpf" type="text" placeholder="000.000.000-00" required pattern="(\d{3}\.?\d{3}\.?\d{3}-?\d{2})" title="Informe um CPF válido com 11 dígitos." className="search-input" /></FormField>
        <button type="submit" className="btn-primary btn-full" disabled={submitting || !isSupabaseConfigured}>{submitting ? "Criando conta..." : "Concluir Cadastro ✨"}</button>
        <p className="auth-switch">Já tem uma conta? <button type="button" className="text-button" onClick={() => switchForm(false)}>Fazer Login</button></p>
      </form> : <form onSubmit={submitLogin}>
        <FormField id="login-email" label="E-mail"><input id="login-email" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
        <FormField id="login-senha" label="Senha"><input id="login-senha" name="senha" type="password" placeholder="Sua senha" required className="search-input" /></FormField>
        <div className="forgot-password"><Link to="/recuperar-senha">Esqueci minha senha</Link></div>
        <button type="submit" className="btn-primary btn-full" disabled={submitting || !isSupabaseConfigured}>{submitting ? "Entrando..." : "Entrar no Site 🚀"}</button>
        <p className="auth-switch">Ainda não tem conta? <button type="button" className="text-button" onClick={() => switchForm(true)}>Criar Conta</button></p>
      </form>}
    </div></div>
  </main>;
}
