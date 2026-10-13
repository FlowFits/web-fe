"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Eye, EyeOff, LockKeyhole, Mail, Smartphone, UserRound } from "lucide-react";

const focuses = ["Strength", "Fat loss", "Mobility", "Rehab"];

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedFocuses, setSelectedFocuses] = useState([]);
  const toggleFocus = (focus) => setSelectedFocuses((current) => current.includes(focus) ? current.filter((item) => item !== focus) : [...current, focus]);
  return <form className="login-form register-form" action="/dashboard">
    <label>Nama lengkap<input type="text" name="name" placeholder="Nama Anda" autoComplete="name" required /><UserRound className="input-icon icon" /></label>
    <label>Email<input type="email" name="email" placeholder="nama@email.com" autoComplete="email" required /><Mail className="input-icon icon" /></label>
    <label>WhatsApp<input type="tel" name="phone" placeholder="0812 3456 7890" autoComplete="tel" required /><Smartphone className="input-icon icon" /></label>
    <label>Kata sandi<div className="password-input"><input type={showPassword ? "text" : "password"} name="password" placeholder="Minimal 8 karakter" autoComplete="new-password" minLength="8" required /><LockKeyhole className="input-icon icon" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="show-password" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}>{showPassword ? <EyeOff className="icon" /> : <Eye className="icon" />}</button></div></label>
    <fieldset className="choice-field"><legend>Jumlah klien</legend><div className="choice-grid">{["1–5", "6–20", "21–50", "50+"].map((range) => <label key={range} className="choice-option"><input type="radio" name="clients" value={range} /><span>{range}</span></label>)}</div></fieldset>
    <fieldset className="choice-field"><legend>Fokus coaching</legend><div className="focus-options">{focuses.map((focus) => <button type="button" key={focus} onClick={() => toggleFocus(focus)} className={`focus-chip ${selectedFocuses.includes(focus) ? "selected" : ""}`}>{selectedFocuses.includes(focus) && <Check className="check-icon" />}{focus}</button>)}</div></fieldset>
    <label className="terms"><input type="checkbox" required /><span><Check className="check-icon" /></span><span>Saya menyetujui <a href="#terms">ketentuan</a> dan <a href="#privacy">privasi</a>.</span></label>
    <button type="submit" className="button button-primary login-submit">Buat akun <ArrowUpRight className="icon" /></button>
    <p className="auth-switch">Sudah punya akun? <Link href="/login">Masuk</Link></p>
  </form>;
}
