import { useState } from "react";
import { resolveImageUrl } from "../services/api";
import type { EventItem } from "../types";

type Props = {
  event: EventItem;
  onUpdate: (eventId: number, payload: { eventDate: string; location: string }) => Promise<void>;
  onDelete: (eventId: number) => Promise<void>;
};

export function EventCard({ event, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [eventDate, setEventDate] = useState(event.eventDate);
  const [location, setLocation] = useState(event.location);
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  function handleToggleEdit() {
    if (editing) {
      setEventDate(event.eventDate);
      setLocation(event.location);
      setDateError(null);
    }

    setEditing((current) => !current);
  }

  async function handleSave() {
    if (isPastDate(eventDate)) {
      setDateError("A data do evento nao pode ser anterior a data atual.");
      return;
    }

    setLoading(true);
    try {
      await onUpdate(event.id, { eventDate, location });
      setDateError(null);
      setEditing(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    setLoading(true);
    try {
      await onDelete(event.id);
      setShowDeleteConfirm(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="event-card">
      {imageError ? (
        <div className="event-image event-image-fallback">
          <span className="badge">Sem imagem</span>
          <strong>{event.title}</strong>
        </div>
      ) : (
        <img
          className="event-image"
          src={resolveImageUrl(event.imageUrl)}
          alt={event.title}
          onError={() => setImageError(true)}
        />
      )}

      <div className="event-content">
        <div className="event-heading">
          <div>
            <span className="badge">Evento</span>
            <h3>{event.title}</h3>
          </div>
          <div className="event-actions">
            <button type="button" className="ghost-button" onClick={handleToggleEdit}>
              {editing ? "Cancelar" : "Editar"}
            </button>
            <button
              type="button"
              className="danger-button"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={loading}
            >
              Excluir
            </button>
          </div>
        </div>

        <div className="event-fields">
          <label>
            Data
            <input
              type="date"
              value={eventDate}
              disabled={!editing}
              onChange={(event) => {
                const nextValue = event.target.value;
                setEventDate(nextValue);
                setDateError(
                  isPastDate(nextValue) ? "A data do evento nao pode ser anterior a data atual." : null
                );
              }}
            />
            {dateError ? <small>{dateError}</small> : null}
          </label>

          <label>
            Localização
            <input
              type="text"
              value={location}
              disabled={!editing}
              onChange={(event) => setLocation(event.target.value)}
            />
          </label>
        </div>

        <div className="event-footer">
          <small>Criado em {new Date(event.createdAt).toLocaleDateString("pt-BR")}</small>
          {editing ? (
            <button type="button" className="primary-button" onClick={handleSave} disabled={loading}>
              {loading ? "Salvando..." : "Salvar alteracoes"}
            </button>
          ) : null}
        </div>

        {showDeleteConfirm ? (
          <div className="delete-confirm">
            <p>O evento sera excluido. Deseja continuar?</p>
            <div className="delete-confirm-actions">
              <button
                type="button"
                className="ghost-button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={loading}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="danger-button"
                onClick={handleDelete}
                disabled={loading}
              >
                {loading ? "Excluindo..." : "Excluir evento"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}

function isPastDate(value: string) {
  if (!value) {
    return false;
  }

  const today = new Date().toISOString().slice(0, 10);
  return value < today;
}
