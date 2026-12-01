import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, UserRoundPen, X } from "lucide-react";

export default function EditUserDialog({ user, onClose, onSubmit }) {
  const dialog = useRef(null);
  const [fullName, setFullName] = useState(user.fullName || "");
  const [username, setUsername] = useState(user.username || "");
  const [newPassword, setNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { dialog.current?.showModal(); }, []);
  const submit = async (event) => {
    event.preventDefault(); setError("");
    if (!fullName.trim() || !username.trim()) { setError("Name and username are required."); return; }
    if (newPassword && (newPassword !== newPassword.trim() || new TextEncoder().encode(newPassword).length > 72)) { setError("Use a password of up to 72 UTF-8 bytes without leading or trailing spaces."); return; }
    if (user.role === "admin" && !currentPassword) { setError("Enter your current admin password."); return; }
    setBusy(true);
    try { await onSubmit(user._id, { fullName: fullName.trim(), username: username.trim(), ...(newPassword ? { newPassword } : {}), ...(user.role === "admin" ? { currentPassword } : {}) }); onClose(); }
    catch (err) { setError(err.response?.data?.message || "Unable to update the user. Please try again."); }
    finally { setBusy(false); }
  };
  return <dialog ref={dialog} className="reset-dialog employee-account-dialog" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}><form onSubmit={submit}>
    <div className="reset-dialog-header"><span className="reset-dialog-icon"><UserRoundPen size={20} /></span><button type="button" className="icon-button" onClick={onClose} disabled={busy} aria-label="Close"><X size={18} /></button></div>
    <h2>Edit {user.role === "admin" ? "admin" : "employee"}</h2><p>Update the account details. Leave the new password blank to keep it unchanged.</p>
    <label htmlFor="managed-full-name">Full name</label><input id="managed-full-name" value={fullName} onChange={e => setFullName(e.target.value)} required />
    <label htmlFor="managed-username">Username</label><input id="managed-username" value={username} onChange={e => setUsername(e.target.value)} autoComplete="off" required />
    <label htmlFor="managed-new-password">New password (optional)</label><div className="reset-password-field"><input id="managed-new-password" type={visible ? "text" : "password"} autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide new password" : "Show new password"}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
    {user.role === "admin" && <><label htmlFor="managed-current-password">Your current admin password</label><input id="managed-current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required /></>}
    {newPassword && <p className="mt-2 text-sm">Changing a password signs out the affected user’s existing sessions.</p>}
    {error && <p role="alert" className="reset-error">{error}</p>}
    <div className="reset-dialog-actions"><button type="button" onClick={onClose} disabled={busy}>Cancel</button><button type="submit" disabled={busy}>{busy ? "Saving..." : "Save changes"}</button></div>
  </form></dialog>;
}
