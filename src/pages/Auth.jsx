import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";

function readUsers() {
  const users = JSON.parse(localStorage.getItem("matchEsporte_usuarios") || "[]");
  if (!Array.isArray(users)) throw new Error("Não foi possível ler os usuários cadastrados.");
  return users;
}

export default function Auth() {
  const [registering, setRegistering] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", type: "success" });
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.from?.pathname || "/inicio";

  function submitLogin(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get("email").trim();
    const password = data.get("senha").trim();
    try {
      const users = readUsers();
      const user = users.find((item) => item.email === email && item.senha === password);
      const isAdmin = email === "admin@matchesporte.com" && password === "admin123";
      if (user || isAdmin) {
        if (isAdmin && !users.some((item) => item.email === email)) {
          users.push({ nome: "Administrador", email, telefone: "", bio: "", modalidade: "", fotoPerfil: "" });
          localStorage.setItem("matchEsporte_usuarios", JSON.stringify(users));
        }
        sessionStorage.setItem("matchEsporte_usuarioLogado", "ativo");
        sessionStorage.setItem("matchEsporte_usuarioEmail", email);
        navigate(returnTo, { replace: true });
        return;
      }
      setFeedback({ message: "E-mail não encontrado ou senha incorreta. Verifique seus dados.", type: "error" });
    } catch (error) {
      setFeedback({ message: error instanceof Error ? error.message : "Não foi possível entrar na conta.", type: "error" });
    }
  }

  function submitRegistration(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const users = readUsers();
      const email = data.get("email").trim();
      if (users.some((user) => user.email === email)) {
        setFeedback({ message: "Este e-mail já está cadastrado. Tente fazer login.", type: "error" });
        return;
      }
      users.push({
        nome: data.get("nome").trim(), email, senha: data.get("senha").trim(),
        endereco: data.get("endereco").trim(), telefone: data.get("telefone").trim(),
        nascimento: data.get("nascimento"), cpf: data.get("cpf").trim(),
      });
      localStorage.setItem("matchEsporte_usuarios", JSON.stringify(users));
      form.reset();
      setRegistering(false);
      setFeedback({ message: "Conta criada com sucesso! Faça login abaixo.", type: "success" });
    } catch (error) {
      setFeedback({ message: error instanceof Error ? error.message : "Não foi possível concluir o cadastro.", type: "error" });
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
      <Feedback {...feedback} />
      {registering ? <form onSubmit={submitRegistration}>
        <FormField id="cad-nome" label="Nome Completo"><input id="cad-nome" name="nome" type="text" placeholder="Ex: João da Silva" required className="search-input" /></FormField>
        <FormField id="cad-email" label="E-mail"><input id="cad-email" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
        <FormField id="cad-senha" label="Senha da Conta"><input id="cad-senha" name="senha" type="password" placeholder="Crie uma senha segura" required className="search-input" /></FormField>
        <FormField id="cad-endereco" label="Endereço"><input id="cad-endereco" name="endereco" type="text" placeholder="Ex: Rua Principal, 123 - Vitória, ES" required className="search-input" /></FormField>
        <FormField id="cad-telefone" label="Telefone / Telemóvel"><input id="cad-telefone" name="telefone" type="tel" placeholder="(27) 99999-9999" required className="search-input" /></FormField>
        <FormField id="cad-nascimento" label="Data de Nascimento"><input id="cad-nascimento" name="nascimento" type="date" required className="search-input" /></FormField>
        <FormField id="cad-cpf" label="CPF"><input id="cad-cpf" name="cpf" type="text" placeholder="000.000.000-00" required className="search-input" /></FormField>
        <button type="submit" className="btn-primary btn-full">Concluir Cadastro ✨</button>
        <p className="auth-switch">Já tem uma conta? <button type="button" className="text-button" onClick={() => switchForm(false)}>Fazer Login</button></p>
      </form> : <form onSubmit={submitLogin}>
        <FormField id="login-email" label="E-mail"><input id="login-email" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
        <FormField id="login-senha" label="Senha"><input id="login-senha" name="senha" type="password" placeholder="Sua senha" required className="search-input" /></FormField>
        <div className="forgot-password"><Link to="/recuperar-senha">Esqueci minha senha</Link></div>
        <button type="submit" className="btn-primary btn-full">Entrar no Site 🚀</button>
        <p className="auth-switch">Ainda não tem conta? <button type="button" className="text-button" onClick={() => switchForm(true)}>Criar Conta</button></p>
      </form>}
    </div></div>
  </main>;
}
