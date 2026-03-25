import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { AuthForm } from "./components/AuthForm";
import { EventCard } from "./components/EventCard";
import { EventModal } from "./components/EventModal";
import { usePersistentState } from "./hooks/usePersistentState";
import { createEvent, deleteEvent, getEvents, login, register, updateEvent } from "./services/api";
import type { AuthPayload, EventItem } from "./types";

type AuthMode = "login" | "register";
type LoginFormState = { email: string; password: string; rememberPassword: boolean };
type RegisterFormState = { name: string; email: string; password: string; confirmPassword: string };

const STORAGE_KEYS = {
  auth: "event-admin-auth",
  savedLogin: "event-admin-saved-login"
};

function App() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [auth, setAuth] = usePersistentState<AuthPayload | null>(STORAGE_KEYS.auth, null);
  const [savedLogin, setSavedLogin] = usePersistentState<LoginFormState>(STORAGE_KEYS.savedLogin, {
    email: "",
    password: "",
    rememberPassword: false
  });
  const [loginForm, setLoginForm] = useState<LoginFormState>(savedLogin);
  const [registerForm, setRegisterForm] = useState<RegisterFormState>({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>();

  useEffect(() => {
    setLoginForm(savedLogin);
  }, [savedLogin]);

  useEffect(() => {
    if (!auth?.token) {
      setEvents([]);
      return;
    }

    void loadEvents(auth.token);
  }, [auth]);

  async function loadEvents(token: string) {
    setEventsLoading(true);
    setError(null);
    try {
      const data = await getEvents(token);
      setEvents(data.sort(sortEvents));
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setEventsLoading(false);
    }
  }

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);
    setFieldErrors(undefined);

    try {
      if (mode === "register") {
        const nextFieldErrors: Record<string, string> = {};
        if (!registerForm.name.trim()) {
          nextFieldErrors.name = "Preencha este campo.";
        }
        if (!registerForm.email.trim()) {
          nextFieldErrors.email = "Preencha este campo.";
        }
        if (!registerForm.password) {
          nextFieldErrors.password = "Preencha este campo.";
        }
        if (!registerForm.confirmPassword) {
          nextFieldErrors.confirmPassword = "Preencha este campo.";
        }
        if (Object.keys(nextFieldErrors).length > 0) {
          setFieldErrors(nextFieldErrors);
          return;
        }

        if (registerForm.password !== registerForm.confirmPassword) {
          setFieldErrors({ confirmPassword: "Senhas não correspondem." });
          return;
        }

        const response = await register({
          name: registerForm.name,
          email: registerForm.email,
          password: registerForm.password
        });

        setMessage(response.message);
        setMode("login");
        setLoginForm((current) => ({ ...current, email: registerForm.email }));
        setRegisterForm({ name: "", email: "", password: "", confirmPassword: "" });
        return;
      }

      const nextFieldErrors: Record<string, string> = {};
      if (!loginForm.email.trim()) {
        nextFieldErrors.email = "Preencha este campo.";
      }
      if (!loginForm.password) {
        nextFieldErrors.password = "Preencha este campo.";
      }
      if (Object.keys(nextFieldErrors).length > 0) {
        setFieldErrors(nextFieldErrors);
        return;
      }

      const response = await login({ email: loginForm.email, password: loginForm.password });
      setAuth(response);
      if (loginForm.rememberPassword) {
        setSavedLogin(loginForm);
      } else {
        setSavedLogin({ email: "", password: "", rememberPassword: false });
      }
    } catch (requestError) {
      const typedError = requestError as Error & { fieldErrors?: Record<string, string> };
      setError(typedError.message);
      setFieldErrors(typedError.fieldErrors);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateEvent(payload: { title: string; eventDate: string; location: string; image: File }) {
    if (!auth?.token) {
      return;
    }

    setModalLoading(true);
    setModalError(null);
    try {
      const created = await createEvent(auth.token, payload);
      setEvents((current) => [...current, created].sort(sortEvents));
      setModalOpen(false);
    } catch (requestError) {
      setModalError((requestError as Error).message);
    } finally {
      setModalLoading(false);
    }
  }

  async function handleUpdateEvent(eventId: number, payload: { eventDate: string; location: string }) {
    if (!auth?.token) {
      return;
    }

    const updated = await updateEvent(auth.token, eventId, payload);
    setEvents((current) => current.map((item) => (item.id === eventId ? updated : item)).sort(sortEvents));
  }

  async function handleDeleteEvent(eventId: number) {
    if (!auth?.token) {
      return;
    }

    await deleteEvent(auth.token, eventId);
    setEvents((current) => current.filter((item) => item.id !== eventId));
  }

  function handleLogout() {
    setAuth(null);
    setError(null);
    setMessage(null);
  }

  if (!auth) {
    return (
      <AuthForm
        mode={mode}
        loginForm={loginForm}
        registerForm={registerForm}
        loading={loading}
        message={message}
        error={error}
        fieldErrors={fieldErrors}
        onSwitchMode={(nextMode) => {
          setMode(nextMode);
          setError(null);
          setMessage(null);
          setFieldErrors(undefined);
        }}
        onLoginChange={setLoginForm}
        onRegisterChange={setRegisterForm}
        onSubmit={handleAuthSubmit}
      />
    );
  }

  return (
    <>
      <main className="dashboard-shell">
        <header className="dashboard-header">
          <div>
            <span className="badge">Administrador</span>
            <h1>{auth.administrator.name}</h1>
            <p>{auth.administrator.email}</p>
          </div>
          <div className="header-actions">
            <button className="primary-button" type="button" onClick={() => setModalOpen(true)}>
              Adicionar Evento
            </button>
            <button className="ghost-button" type="button" onClick={handleLogout}>
              Sair
            </button>
          </div>
        </header>

        <section className="dashboard-body">
          <div className="section-heading">
            <div>
              <span className="badge">Home de Eventos</span>
              <h2>Seus eventos cadastrados</h2>
            </div>
          </div>

          {error ? <div className="feedback error">{error}</div> : null}
          {eventsLoading ? <div className="loading-card">Carregando eventos...</div> : null}
          {!eventsLoading && events.length === 0 ? (
            <div className="empty-state">
              <h3>Nenhum evento cadastrado</h3>
              <p>Use o botão acima para adicionar o primeiro evento com imagem, data e localização.</p>
            </div>
          ) : null}

          <div className="event-grid">
            {events.map((eventItem) => (
              <EventCard key={eventItem.id} event={eventItem} onUpdate={handleUpdateEvent} onDelete={handleDeleteEvent} />
            ))}
          </div>
        </section>
      </main>

      <EventModal
        open={modalOpen}
        loading={modalLoading}
        error={modalError}
        onClose={() => setModalOpen(false)}
        onSave={handleCreateEvent}
      />
    </>
  );
}

function sortEvents(a: EventItem, b: EventItem) {
  return a.eventDate.localeCompare(b.eventDate);
}

export default App;
