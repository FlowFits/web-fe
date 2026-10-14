import { Brand } from "../../components/brand";

export default function AuthLayout({ children }) {
  return <main className="auth-layout"><header className="auth-header"><Brand href="/" /></header>{children}</main>;
}
