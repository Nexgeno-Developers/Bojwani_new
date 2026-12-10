import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";
import { getSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const logo = (await getSettings()).site_logo || "/uploads/bhojwani-logo.png";
  return (
    <main className="login-wrap">
      <div className="login-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="brand-logo" src={logo} alt="Bhojwani" />
        <p className="muted center">Website admin panel</p>
        <LoginForm />
      </div>
    </main>
  );
}
