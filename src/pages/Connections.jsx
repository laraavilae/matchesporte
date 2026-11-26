import React, { useState } from "react";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";

export default function Connections() {
  const [feedback, setFeedback] = useState({ message: "", type: "success" });

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const connection = {
      nome: data.get("nome").trim(),
      modalidade: data.get("modalidade"),
      mensagem: data.get("mensagem").trim(),
      data: new Date().toLocaleString("pt-BR"),
    };
    try {
      const history = JSON.parse(localStorage.getItem("matchEsporte_historicoConexoes") || "[]");
      if (!Array.isArray(history)) throw new Error("O histórico de conexões está inválido.");
      localStorage.setItem("matchEsporte_historicoConexoes", JSON.stringify([...history, connection]));
      form.reset();
      setFeedback({ message: "Mensagem enviada! Sua conexão foi salva.", type: "success" });
    } catch (error) {
      setFeedback({ message: error instanceof Error ? error.message : "Não foi possível salvar a conexão.", type: "error" });
    }
  }

  return <main className="main-content-page">
    <PageHeader badge="Match & Chat Direto" title="Central de Conexões Diretas">
      Informe seu nome, a modalidade e a mensagem que deseja enviar para o jogador.
    </PageHeader>
    <div className="connection-container"><div className="connection-card-form">
      <h2>Enviar mensagem para um jogador</h2><Feedback {...feedback} />
      <form onSubmit={submit}>
        <FormField id="seu-nome" label="Seu nome"><input id="seu-nome" name="nome" type="text" placeholder="Digite seu nome" required className="search-input" /></FormField>
        <FormField id="modalidade" label="Modalidade">
          <select id="modalidade" name="modalidade" className="filter-select" required defaultValue="">
            <option value="" disabled>Selecione uma modalidade</option>
            <option value="Futebol">Futebol</option>
            <option value="Basquete">Basquete</option>
            <option value="Vôlei">Vôlei</option>
            <option value="Futsal">Futsal</option>
            <option value="Handebol">Handebol</option>
            <option value="Outro">Outro</option>
          </select>
        </FormField>
        <FormField id="mensagem" label="Mensagem para o jogador"><textarea id="mensagem" name="mensagem" rows="5" placeholder="Escreva a mensagem que deseja enviar..." required className="search-input" /></FormField>
        <button type="submit" className="btn-primary btn-full">Enviar Mensagem Direta 🚀</button>
      </form>
    </div></div>
  </main>;
}
