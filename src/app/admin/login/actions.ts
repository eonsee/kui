"use server";

import { redirect } from "next/navigation";
import { findAdmin, createSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";

export type LoginState = {
  error: string;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "请输入用户名和密码" };
  }

  const admin = findAdmin(username);

  if (!admin || !verifyPassword(password, admin.password_hash)) {
    // Slow down brute-force attempts a little.
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { error: "用户名或密码不正确" };
  }

  await createSession(admin.id);
  redirect("/admin");
}
