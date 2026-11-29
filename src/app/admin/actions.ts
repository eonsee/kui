"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  createArticle,
  createCategory,
  createWork,
  deleteArticle,
  deleteCategory,
  deleteWork,
  saveProfile,
  updateArticle,
  updateCategory,
  updateWork,
} from "@/lib/db/content";
import type {
  ArticleInput,
  CategoryInput,
  ProfileInput,
  WorkInput,
} from "@/lib/db/types";
import {
  destroySession,
  findAdmin,
  requireAdmin,
  updatePassword,
} from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { saveUpload } from "@/lib/uploads";

const TAGS = ["profile", "articles", "works", "categories"];

function revalidateSite() {
  for (const tag of TAGS) revalidateTag(tag, "max");
  revalidatePath("/", "layout");
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function int(formData: FormData, key: string, fallback = 0): number {
  const value = Number.parseInt(text(formData, key), 10);
  return Number.isFinite(value) ? value : fallback;
}

function nullableInt(formData: FormData, key: string): number | null {
  const raw = text(formData, key);
  if (!raw) return null;
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? value : null;
}

function bool(formData: FormData, key: string): boolean {
  return formData.get(key) != null;
}

function backWithError(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

async function resolveCover(
  formData: FormData,
  current: string,
  backTo: string,
): Promise<string> {
  const file = formData.get("coverFile");
  if (!(file instanceof File) || file.size === 0) return current;

  try {
    return await saveUpload(file);
  } catch (error) {
    backWithError(
      backTo,
      error instanceof Error ? error.message : "图片上传失败",
    );
  }
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function saveArticleAction(formData: FormData) {
  await requireAdmin();

  const id = int(formData, "id");
  const backTo = id ? `/admin/articles/${id}` : "/admin/articles/new";
  const title = text(formData, "title");

  if (!title) backWithError(backTo, "标题不能为空");

  const cover = await resolveCover(formData, text(formData, "cover"), backTo);

  const input: ArticleInput = {
    title,
    summary: text(formData, "summary"),
    content: text(formData, "content"),
    cover,
    categoryId: nullableInt(formData, "categoryId"),
    author: text(formData, "author"),
    readTime: nullableInt(formData, "readTime"),
    views: int(formData, "views", 0),
    isRecommend: bool(formData, "isRecommend"),
    isTop: bool(formData, "isTop"),
    status: int(formData, "status", 1),
    createTime: text(formData, "createTime"),
  };

  if (id) {
    updateArticle(id, input);
  } else {
    createArticle(input);
  }

  revalidateSite();
  redirect("/admin/articles");
}

export async function deleteArticleAction(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  if (id) deleteArticle(id);
  revalidateSite();
  redirect("/admin/articles");
}

export async function saveWorkAction(formData: FormData) {
  await requireAdmin();

  const id = int(formData, "id");
  const backTo = id ? `/admin/works/${id}` : "/admin/works/new";
  const title = text(formData, "title");

  if (!title) backWithError(backTo, "标题不能为空");

  const cover = await resolveCover(formData, text(formData, "cover"), backTo);

  const input: WorkInput = {
    title,
    description: text(formData, "description"),
    cover,
    images: text(formData, "images"),
    categoryId: nullableInt(formData, "categoryId"),
    link: text(formData, "link"),
    github: text(formData, "github"),
    isRecommend: bool(formData, "isRecommend"),
    sort: int(formData, "sort", 0),
    createTime: text(formData, "createTime"),
  };

  if (id) {
    updateWork(id, input);
  } else {
    createWork(input);
  }

  revalidateSite();
  redirect("/admin/works");
}

export async function deleteWorkAction(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  if (id) deleteWork(id);
  revalidateSite();
  redirect("/admin/works");
}

export async function saveCategoryAction(formData: FormData) {
  await requireAdmin();

  const id = int(formData, "id");
  const name = text(formData, "name");

  if (!name) backWithError("/admin/categories", "分类名称不能为空");

  const input: CategoryInput = {
    name,
    code: text(formData, "code"),
    type: int(formData, "type", 1),
    sort: int(formData, "sort", 0),
  };

  if (id) {
    updateCategory(id, input);
  } else {
    createCategory(input);
  }

  revalidateSite();
  redirect("/admin/categories");
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = int(formData, "id");
  if (id) deleteCategory(id);
  revalidateSite();
  redirect("/admin/categories");
}

export async function saveProfileAction(formData: FormData) {
  await requireAdmin();

  let avatar = text(formData, "avatar");
  const file = formData.get("avatarFile");

  if (file instanceof File && file.size > 0) {
    try {
      avatar = await saveUpload(file);
    } catch (error) {
      backWithError(
        "/admin/profile",
        error instanceof Error ? error.message : "头像上传失败",
      );
    }
  }

  const input: ProfileInput = {
    name: text(formData, "name"),
    avatar,
    bio: text(formData, "bio"),
    title: text(formData, "title"),
    location: text(formData, "location"),
    email: text(formData, "email"),
    github: text(formData, "github"),
    gitee: text(formData, "gitee"),
    website: text(formData, "website"),
    twitter: text(formData, "twitter"),
    weibo: text(formData, "weibo"),
    juejin: text(formData, "juejin"),
  };

  saveProfile(input);
  revalidateSite();
  redirect("/admin/profile?saved=1");
}

export async function changePasswordAction(formData: FormData) {
  const session = await requireAdmin();

  const current = text(formData, "currentPassword");
  const next = text(formData, "newPassword");
  const confirm = text(formData, "confirmPassword");

  if (next.length < 8) backWithError("/admin/profile", "新密码至少 8 位");
  if (next !== confirm) backWithError("/admin/profile", "两次输入的新密码不一致");

  const admin = findAdmin(session.username);
  if (!admin || !verifyPassword(current, admin.password_hash)) {
    backWithError("/admin/profile", "当前密码不正确");
  }

  updatePassword(session.adminId, hashPassword(next));
  await destroySession();
  redirect("/admin/login?changed=1");
}
