import React, { useState } from "react";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";

const questions = [
  ["Como navegar para os recursos do site na página de Início?", ["Na tela de Início, clique em Explorar Recursos.", "Ou clique nos cards Para Atletas, Para Equipes ou Conexões Diretas.", "Utilize também os links do menu superior."]],
  ["Como filtrar atletas e solicitar conexão na página de Jogadores?", ["Abra Jogadores pelo menu.", "Digite na busca ou selecione uma modalidade.", "Clique em Solicitar Conexão no cartão do atleta."]],
  ["Como enviar uma proposta para um clube na página de Equipes?", ["Abra Equipes pelo menu.", "Navegue pelos cartões de clubes.", "Clique em Enviar Currículo / Proposta no cartão escolhido."]],
  ["Como enviar uma mensagem direta na página de Conexões?", ["Abra Conexões pelo menu.", "Preencha seu nome, tipo de perfil e destinatário.", "Escreva a mensagem e clique em Enviar Mensagem Direta."]],
  ["Como abrir um chamado técnico na página de Suporte?", ["Preencha seu nome, e-mail e descreva o problema.", "Clique em Enviar Solicitação de Suporte."]],
  ["Como conhecer os desenvolvedores na página Sobre o App?", ["Abra Sobre o App pelo menu.", "Leia a apresentação e role até Desenvolvedores & Criadores."]],
  ["Como enviar uma mensagem institucional na página de Contato?", ["Acesse Contato pelo botão Fale Conosco.", "Preencha seus dados e selecione o assunto.", "Escreva a mensagem e clique em Enviar Mensagem."]],
];

export default function Support() {
  const [sent, setSent] = useState(false);
  function submit(event) {
    event.preventDefault();
    event.currentTarget.reset();
    setSent(true);
  }

  return <main className="main-content-page">
    <PageHeader badge="Ajuda & FAQ" title="Central de Suporte MatchEsporte">
      Encontre respostas rápidas para dúvidas frequentes ou abra um chamado técnico com nossa equipe de suporte.
    </PageHeader>
    <section className="support-faq">
      <h2>Passo a Passo das Telas do Projeto</h2>
      {questions.map(([question, steps]) => <details className="support-question" key={question}>
        <summary>{question}</summary><ol>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </details>)}
    </section>
    <div className="connection-container"><div className="connection-card-form">
      <h2>Abrir Chamado de Suporte</h2>
      <Feedback message={sent ? "Chamado aberto com sucesso! Nosso suporte responderá via e-mail em até 24h." : ""} />
      <form onSubmit={submit}>
        <FormField id="nome-sup" label="Seu Nome"><input id="nome-sup" name="nome" type="text" placeholder="Seu nome" required className="search-input" /></FormField>
        <FormField id="email-sup" label="Seu E-mail de Contato"><input id="email-sup" name="email" type="email" placeholder="seu@email.com" required className="search-input" /></FormField>
        <FormField id="problema" label="Descreva o seu problema ou dúvida técnica"><textarea id="problema" name="problema" rows="4" placeholder="Explique detalhadamente o que ocorreu..." required className="search-input" /></FormField>
        <button type="submit" className="btn-primary btn-full">Enviar Solicitação de Suporte 🔧</button>
      </form>
    </div></div>
  </main>;
}
