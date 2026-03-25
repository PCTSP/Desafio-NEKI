import type {
  AuthPayload,
  CreateEventPayload,
  EventItem,
  LoginPayload,
  RegisterPayload,
  UpdateEventPayload
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

type ApiErrorPayload = {
  message?: string;
  fieldErrors?: Record<string, string>;
};

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  }

  const payload = (await response.json().catch(() => ({}))) as ApiErrorPayload;
  const error = new Error(payload.message ?? "Nao foi possivel concluir a requisicao.");
  (error as Error & { fieldErrors?: Record<string, string> }).fieldErrors = payload.fieldErrors;
  throw error;
}

export async function register(payload: RegisterPayload) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseResponse<{ message: string }>(response);
}

export async function login(payload: LoginPayload) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseResponse<AuthPayload>(response);
}

export async function getEvents(token: string) {
  const response = await fetch(`${API_BASE_URL}/events`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return parseResponse<EventItem[]>(response);
}

export async function createEvent(token: string, payload: CreateEventPayload) {
  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("eventDate", payload.eventDate);
  formData.append("location", payload.location);
  formData.append("image", payload.image);

  const response = await fetch(`${API_BASE_URL}/events`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  return parseResponse<EventItem>(response);
}

export async function updateEvent(token: string, eventId: number, payload: UpdateEventPayload) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  return parseResponse<EventItem>(response);
}

export async function deleteEvent(token: string, eventId: number) {
  const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  return parseResponse<{ message: string }>(response);
}

export function resolveImageUrl(imageUrl: string) {
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${API_BASE_URL}${imageUrl}`;
}
