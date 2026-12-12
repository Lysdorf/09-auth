import { cookies } from "next/headers";
import "server-only";
import type { AxiosResponse } from "axios";
import type { Note } from "../../types/note";
import type { User } from "../../types/user";
import api from "./api";
import {
  normalizeNotesResponse,
  type FetchNotesParams,
  type FetchNotesResponse,
  type SessionResponse,
} from "./clientApi";

async function cookieHeader() {
  return (await cookies()).toString();
}
export async function fetchNotes(
  params: FetchNotesParams,
): Promise<FetchNotesResponse> {
  const { data } = await api.get<
    Note[] | { notes: Note[]; totalPages?: number }
  >("/notes", { params, headers: { Cookie: await cookieHeader() } });
  return normalizeNotesResponse(data);
}
export async function fetchNoteById(id: string): Promise<Note> {
  const { data } = await api.get<Note>(`/notes/${id}`, {
    headers: { Cookie: await cookieHeader() },
  });
  return data;
}
export async function getMe(): Promise<User> {
  const { data } = await api.get<User>("/users/me", {
    headers: { Cookie: await cookieHeader() },
  });
  return data;
}
export async function checkSession(
  cookie?: string,
): Promise<AxiosResponse<SessionResponse>> {
  return api.get<SessionResponse>("/auth/session", {
    headers: { Cookie: cookie ?? (await cookieHeader()) },
  });
}
