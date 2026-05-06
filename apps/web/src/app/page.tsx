"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { cartService } from "@/services/cart-service";
import { categoryService } from "@/services/category-service";
import { orderService } from "@/services/order-service";
import { productService } from "@/services/product-service";
import type { AuthSession, Cart, Category, Order, Product } from "@/types/domain";

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

const buttonPrimary =
  "inline-grid min-h-11 place-items-center rounded-lg border-0 bg-shop-red px-4 font-black text-white transition hover:bg-[#b8000a] disabled:cursor-not-allowed disabled:opacity-60";
const buttonGhost =
  "inline-grid min-h-11 place-items-center rounded-lg border border-slate-200 bg-white px-4 font-black text-slate-950 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60";
const inputClass =
  "min-h-11 w-full rounded-lg border border-[#d7dfef] bg-white px-3 py-2 text-slate-950 outline-none transition focus:border-shop-blue focus:ring-4 focus:ring-blue-100";
const labelClass = "grid gap-1.5 text-sm font-black text-slate-950";
const panelClass = "rounded-lg border border-[#d7dfef] bg-white p-4 shadow-[0_8px_28px_rgba(0,41,107,0.08)]";
const eyebrowClass = "text-xs font-black uppercase tracking-normal text-shop-blue";

type ProductForm = {
  name: string;
  description: string;
  price: string;
  stock: string;
  imageUrl: string;
  categoryId: string;
};

const emptyProductForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  imageUrl: "",
  categoryId: ""
};

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [productForm, setProductForm] = useState<ProductForm>(emptyProductForm);

  const token = session?.accessToken;
  const cartCount = useMemo(() => cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0, [cart]);
  const featuredProduct = useMemo(() => products.find((product) => product.stock > 0) ?? products[0], [products]);

  async function loadCatalog() {
    setLoading(true);
    setNotice("");

    try {
      const [productResponse, categoryResponse] = await Promise.all([
        productService.list({
          perPage: 24,
          search,
          categoryId
        }),
        categoryService.list()
      ]);

      setProducts(productResponse.data);
      setCategories(categoryResponse);
      setProductForm((current) => ({
        ...current,
        categoryId: current.categoryId || categoryResponse[0]?.id || ""
      }));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nao foi possivel carregar o catalogo.");
    } finally {
      setLoading(false);
    }
  }

  async function loadAccountData(accessToken = token) {
    if (!accessToken) return;

    try {
      const [nextCart, nextOrders] = await Promise.all([cartService.get(accessToken), orderService.list(accessToken)]);
      setCart(nextCart);
      setOrders(nextOrders);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nao foi possivel carregar sua conta.");
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadCatalog();
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search, categoryId]);

  useEffect(() => {
    const stored = window.localStorage.getItem("shop-flow-session");
    if (!stored) return;

    try {
      const storedSession = JSON.parse(stored) as AuthSession;
      setSession(storedSession);
      void loadAccountData(storedSession.accessToken);
    } catch {
      window.localStorage.removeItem("shop-flow-session");
    }
  }, []);

  function logout() {
    window.localStorage.removeItem("shop-flow-session");
    setSession(null);
    setCart(null);
    setOrders([]);
    setNotice("Voce saiu da sua conta.");
  }

  async function addToCart(productId: string) {
    if (!token) {
      setNotice("Entre para adicionar produtos ao carrinho.");
      return;
    }

    setBusy(productId);
    setNotice("");

    try {
      setCart(await cartService.addItem(token, productId));
      setNotice("Produto adicionado ao carrinho.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nao foi possivel adicionar o produto.");
    } finally {
      setBusy("");
    }
  }

  async function updateQuantity(productId: string, quantity: number) {
    if (!token) return;
    setBusy(productId);

    try {
      setCart(quantity < 1 ? await cartService.removeItem(token, productId) : await cartService.updateItem(token, productId, quantity));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nao foi possivel atualizar o carrinho.");
    } finally {
      setBusy("");
    }
  }

  async function checkout() {
    if (!token) return;
    setBusy("checkout");
    setNotice("");

    try {
      const order = await orderService.checkout(token);
      setNotice(`Pedido ${order.id.slice(0, 8)} criado com sucesso.`);
      await Promise.all([loadAccountData(token), loadCatalog()]);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nao foi possivel finalizar o pedido.");
    } finally {
      setBusy("");
    }
  }

  async function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || session?.user.role !== "admin") return;

    const imageUrl = productForm.imageUrl.trim();

    if (!productForm.categoryId) {
      setNotice("Selecione uma categoria antes de publicar.");
      return;
    }

    setBusy("product");
    setNotice("");

    try {
      await productService.create(
        {
          name: productForm.name.trim(),
          description: productForm.description.trim(),
          price: Number(productForm.price),
          stock: Number(productForm.stock),
          imageUrl: imageUrl || undefined,
          categoryId: productForm.categoryId
        },
        token
      );

      setProductForm({ ...emptyProductForm, categoryId: categories[0]?.id || "" });
      setNotice("Produto publicado no catalogo.");
      await loadCatalog();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nao foi possivel criar o produto.");
    } finally {
      setBusy("");
    }
  }

  return (
    <main className="mx-auto w-[min(1480px,calc(100%_-_24px))] pb-11">
      <header className="sticky top-0 z-20 -mx-3 mb-5 grid min-h-[76px] grid-cols-[auto_minmax(280px,1fr)_auto_auto] items-center gap-4 border-b-4 border-shop-yellow bg-shop-blue px-3 py-2.5 shadow-[0_12px_32px_rgba(0,44,120,0.22)] max-[980px]:grid-cols-[auto_1fr_auto] max-[700px]:grid-cols-[1fr_auto]">
        <a className="inline-flex items-center text-2xl font-black text-white" href="#catalog">
          <span>Shop</span>
          <strong className="ml-1 rounded-md bg-shop-yellow px-2 py-0.5 text-shop-blue">Flow</strong>
        </a>

        <label className="min-w-0 max-[700px]:order-3 max-[700px]:col-span-full" aria-label="Buscar produto">
          <span className="sr-only">Buscar</span>
          <input
            className="min-h-12 w-full rounded-lg border-0 bg-white px-4 py-3 text-slate-950 shadow-inner outline-none focus:ring-4 focus:ring-yellow-300/40"
            value={search}
            placeholder="O que voce esta procurando?"
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        <nav className="flex justify-center gap-4 text-sm font-extrabold text-white/90 max-[980px]:hidden" aria-label="Navegacao principal">
          <a className="hover:text-white" href="#catalog">
            Produtos
          </a>
          <a className="hover:text-white" href="#categories">
            Categorias
          </a>
          <a className="hover:text-white" href="#checkout">
            Carrinho
          </a>
        </nav>

        <div className="flex min-w-0 items-center gap-2.5">
          <span className="max-w-40 truncate text-sm text-white/80 max-[700px]:hidden">{session ? session.user.name : "Visitante"}</span>
          <strong className="max-w-40 truncate rounded-full bg-shop-yellow px-3 py-2.5 text-sm font-black text-shop-blue shadow-lg">
            {cartCount} itens
          </strong>
          {session ? (
            <button
              className="min-h-10 rounded-full border border-white/50 bg-white/10 px-3 py-2 text-sm font-black text-white"
              type="button"
              onClick={logout}
            >
              Sair
            </button>
          ) : (
            <a className="min-h-10 rounded-full border border-white/50 bg-white/10 px-3 py-2 text-sm font-black text-white" href="/login">
              Entrar
            </a>
          )}
        </div>
      </header>

      {notice ? (
        <p className="mb-4 rounded-lg border border-[#d7dfef] border-l-4 border-l-shop-blue bg-white p-3 text-slate-950 shadow-lg">
          {notice}
        </p>
      ) : null}

      <section className="mb-5 grid min-h-[360px] grid-cols-[minmax(0,1fr)_minmax(260px,360px)] items-end gap-6 overflow-hidden rounded-lg bg-[radial-gradient(circle_at_86%_18%,rgba(255,212,0,0.98)_0_86px,transparent_88px),linear-gradient(110deg,#0046be_0_56%,#0a64e8_56%_72%,#ffd400_72%_100%)] p-[clamp(26px,5vw,56px)] shadow-[0_18px_48px_rgba(0,41,107,0.16)] max-[980px]:min-h-[520px] max-[980px]:grid-cols-1 max-[700px]:min-h-[560px] max-[700px]:p-5">
        <div className="grid max-w-3xl gap-4">
          <p className="text-xs font-black uppercase tracking-normal text-shop-yellow">Ofertao Shop Flow</p>
          <h1 className="max-w-3xl text-[clamp(2.25rem,5vw,5rem)] font-bold leading-[0.95] text-white">
            Preco baixo, entrega rapida e compra sem enrolacao.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-white/85">
            Encontre eletronicos, casa, moda e muito mais com cara de varejo grande e checkout direto.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a className="inline-grid min-h-11 place-items-center rounded-lg bg-shop-yellow px-4 font-black text-shop-blue hover:bg-yellow-300" href="#catalog">
              Conferir ofertas
            </a>
            <a className="inline-grid min-h-11 place-items-center rounded-lg border border-white/70 bg-white px-4 font-black text-shop-blue hover:bg-shop-yellow" href="#checkout">
              Meu carrinho
            </a>
          </div>
        </div>

        <div className="grid gap-2 rounded-lg border-[3px] border-shop-yellow bg-white p-4 shadow-2xl">
          <span className="text-sm font-black uppercase text-shop-red">Oferta relampago</span>
          <strong className="text-3xl leading-none text-slate-950">{featuredProduct ? money.format(featuredProduct.price) : "Novidades"}</strong>
          <p className="text-sm leading-relaxed text-slate-500">{featuredProduct?.name ?? "Cadastre produtos para comecar a vender."}</p>
        </div>
      </section>

      <section className="mb-6 grid grid-cols-3 gap-3 max-[980px]:grid-cols-2 max-[700px]:grid-cols-1" aria-label="Beneficios da loja">
        {[
          ["Compra segura", "Conta protegida e pedidos registrados."],
          ["Estoque em tempo real", "Disponibilidade atualizada no catalogo."],
          ["Checkout direto", "Carrinho, quantidades e pedidos no mesmo lugar."]
        ].map(([title, text]) => (
          <article className="grid min-h-24 gap-1 rounded-lg border border-[#d7dfef] border-t-4 border-t-shop-yellow bg-white p-4" key={title}>
            <strong className="text-slate-950">{title}</strong>
            <span className="text-sm leading-relaxed text-slate-500">{text}</span>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)_minmax(300px,360px)] items-start gap-6 max-[1180px]:grid-cols-1">
        <section className="grid gap-4" id="catalog">
          <div className="flex items-center justify-between gap-3 pt-2 max-[700px]:flex-col max-[700px]:items-start">
            <div>
              <p className={eyebrowClass}>Catalogo</p>
              <h2 className="text-[clamp(1.45rem,2.6vw,2.35rem)] font-bold leading-tight text-slate-950">Produtos para voce</h2>
            </div>
            <span className="text-sm font-extrabold text-slate-500">
              {loading ? "Atualizando..." : `${products.length} produtos encontrados`}
            </span>
          </div>

          <div className="grid grid-cols-[minmax(220px,1fr)_minmax(170px,280px)] gap-3 rounded-lg border border-[#d7dfef] bg-white p-3.5 shadow-[0_8px_28px_rgba(0,41,107,0.08)] max-[980px]:grid-cols-2 max-[700px]:grid-cols-1">
            <label className={labelClass}>
              Buscar produto
              <input
                className={inputClass}
                value={search}
                placeholder="Digite produto, marca ou categoria"
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label className={labelClass}>
              Categoria
              <select className={inputClass} value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                <option value="">Todas</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1" id="categories">
            <button
              className={`min-h-10 shrink-0 rounded-full border px-4 font-extrabold ${
                categoryId === "" ? "border-shop-blue bg-shop-blue text-white" : "border-[#d7dfef] bg-white text-slate-950"
              }`}
              type="button"
              onClick={() => setCategoryId("")}
            >
              Todos
            </button>
            {categories.map((category) => (
              <button
                className={`min-h-10 shrink-0 rounded-full border px-4 font-extrabold ${
                  categoryId === category.id ? "border-shop-blue bg-shop-blue text-white" : "border-[#d7dfef] bg-white text-slate-950"
                }`}
                key={category.id}
                type="button"
                onClick={() => setCategoryId(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid min-h-60 place-items-center rounded-lg border border-[#d7dfef] bg-white p-4 text-center shadow-[0_8px_28px_rgba(0,41,107,0.08)]">
              Carregando catalogo...
            </div>
          ) : products.length ? (
            <div className="grid grid-cols-4 gap-3.5 max-[1180px]:grid-cols-3 max-[980px]:grid-cols-2 max-[700px]:grid-cols-1">
              {products.map((product) => (
                <article
                  className="grid grid-rows-[190px_1fr] overflow-hidden rounded-lg border border-[#d7dfef] bg-white shadow-[0_8px_24px_rgba(0,41,107,0.1)] transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_18px_42px_rgba(0,41,107,0.16)]"
                  key={product.id}
                >
                  <div className="relative grid overflow-hidden bg-slate-100">
                    {product.stock <= 5 && product.stock > 0 ? (
                      <span className="absolute left-3 top-3 z-10 rounded-full bg-shop-red px-2.5 py-1.5 text-xs font-black text-white">
                        Ultimas unidades
                      </span>
                    ) : null}
                    {product.imageUrl ? (
                      <img className="h-full w-full object-cover" alt={product.name} src={product.imageUrl} />
                    ) : (
                      <div className="grid h-full place-items-center bg-[linear-gradient(135deg,rgba(0,70,190,0.16),rgba(255,212,0,0.34))]">
                        <span className="grid size-18 place-items-center rounded-full bg-white/90 text-2xl font-black text-shop-blue">
                          {product.category?.name?.slice(0, 2) || "SF"}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="grid gap-4 p-4">
                    <div>
                      <p className={eyebrowClass}>{product.category?.name ?? "Sem categoria"}</p>
                      <h3 className="mt-1.5 text-base font-bold leading-tight text-slate-950">{product.name}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">{product.description}</p>
                    </div>
                    <div className="flex items-end justify-between gap-3 self-end max-[700px]:flex-col max-[700px]:items-stretch">
                      <div>
                        <strong className="block text-xl font-black text-shop-red">{money.format(product.price)}</strong>
                        <span className="block text-sm text-slate-500">
                          {product.stock > 0 ? `${product.stock} em estoque` : "Produto indisponivel"}
                        </span>
                      </div>
                      <button
                        className={buttonPrimary}
                        disabled={busy === product.id || product.stock < 1}
                        type="button"
                        onClick={() => addToCart(product.id)}
                      >
                        {product.stock < 1 ? "Esgotado" : "Adicionar"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid min-h-60 place-items-center rounded-lg border border-[#d7dfef] bg-white p-4 text-center shadow-[0_8px_28px_rgba(0,41,107,0.08)]">
              <div>
                <strong className="mb-2 block text-lg text-slate-950">Nenhum produto encontrado.</strong>
                <span className="text-sm text-slate-500">Altere a busca ou entre como admin para cadastrar novos itens.</span>
              </div>
            </div>
          )}

          {session?.user.role === "admin" ? (
            <form className={`${panelClass} grid gap-3`} onSubmit={createProduct}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-950">Novo produto</h2>
                <span className="font-extrabold text-slate-500">Admin</span>
              </div>
              <div className="grid grid-cols-3 gap-3 max-[980px]:grid-cols-2 max-[700px]:grid-cols-1">
                <label className={labelClass}>
                  Nome
                  <input className={inputClass} required value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Categoria
                  <select className={inputClass} required value={productForm.categoryId} onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value })}>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  Preco
                  <input className={inputClass} required min="0" step="0.01" type="number" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Estoque
                  <input className={inputClass} required min="0" type="number" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Imagem
                  <input className={inputClass} placeholder="https://..." type="url" value={productForm.imageUrl} onChange={(event) => setProductForm({ ...productForm, imageUrl: event.target.value })} />
                </label>
                <label className={`${labelClass} col-span-2 max-[700px]:col-span-1`}>
                  Descricao
                  <textarea className={`${inputClass} min-h-24 resize-y`} required value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} />
                </label>
              </div>
              <button className={`${buttonPrimary} justify-self-start`} disabled={busy === "product"} type="submit">
                {busy === "product" ? "Publicando" : "Publicar"}
              </button>
            </form>
          ) : null}
        </section>

        <aside className="sticky top-24 grid gap-4 max-[1180px]:static max-[1180px]:grid-cols-2 max-[700px]:grid-cols-1" id="checkout">
          <section className={panelClass}>
            <div className="mb-3.5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-950">Resumo do pedido</h2>
              <span className="font-extrabold text-slate-500">{money.format(cart?.total ?? 0)}</span>
            </div>

            {cart?.items.length ? (
              <div className="grid gap-3">
                {cart.items.map((item) => (
                  <article className="grid grid-cols-[1fr_auto] items-center gap-2.5 rounded-lg border border-[#d7dfef] bg-white p-3 max-[700px]:grid-cols-1" key={item.id}>
                    <div>
                      <strong className="block text-slate-950">{item.product.name}</strong>
                      <span className="block text-sm text-slate-500">{money.format(item.subtotal)}</span>
                    </div>
                    <div className="grid w-max grid-cols-3 overflow-hidden rounded-lg border border-[#d7dfef]">
                      <button className="grid min-h-9 w-9 place-items-center bg-[#eef3ff] font-black text-slate-950" type="button" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                        -
                      </button>
                      <span className="grid min-h-9 w-9 place-items-center text-sm font-black text-slate-950">{item.quantity}</span>
                      <button className="grid min-h-9 w-9 place-items-center bg-[#eef3ff] font-black text-slate-950" type="button" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                        +
                      </button>
                    </div>
                  </article>
                ))}
                <button className={buttonPrimary} disabled={busy === "checkout"} type="button" onClick={checkout}>
                  {busy === "checkout" ? "Processando" : "Finalizar pedido"}
                </button>
              </div>
            ) : (
              <div className="grid gap-3">
                <p className="text-sm leading-relaxed text-slate-500">Adicione produtos ao carrinho para montar seu pedido.</p>
                {!session ? (
                  <a className={buttonGhost} href="/login">
                    Entrar para comprar
                  </a>
                ) : null}
              </div>
            )}
          </section>

          <section className={panelClass}>
            <div className="mb-3.5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-950">Pedidos</h2>
              <span className="font-extrabold text-slate-500">{orders.length}</span>
            </div>
            {orders.length ? (
              <div className="grid gap-3">
                {orders.slice(0, 4).map((order) => (
                  <article className="grid grid-cols-[1fr_auto_auto] items-center gap-2.5 rounded-lg border border-[#d7dfef] bg-white p-3 max-[700px]:grid-cols-1" key={order.id}>
                    <strong className="text-slate-950">#{order.id.slice(0, 8)}</strong>
                    <span className="text-sm text-slate-500">{order.status}</span>
                    <span className="text-sm text-slate-500">{money.format(order.total)}</span>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-slate-500">Nenhum pedido registrado nesta sessao.</p>
            )}
          </section>
        </aside>
      </section>
    </main>
  );
}
