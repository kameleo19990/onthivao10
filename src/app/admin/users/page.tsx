import { getAllUsers } from "@/lib/authStore";
import { addUserAction, deleteUserAction } from "@/lib/userActions";

export default function AdminUsersPage() {
  const users = getAllUsers();

  return (
    <div className="stack" style={{ marginTop: 32 }}>
      <div>
        <h1>Quản lý Tài khoản (Admin)</h1>
        <p className="lede">Thêm mới, hoặc khóa tài khoản của khách hàng.</p>
      </div>

      <div className="grid-2">
        <form action={addUserAction} className="card stack">
          <h3 style={{ marginTop: 0 }}>Thêm Khách hàng mới</h3>
          <div className="field">
            <label>Tên đăng nhập (username)</label>
            <input name="username" required />
          </div>
          <div className="field">
            <label>Mật khẩu (Gửi cho khách)</label>
            <input name="password" type="password" required />
          </div>
          <button className="btn btn-primary" type="submit">Cấp tài khoản mới</button>
        </form>

        <div className="card stack">
          <h3 style={{ marginTop: 0 }}>Danh sách Khách hàng ({users.length})</h3>
          <div className="stack">
            {users.map((u: any) => (
              <div key={u.id} className="row" style={{ padding: "8px 0", borderBottom: "1px solid var(--border-color)", justifyContent: "space-between" }}>
                <div>
                  <b>{u.username}</b> {u.id === "admin" ? <span className="tag" style={{ marginLeft: 6 }}>Super Admin</span> : null}
                </div>
                {u.id !== "admin" && (
                  <form action={deleteUserAction}>
                     <input type="hidden" name="id" value={u.id} />
                     <button type="submit" className="btn btn-danger" style={{ padding: "4px 8px" }}>Khóa / Xóa</button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
