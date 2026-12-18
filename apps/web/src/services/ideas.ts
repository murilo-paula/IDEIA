import type {
  Comment,
  CreateCommentPayload,
  CreateIdeaPayload,
  Idea,
  LikeResponse,
  ListIdeasParams,
  PaginatedResponse,
} from "../types/api";
import { api } from "./api";

export async function listIdeas(params: ListIdeasParams): Promise<PaginatedResponse<Idea>> {
  const response = await api.get<PaginatedResponse<Idea>>("/ideas", { params });
  return response.data;
}

export async function getIdea(id: string): Promise<Idea> {
  const response = await api.get<Idea>(`/ideas/${id}`);
  return response.data;
}

export async function createIdea(payload: CreateIdeaPayload): Promise<Idea> {
  const response = await api.post<Idea>("/ideas", payload);
  return response.data;
}

export async function likeIdea(id: string): Promise<LikeResponse> {
  const response = await api.post<LikeResponse>(`/ideas/${id}/likes`);
  return response.data;
}

export async function unlikeIdea(id: string): Promise<LikeResponse> {
  const response = await api.delete<LikeResponse>(`/ideas/${id}/likes`);
  return response.data;
}

export async function listComments(
  ideaId: string,
  params: { limit?: number; offset?: number } = {},
): Promise<PaginatedResponse<Comment>> {
  const response = await api.get<PaginatedResponse<Comment>>(`/ideas/${ideaId}/comments`, { params });
  return response.data;
}

export async function createComment(
  ideaId: string,
  payload: CreateCommentPayload,
): Promise<Comment> {
  const response = await api.post<Comment>(`/ideas/${ideaId}/comments`, payload);
  return response.data;
}
