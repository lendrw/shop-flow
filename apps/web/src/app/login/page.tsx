"use client";

import { FormEvent, useState } from "react";
import { authService } from "@/services/auth-service";

const inputClass =
  "min-h-11 w-full rounded-lg border border-[#d7dfef] bg-white px-3 py-2 text-slate-950 outline-none transition focus:border-shop-blue focus:ring-4 focus:ring-blue-100";
const labelClass = "grid gap-1.5 text-sm font-black text-slate-950";

type AuthMode = "login" | "register";

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");

    try {
      const session =
        mode === "login"
          ? await authService.login({ email: form.email, password: form.password })
          : await authService.register({ name: form.name, email: form.email, password: form.password });

      window.localStorage.setItem("shop-flow-session", JSON.stringify(session));
      window.location.href = "/";
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nao foi possivel acessar sua conta.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_18%_20%,rgba(255,212,0,0.92)_0_98px,transparent_100px),linear-gradient(135deg,#0046be_0_58%,#0a64e8_58%_76%,#ffd400_76%_100%)] p-7 max-[700px]:items-start max-[700px]:px-3.5 max-[700px]:pb-6 max-[700px]:pt-24">
      <a className="absolute left-7 top-6 inline-flex items-center text-2xl font-black text-white max-[700px]:left-4" href="/">
        <span>Shop</span>
        <strong className="ml-1 rounded-md bg-shop-yellow px-2 py-0.5 text-shop-blue">Flow</strong>
      </a>

      <section className="grid w-[min(1040px,100%)] grid-cols-[minmax(0,1fr)_minmax(320px,430px)] items-center gap-7 max-[980px]:grid-cols-1 max-[980px]:pt-16 max-[700px]:gap-5 max-[700px]:pt-0">
        <div className="grid gap-4">
          <p className="text-xs font-black uppercase tracking-normal text-shop-yellow">Sua conta</p>
          <h1 className="text-[clamp(2.25rem,5vw,4.6rem)] font-bold leading-[0.95] text-white">
            {mode === "login" ? "Entre para continuar sua compra." : "Crie sua conta em poucos passos."}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-white/85">
            Veja seu carrinho, finalize pedidos e acompanhe suas compras em um so lugar.
          </p>
        </div>

        <form className="grid gap-3.5 rounded-lg bg-white p-5 shadow-[0_24px_70px_rgba(0,30,90,0.28)] max-[700px]:p-4" onSubmit={handleSubmit}>
          <div className="grid min-h-12 grid-cols-2 rounded-lg border border-[#d7dfef] bg-[#eef3ff] p-1">
            <button
              className={`rounded-md px-2 py-2 text-sm font-black transition ${
                mode === "login" ? "bg-shop-blue text-white shadow" : "text-slate-500"
              }`}
              type="button"
              onClick={() => setMode("login")}
            >
              Entrar
            </button>
            <button
              className={`rounded-md px-2 py-2 text-sm font-black transition ${
                mode === "register" ? "bg-shop-blue text-white shadow" : "text-slate-500"
              }`}
              type="button"
              onClick={() => setMode("register")}
            >
              Criar conta
            </button>
          </div>

          {notice ? (
            <p className="rounded-lg border border-[#d7dfef] border-l-4 border-l-shop-blue bg-white p-3 text-slate-950 shadow">
              {notice}
            </p>
          ) : null}

          {mode === "register" ? (
            <label className={labelClass}>
              Nome completo
              <input className={inputClass} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </label>
          ) : null}

          <label className={labelClass}>
            Email
            <input
              className={inputClass}
              required
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>

          <label className={labelClass}>
            Senha
            <input
              className={inputClass}
              required
              minLength={mode === "register" ? 8 : 1}
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>

          <button
            className="mt-0.5 inline-grid min-h-11 w-full place-items-center rounded-lg border-0 bg-shop-red px-4 font-black text-white transition hover:bg-[#b8000a] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy ? "Aguarde" : mode === "login" ? "Entrar" : "Criar minha conta"}
          </button>

          <a className="justify-self-center text-sm font-black text-shop-blue" href="/">
            Voltar para a loja
          </a>
        </form>
      </section>
    </main>
  );
}
