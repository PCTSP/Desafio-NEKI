import type { FormEvent } from "react";
import type { LoginPayload, RegisterPayload } from "../types";

type AuthMode = "login" | "register";
type LoginFormState = LoginPayload & { rememberPassword: boolean };
type RegisterFormState = RegisterPayload & { confirmPassword: string };

type Props = {
  mode: AuthMode;
  loginForm: LoginFormState;
  registerForm: RegisterFormState;
  loading: boolean;
  message: string | null;
  error: string | null;
  fieldErrors?: Record<string, string>;
  onSwitchMode: (mode: AuthMode) => void;
  onLoginChange: (nextState: LoginFormState) => void;
  onRegisterChange: (nextState: RegisterFormState) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function AuthForm(props: Props) {
  const {
    mode,
    loginForm,
    registerForm,
    loading,
    message,
    error,
    fieldErrors,
    onSwitchMode,
    onLoginChange,
    onRegisterChange,
    onSubmit
  } = props;

  return (
    <section className="auth-shell">
      <div className="auth-panel">
        <div className="auth-copy">
          <h1>Sistema de Administração de Eventos</h1>
        </div>

        <form
          className="auth-form"
          onSubmit={onSubmit}
          onInvalid={(event) => event.preventDefault()}
          noValidate
        >
          <div className="auth-toggle">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => onSwitchMode("login")}>
              Entrar
            </button>
            <button type="button" className={mode === "register" ? "active" : ""} onClick={() => onSwitchMode("register")}>
              Cadastrar-se
            </button>
          </div>

          {mode === "login" ? (
            <>
              <label>
                Email do Administrador
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(event) => onLoginChange({ ...loginForm, email: event.target.value })}
                  placeholder="admin@email.com"
                  autoComplete="email"
                />
                {fieldErrors?.email ? <small>{fieldErrors.email}</small> : null}
              </label>

              <label>
                Senha
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) => onLoginChange({ ...loginForm, password: event.target.value })}
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  data-lpignore="true"
                  data-1p-ignore="true"
                />
                {fieldErrors?.password ? <small>{fieldErrors.password}</small> : null}
              </label>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={loginForm.rememberPassword}
                  onChange={(event) =>
                    onLoginChange({ ...loginForm, rememberPassword: event.target.checked })
                  }
                />
                Gravar senha
              </label>
            </>
          ) : (
            <>
              <label>
                Nome do Administrador
                <input
                  type="text"
                  value={registerForm.name}
                  onChange={(event) => onRegisterChange({ ...registerForm, name: event.target.value })}
                  autoComplete="name"
                />
                {fieldErrors?.name ? <small>{fieldErrors.name}</small> : null}
              </label>

              <label>
                Email
                <input
                  type="email"
                  value={registerForm.email}
                  onChange={(event) => onRegisterChange({ ...registerForm, email: event.target.value })}
                  autoComplete="email"
                />
                {fieldErrors?.email ? <small>{fieldErrors.email}</small> : null}
              </label>

              <label>
                Senha
                <input
                  type="password"
                  value={registerForm.password}
                  onChange={(event) => onRegisterChange({ ...registerForm, password: event.target.value })}
                  autoComplete="new-password"
                  data-lpignore="true"
                  data-1p-ignore="true"
                />
                {fieldErrors?.password ? <small>{fieldErrors.password}</small> : null}
              </label>

              <label>
                Confirmar Senha
                <input
                  type="password"
                  value={registerForm.confirmPassword}
                  onChange={(event) =>
                    onRegisterChange({ ...registerForm, confirmPassword: event.target.value })
                  }
                  autoComplete="new-password"
                  data-lpignore="true"
                  data-1p-ignore="true"
                />
                {fieldErrors?.confirmPassword ? <small>{fieldErrors.confirmPassword}</small> : null}
              </label>
            </>
          )}

          {message ? <div className="feedback success">{message}</div> : null}
          {error ? <div className="feedback error">{error}</div> : null}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Processando..." : mode === "login" ? "Entrar" : "Cadastrar-se"}
          </button>
        </form>
      </div>
    </section>
  );
}
