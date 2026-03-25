export type Administrator = {
  id: number;
  name: string;
  email: string;
};

export type AuthPayload = {
  token: string;
  type: string;
  administrator: Administrator;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type EventItem = {
  id: number;
  title: string;
  eventDate: string;
  location: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateEventPayload = {
  title: string;
  eventDate: string;
  location: string;
  image: File;
};

export type UpdateEventPayload = {
  eventDate: string;
  location: string;
};
