export type BackendProfile = {
  id: number;
  name?: string | null;
  avatar?: string | null;
  bio?: string | null;
  title?: string | null;
  location?: string | null;
  email?: string | null;
  github?: string | null;
  gitee?: string | null;
  website?: string | null;
  twitter?: string | null;
  weibo?: string | null;
  juejin?: string | null;
};

export type BackendArticle = {
  id: number;
  title?: string | null;
  summary?: string | null;
  content?: string | null;
  cover?: string | null;
  categoryId?: number | null;
  author?: string | null;
  readTime?: number | null;
  views?: number | null;
  isRecommend?: number | null;
  isTop?: number | null;
  status?: number | null;
  createTime?: string | null;
};

export type BackendWork = {
  id: number;
  title?: string | null;
  description?: string | null;
  cover?: string | null;
  images?: string | null;
  categoryId?: number | null;
  link?: string | null;
  github?: string | null;
  isRecommend?: number | null;
  sort?: number | null;
  createTime?: string | null;
};

export type BackendCategory = {
  id: number;
  name?: string | null;
  code?: string | null;
  type?: number | null;
  sort?: number | null;
};

export type ProfileInput = {
  name: string;
  avatar: string;
  bio: string;
  title: string;
  location: string;
  email: string;
  github: string;
  gitee: string;
  website: string;
  twitter: string;
  weibo: string;
  juejin: string;
};

export type ArticleInput = {
  title: string;
  summary: string;
  content: string;
  cover: string;
  categoryId: number | null;
  author: string;
  readTime: number | null;
  views: number;
  isRecommend: boolean;
  isTop: boolean;
  status: number;
  createTime: string;
};

export type WorkInput = {
  title: string;
  description: string;
  cover: string;
  images: string;
  categoryId: number | null;
  link: string;
  github: string;
  isRecommend: boolean;
  sort: number;
  createTime: string;
};

export type CategoryInput = {
  name: string;
  code: string;
  type: number;
  sort: number;
};
