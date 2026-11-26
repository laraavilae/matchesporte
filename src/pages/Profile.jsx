import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";

const storageKey = "matchEsporte_usuarios";

function readUsers() {
  const users = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (!Array.isArray(users)) throw new Error("Os dados dos usuários estão inválidos.");
  return users;
}

function createProfilePhoto(file, onSuccess, onError) {
  if (!file.type.startsWith("image/")) {
    onError("Selecione um arquivo de imagem.");
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    onError("A imagem deve ter no máximo 8 MB.");
    return;
  }

  const imageUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    try {
      const scale = Math.min(1, 512 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Não foi possível processar a imagem.");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      onSuccess(canvas.toDataURL("image/jpeg", 0.82));
    } catch (error) {
      onError(error instanceof Error ? error.message : "Não foi possível processar a imagem.");
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  };
  image.onerror = () => {
    URL.revokeObjectURL(imageUrl);
    onError("Não foi possível abrir esta imagem.");
  };
  image.src = imageUrl;
}

function DefaultAvatar() {
  return <div className="profile-photo-placeholder" role="img" aria-label="Avatar esportivo padrão">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="42" r="22" />
      <path d="M18 112c2-27 19-43 42-43s40 16 42 43H18Z" />
    </svg>
  </div>;
}

export default function Profile() {
  const email = sessionStorage.getItem("matchEsporte_usuarioEmail");
  const [profile, setProfile] = useState(null);
  const [feedback, setFeedback] = useState({ message: "", type: "success" });

  useEffect(() => {
    if (!email) return;
    try {
      const user = readUsers().find((item) => item.email === email);
      if (!user) throw new Error("Não encontramos os dados desta conta. Entre novamente.");
      setProfile({
        ...user,
        bio: user.bio || "",
        modalidade: user.modalidade || "",
        fotoPerfil: user.fotoPerfil || "",
      });
    } catch (error) {
      setFeedback({ message: error instanceof Error ? error.message : "Não foi possível carregar o perfil.", type: "error" });
    }
  }, [email]);

  if (!email) return <Navigate to="/login" replace />;

  function updateProfile(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  }

  function saveProfile(event) {
    event.preventDefault();
    try {
      const users = readUsers();
      const index = users.findIndex((user) => user.email === email);
      if (index < 0) throw new Error("Não encontramos os dados desta conta. Entre novamente.");
      users[index] = {
        ...users[index],
        nome: profile.nome.trim(),
        telefone: profile.telefone.trim(),
        bio: profile.bio.trim(),
        modalidade: profile.modalidade,
        fotoPerfil: profile.fotoPerfil,
      };
      localStorage.setItem(storageKey, JSON.stringify(users));
      setProfile(users[index]);
      setFeedback({ message: "Perfil atualizado com sucesso!", type: "success" });
    } catch (error) {
      setFeedback({ message: error instanceof Error ? error.message : "Não foi possível salvar o perfil.", type: "error" });
    }
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    createProfilePhoto(file, (fotoPerfil) => {
      setProfile((current) => ({ ...current, fotoPerfil }));
      setFeedback({ message: "", type: "success" });
    }, (message) => setFeedback({ message, type: "error" }));
    event.target.value = "";
  }

  return <section className="main-content-page profile-page">
    <PageHeader badge="Minha Conta" title="Perfil" />
    {!profile ? <Feedback {...feedback} /> : <div className="profile-layout">
      <aside className="profile-summary">
        {profile.fotoPerfil
          ? <img className="profile-photo" src={profile.fotoPerfil} alt={`Foto de perfil de ${profile.nome || "atleta"}`} />
          : <DefaultAvatar />}
        <h2>{profile.nome || "Seu nome"}</h2>
        <p className="profile-summary-sport">{profile.modalidade || "Modalidade não informada"}</p>
        <p className="profile-summary-bio">{profile.bio || "Adicione uma biografia para contar um pouco sobre você."}</p>
        <label className="profile-photo-control">
          Trocar foto de perfil
          <input type="file" accept="image/*" onChange={handlePhotoChange} aria-label="Escolher foto de perfil" />
        </label>
        {profile.fotoPerfil && <button className="profile-remove-photo" type="button" onClick={() => setProfile((current) => ({ ...current, fotoPerfil: "" }))}>Remover foto</button>}
      </aside>
      <form className="profile-form" onSubmit={saveProfile}>
        <h2>Informações pessoais</h2>
        <Feedback {...feedback} />
        <FormField id="profile-name" label="Nome">
          <input id="profile-name" name="nome" type="text" value={profile.nome || ""} onChange={updateProfile} required maxLength={100} className="search-input" />
        </FormField>
        <FormField id="profile-email" label="Gmail / E-mail">
          <input id="profile-email" type="email" value={profile.email || ""} readOnly className="search-input" />
        </FormField>
        <FormField id="profile-phone" label="Telefone">
          <input id="profile-phone" name="telefone" type="tel" value={profile.telefone || ""} onChange={updateProfile} className="search-input" />
        </FormField>
        <FormField id="profile-sport" label="Modalidade">
          <select id="profile-sport" name="modalidade" value={profile.modalidade} onChange={updateProfile} className="filter-select">
            <option value="">Selecione sua modalidade</option>
            <option>Futebol</option><option>Futsal</option><option>Basquete</option>
            <option>Vôlei</option><option>Handebol</option><option>Atletismo</option>
            <option>Natação</option><option>Outra</option>
          </select>
        </FormField>
        <FormField id="profile-bio" label="Biografia">
          <textarea id="profile-bio" name="bio" value={profile.bio} onChange={updateProfile} rows="5" maxLength={500} placeholder="Conte um pouco sobre sua trajetória e objetivos no esporte." className="search-input profile-bio-input" />
        </FormField>
        <button type="submit" className="btn-primary btn-full">Salvar perfil</button>
      </form>
    </div>}
  </section>;
}
