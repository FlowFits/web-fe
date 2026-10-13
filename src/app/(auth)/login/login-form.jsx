"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, LockKeyhole, Mail } from "lucide-react";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  return <form className="login-form" action="/dashboard">
    <label>Email<input type="email" name="email" placeholder="name@gmail.com" autoComplete="email" required /><Mail className="input-icon icon" /></label>
    <label>Kata sandi<div className="password-input"><input type={showPassword ? "text" : "password"} name="password" placeholder="Masukkan kata sandi" autoComplete="current-password" required /><LockKeyhole className="input-icon icon" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="show-password">{showPassword ? "Sembunyikan" : "Tampilkan"}</button></div></label>
    <div className="form-options"><label className="remember"><input type="checkbox" defaultChecked /><span><Check className="check-icon" /></span> Ingat saya</label><Link href="/login">Lupa kata sandi?</Link></div>
    <button type="submit" className="button button-primary login-submit">Masuk <ArrowUpRight className="icon" /></button>
  </form>;
}
