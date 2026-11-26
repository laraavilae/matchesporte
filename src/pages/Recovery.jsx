import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";

export default function Recovery() {
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [feedback, setFeedback] = useState({ message: "", type: "success" });
  const navigate = useNavigate();

  function verifyAccount(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get("email").trim().toLowerCase();
    const cpf = data.get("cpf").replace(/\D/g, "");
    try {
      const users = JSON.parse(localStorage.getItem("matchEsporte_usuarios") || "[]");
      const user = Array.isArray(users) && users.find((item) =>
        item.email.toLowerCase() === email && (item.cpf || "").replace(/\D/g, "") === cpf
      );
      if (!user) {
        setFeedback({ message: "E-mail ou CPF não conferem com nenhuma conta cadastrada.", type: "error" });
        return;
      }
      setVerifiedUser(user);
      setFeedback({ message: "", type: "success" });
    } catch {
      setFeedback({ message: "Não foi possível verificar os dados da conta.", type: "error" });
    }
  }

  function updatePassword(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = data.get("senha");
    const confirmation = data.get("confirmar");
    if (password.length < 4) {
      setFeedback({ message: "A nova senha deve ter pelo menos 4 caracteres.", type: "error" });
      return;
    }
    if (password !== confirmation) {
      setFeedback({ message: "As senhas digitadas não são iguais. Tente novamente.", type: "error" });
      return;
    }
    try {
      const users = JSON.parse(localStorage.getItem("matchEsporte_usuarios") || "[]");
      const user = Array.isArray(users) && users.find((item) => item.email === verifiedUser.email);
      if (!user) throw new Error("A conta não foi encontrada. Faça a verificação novamente.");
      user.senha = password;
      localStorage.setItem("matchEsporte_usuarios", JSON.stringify(users));
      setFeedback({ message: "Senha alterada com sucesso! Redirecionando para o login...", type: "success" });
      window.setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (error) {
      setFeedback({ message: error instanceof Error ? error.message : "Não foi possível alterar a senha.", type: "error" });
    }
  }

  return <main className="main-content-page">
    <PageHeader badge="Segurança da Conta" title={verifiedUser ? "Confirmar Nova Senha" : "Recuperar Senha"}>
      {verifiedUser ? "Identidade validada! Digite e confirme sua nova senha abaixo." : "Insira o e-mail e o CPF utilizados no seu cadastro para confirmar sua identidade."}
    </PageHeader>
    <div className="connection-container"><div className="connection-card-form">
      <Feedback {...feedback} />
      {!verifiedUser ? <form onSubmit={verifyAccount}>
        <FormField id="rec-email" label="E-mail utilizado no login"><input id="rec-email" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
        <FormField id="rec-cpf" label="CPF Cadastrado (Confirmação de Segurança)"><input id="rec-cpf" name="cpf" type="text" placeholder="000.000.000-00" required className="search-input" /></FormField>
        <button type="submit" className="btn-primary btn-full">Verificar Conta 🔍</button>
        <p className="auth-switch">Lembrou a senha? <Link to="/login">Voltar para o Login</Link></p>
      </form> : <form onSubmit={updatePassword}>
        <div className="verified-account"><p>Identidade confirmada para:</p><strong>{verifiedUser.nome} ({verifiedUser.email})</strong></div>
        <FormField id="rec-nova-senha" label="Nova Senha"><input id="rec-nova-senha" name="senha" type="password" placeholder="Digite a nova senha" required className="search-input" /></FormField>
        <FormField id="rec-confirma-senha" label="Confirmar Nova Senha"><input id="rec-confirma-senha" name="confirmar" type="password" placeholder="Repita a nova senha" required className="search-input" /></FormField>
        <button type="submit" className="btn-primary btn-full">Confirmar Alteração de Senha ✅</button>
      </form>}
    </div></div>
  </main>;
}
