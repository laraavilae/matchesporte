import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { Feedback, FormField, PageHeader } from "../components/Layout.jsx";
import { getAvatarUrl, getSupabaseClient } from "../lib/supabase.js";

function DefaultAvatar() {
  return <div className="profile-photo-placeholder" role="img" aria-label="Avatar esportivo padrão">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="42" r="22" />
      <path d="M18 112c2-27 19-43 42-43s40 16 42 43H18Z" />
    </svg>
  </div>;
}

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", type: "success" });

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      try {
        const supabase = getSupabaseClient();
        const [publicResult, privateResult] = await Promise.all([
          supabase.from("profiles")
            .select("display_name, sport, bio, city, position, avatar_path")
            .eq("user_id", user.id)
            .maybeSingle(),
          supabase.from("private_profiles")
            .select("phone")
            .eq("user_id", user.id)
            .maybeSingle(),
        ]);
        if (publicResult.error) throw publicResult.error;
        if (privateResult.error) throw privateResult.error;
        if (!publicResult.data) throw new Error("Perfil não encontrado. Tente sair e entrar novamente.");
        if (!active) return;
        setProfile({
          ...publicResult.data,
          phone: privateResult.data?.phone || "",
          email: user.email || "",
          sport: publicResult.data.sport || "",
          bio: publicResult.data.bio || "",
          city: publicResult.data.city || "",
          position: publicResult.data.position || "",
        });
        setFeedback({ message: "", type: "success" });
      } catch (error) {
        if (active) {
          setFeedback({
            message: error instanceof Error ? error.message : "Não foi possível carregar o perfil.",
            type: "error",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => { active = false; };
  }, [user]);

  function updateProfile(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setFeedback({ message: "", type: "success" });
    try {
      const supabase = getSupabaseClient();
      const { error: publicError } = await supabase.from("profiles").upsert({
        user_id: user.id,
        display_name: profile.display_name.trim(),
        sport: profile.sport || null,
        bio: profile.bio.trim(),
        city: profile.city.trim() || null,
        position: profile.position.trim() || null,
      }, { onConflict: "user_id" });
      if (publicError) throw publicError;

      const { error: privateError } = await supabase.from("private_profiles").upsert({
        user_id: user.id,
        phone: profile.phone.trim() || null,
      }, { onConflict: "user_id" });
      if (privateError) throw privateError;

      setFeedback({ message: "Perfil atualizado com sucesso!", type: "success" });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Não foi possível salvar o perfil.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFeedback({ message: "Use uma imagem JPEG, PNG ou WebP.", type: "error" });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFeedback({ message: "A imagem deve ter no máximo 8 MB.", type: "error" });
      return;
    }

    setSaving(true);
    setFeedback({ message: "", type: "success" });
    try {
      const supabase = getSupabaseClient();
      const extension = file.type.split("/")[1];
      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;

      const { error: profileError } = await supabase.from("profiles")
        .update({ avatar_path: path })
        .eq("user_id", user.id);
      if (profileError) {
        const { error: cleanupError } = await supabase.storage.from("avatars").remove([path]);
        if (cleanupError) {
          throw new Error(`${profileError.message} A foto enviada também não pôde ser removida: ${cleanupError.message}`);
        }
        throw profileError;
      }
      setProfile((current) => ({ ...current, avatar_path: path }));
      setFeedback({ message: "Foto de perfil atualizada.", type: "success" });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Não foi possível enviar a foto.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function removePhoto() {
    if (!profile.avatar_path) return;
    setSaving(true);
    setFeedback({ message: "", type: "success" });
    try {
      const supabase = getSupabaseClient();
      const { error: profileError } = await supabase.from("profiles")
        .update({ avatar_path: null })
        .eq("user_id", user.id);
      if (profileError) throw profileError;

      const { error: storageError } = await supabase.storage.from("avatars").remove([profile.avatar_path]);
      setProfile((current) => ({ ...current, avatar_path: null }));
      if (storageError) throw storageError;
      setFeedback({ message: "Foto removida.", type: "success" });
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Não foi possível remover a foto.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  const avatarUrl = getAvatarUrl(profile?.avatar_path);

  return <section className="main-content-page profile-page">
    <PageHeader badge="Minha Conta" title="Perfil" />
    {loading
      ? <p>Carregando perfil...</p>
      : !profile
        ? <Feedback {...feedback} />
        : <div className="profile-layout">
          <aside className="profile-summary">
            {avatarUrl
              ? <img className="profile-photo" src={avatarUrl} alt={`Foto de perfil de ${profile.display_name}`} />
              : <DefaultAvatar />}
            <h2>{profile.display_name || "Seu nome"}</h2>
            <p className="profile-summary-sport">{profile.sport || "Modalidade não informada"}</p>
            <p className="profile-summary-bio">{profile.bio || "Adicione uma biografia para contar um pouco sobre você."}</p>
            <label className="profile-photo-control">
              Trocar foto de perfil
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} disabled={saving} aria-label="Escolher foto de perfil" />
            </label>
            {profile.avatar_path && <button className="profile-remove-photo" type="button" onClick={removePhoto} disabled={saving}>Remover foto</button>}
          </aside>
          <form className="profile-form" onSubmit={saveProfile}>
            <h2>Informações pessoais</h2>
            <Feedback {...feedback} />
            <FormField id="profile-name" label="Nome">
              <input id="profile-name" name="display_name" type="text" value={profile.display_name || ""} onChange={updateProfile} required maxLength={100} className="search-input" />
            </FormField>
            <FormField id="profile-email" label="E-mail">
              <input id="profile-email" type="email" value={profile.email} readOnly className="search-input" />
            </FormField>
            <FormField id="profile-phone" label="Telefone">
              <input id="profile-phone" name="phone" type="tel" value={profile.phone} onChange={updateProfile} className="search-input" />
            </FormField>
            <FormField id="profile-sport" label="Modalidade">
              <select id="profile-sport" name="sport" value={profile.sport} onChange={updateProfile} className="filter-select">
                <option value="">Selecione sua modalidade</option>
                <option>Futebol</option><option>Futsal</option><option>Basquete</option>
                <option>Vôlei</option><option>Handebol</option><option>Atletismo</option>
                <option>Natação</option><option>Outra</option>
              </select>
            </FormField>
            <FormField id="profile-position" label="Posição">
              <input id="profile-position" name="position" type="text" value={profile.position} onChange={updateProfile} maxLength={100} className="search-input" />
            </FormField>
            <FormField id="profile-city" label="Cidade">
              <input id="profile-city" name="city" type="text" value={profile.city} onChange={updateProfile} maxLength={150} className="search-input" />
            </FormField>
            <FormField id="profile-bio" label="Biografia">
              <textarea id="profile-bio" name="bio" value={profile.bio} onChange={updateProfile} rows="5" maxLength={500} placeholder="Conte um pouco sobre sua trajetória e objetivos no esporte." className="search-input profile-bio-input" />
            </FormField>
            <button type="submit" className="btn-primary btn-full" disabled={saving}>{saving ? "Salvando..." : "Salvar perfil"}</button>
          </form>
        </div>}
  </section>;
}
