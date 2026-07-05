"use server";
import { addUser, deleteUser } from "./authStore";
import { requireAuth } from "./authHelper";
import { revalidatePath } from "next/cache";

export async function addUserAction(formData: FormData) {
  const adminId = await requireAuth();
  if (adminId !== "admin") throw new Error("Chỉ có admin mới được thực hiện thao tác này!");
  
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  if (!username || !password) throw new Error("Vui lòng điền đủ thông tin!");
  
  addUser(username, password);
  revalidatePath("/admin/users");
}

export async function deleteUserAction(formData: FormData) {
  const adminId = await requireAuth();
  if (adminId !== "admin") throw new Error("Chỉ có admin mới được thực hiện thao tác này!");

  const id = formData.get("id") as string;
  if (!id) throw new Error("Lỗi tham số!");

  deleteUser(id);
  revalidatePath("/admin/users");
}
