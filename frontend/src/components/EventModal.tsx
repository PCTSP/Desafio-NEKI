import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Props = {
  open: boolean;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (payload: { title: string; eventDate: string; location: string; image: File }) => Promise<void>;
};

type FieldErrors = {
  title?: string;
  eventDate?: string;
  location?: string;
  image?: string;
};

export function EventModal({ open, loading, error, onClose, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  useEffect(() => {
    if (!open) {
      setTitle("");
      setEventDate("");
      setLocation("");
      setImage(null);
      setFieldErrors({});
      setShowDiscardConfirm(false);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  function hasUnsavedChanges() {
    return title.trim().length > 0 || eventDate.length > 0 || location.trim().length > 0 || image !== null;
  }

  function handleCloseRequest() {
    if (hasUnsavedChanges()) {
      setShowDiscardConfirm(true);
      return;
    }

    onClose();
  }

  function handleDiscardConfirm() {
    setShowDiscardConfirm(false);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextFieldErrors: FieldErrors = {};
    if (!title.trim()) {
      nextFieldErrors.title = "Informe o nome do evento.";
    }
    if (!eventDate) {
      nextFieldErrors.eventDate = "Informe a data do evento.";
    } else if (isPastDate(eventDate)) {
      nextFieldErrors.eventDate = "A data do evento nao pode ser anterior a data atual.";
    }
    if (!location.trim()) {
      nextFieldErrors.location = "Informe a localizacao do evento.";
    }
    if (!image) {
      nextFieldErrors.image = "Selecione uma imagem para o evento.";
    }

    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0 || !image) {
      return;
    }

    await onSave({ title, eventDate, location, image });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <span className="badge">Novo evento</span>
            <h2>Adicionar Evento</h2>
          </div>
          <button type="button" className="ghost-button" onClick={handleCloseRequest}>
            Fechar
          </button>
        </div>

        <div className={`modal-body ${showDiscardConfirm ? "modal-body-blocked" : ""}`}>
          <form className="modal-form" onSubmit={handleSubmit}>
            <label>
              Nome do evento
              <input
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setFieldErrors((current) => ({ ...current, title: undefined }));
                }}
              />
              {fieldErrors.title ? <small>{fieldErrors.title}</small> : null}
            </label>

            <label>
              Data
              <input
                type="date"
                value={eventDate}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setEventDate(nextValue);
                  setFieldErrors((current) => ({
                    ...current,
                    eventDate: isPastDate(nextValue)
                      ? "A data do evento nao pode ser anterior a data atual."
                      : undefined
                  }));
                }}
              />
              {fieldErrors.eventDate ? <small>{fieldErrors.eventDate}</small> : null}
            </label>

            <label>
              Localizacao
              <input
                type="text"
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value);
                  setFieldErrors((current) => ({ ...current, location: undefined }));
                }}
              />
              {fieldErrors.location ? <small>{fieldErrors.location}</small> : null}
            </label>

            <label>
              Imagem
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  setImage(event.target.files?.[0] ?? null);
                  setFieldErrors((current) => ({ ...current, image: undefined }));
                }}
              />
              {fieldErrors.image ? <small>{fieldErrors.image}</small> : null}
            </label>

            {error ? <div className="feedback error">{error}</div> : null}

            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </form>

          {showDiscardConfirm ? (
            <div className="modal-confirm-overlay">
              <div className="delete-confirm modal-confirm">
              <p>As informacoes do novo evento serao descartadas. Deseja continuar?</p>
              <div className="delete-confirm-actions">
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => setShowDiscardConfirm(false)}
                  disabled={loading}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="danger-button"
                  onClick={handleDiscardConfirm}
                  disabled={loading}
                >
                  Descartar
                </button>
              </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function isPastDate(value: string) {
  if (!value) {
    return false;
  }

  const today = new Date().toISOString().slice(0, 10);
  return value < today;
}
