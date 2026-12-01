import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Footer, Header } from "./components/Layout.jsx";
import { useAuth } from "./auth/AuthContext.jsx";
import About from "./pages/About.jsx";
import Auth from "./pages/Auth.jsx";
import Contact from "./pages/Contact.jsx";
import Connections from "./pages/Connections.jsx";
import Home from "./pages/Home.jsx";
import Profile from "./pages/Profile.jsx";
import Players from "./pages/Players.jsx";
import Recovery from "./pages/Recovery.jsx";
import Support from "./pages/Support.jsx";
import Teams from "./pages/Teams.jsx";

function ProtectedPage({ children }) {
  const location = useLocation();
  const { user, loading, authError } = useAuth();

  if (loading) {
    return <PageLayout><main className="main-content-page"><p>Verificando sua sessão...</p></main></PageLayout>;
  }

  if (authError) {
    return <PageLayout><main className="main-content-page"><p className="feedback feedback-error">{authError}</p></main></PageLayout>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

function PageLayout({ children }) {
  return (
    <div className="page-layout">
      <Header />
      <div className="page-content">{children}</div>
      <Footer />
    </div>
  );
}

function ProtectedLayout({ children }) {
  return <ProtectedPage><PageLayout>{children}</PageLayout></ProtectedPage>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<PageLayout><Auth /></PageLayout>} />
      <Route path="/inicio" element={<ProtectedLayout><Home /></ProtectedLayout>} />
      <Route path="/jogadores" element={<ProtectedLayout><Players /></ProtectedLayout>} />
      <Route path="/equipes" element={<ProtectedLayout><Teams /></ProtectedLayout>} />
      <Route path="/conexoes" element={<ProtectedLayout><Connections /></ProtectedLayout>} />
      <Route path="/perfil" element={<ProtectedLayout><Profile /></ProtectedLayout>} />
      <Route path="/suporte" element={<ProtectedLayout><Support /></ProtectedLayout>} />
      <Route path="/sobre" element={<ProtectedLayout><About /></ProtectedLayout>} />
      <Route path="/contato" element={<PageLayout><Contact /></PageLayout>} />
      <Route path="/recuperar-senha" element={<PageLayout><Recovery /></PageLayout>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
