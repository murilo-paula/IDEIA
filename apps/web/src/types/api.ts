export interface Idea {
  _id: string;
  title: string;
  description: string;
  author: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  likesCount: number;
}

export interface Comment {
  _id: string;
  ideaId: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface LikeResponse {
  liked: boolean;
  changed: boolean;
  likesCount: number;
}

export type IdeaSort = "newest" | "oldest";

export interface ListIdeasParams {
  limit?: number;
  offset?: number;
  tag?: string;
  sort?: IdeaSort;
}

export interface CreateIdeaPayload {
  title: string;
  description: string;
  author: string;
  tags: string[];
}

export interface CreateCommentPayload {
  author: string;
  content: string;
}
