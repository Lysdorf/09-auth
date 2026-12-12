import type { Note, NoteTag } from "../../types/note";
import type { User } from "../../types/user";
import api from "./api";

export interface FetchNotesParams {
  page: number;
  perPage: number;
  tag?: string;
  search?: string;
}
export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}
type NotesApiResponse = Note[] | { notes: Note[]; totalPages?: number };
export interface CreateNoteData {
  title: string;
  content: string;
  tag: NoteTag;
}
export interface Credentials {
  email: string;
  password: string;
}
export interface SessionResponse {
  success: boolean;
}

export function normalizeNotesResponse(
  response: NotesApiResponse,
): FetchNotesResponse {
  if (Array.isArray(response)) return { notes: response, totalPages: 1 };
  return { notes: response.notes, totalPages: response.totalPages ?? 1 };
}

export async function fetchNotes(
  params: FetchNotesParams,
): Promise<FetchNotesResponse> {
  const { data } = await api.get<NotesApiResponse>("/notes", { params });
  return normalizeNotesResponse(data);
}
export async function fetchNoteById(id: string): Promise<Note> {
  const { data } = await api.get<Note>(`/notes/${id}`);
  return data;
}
export async function createNote(note: CreateNoteData): Promise<Note> {
  const { data } = await api.post<Note>("/notes", note);
  return data;
}
export async function deleteNote(id: string): Promise<Note> {
  const { data } = await api.delete<Note>(`/notes/${id}`);
  return data;
}
export async function register(credentials: Credentials): Promise<User> {
  const { data } = await api.post<User>("/auth/register", credentials);
  return data;
}
export async function login(credentials: Credentials): Promise<User> {
  const { data } = await api.post<User>("/auth/login", credentials);
  return data;
}
export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}
export async function checkSession(): Promise<SessionResponse> {
  const { data } = await api.get<SessionResponse>("/auth/session");
  return data;
}
export async function getMe(): Promise<User> {
  const { data } = await api.get<User>("/users/me");
  return data;
}
export async function updateMe(
  user: Partial<Pick<User, "username">>,
): Promise<User> {
  const { data } = await api.patch<User>("/users/me", user);
  return data;
}
