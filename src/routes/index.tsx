import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Recorta — Quita el fondo de tus imágenes gratis" },
      { name: "description", content: "Elimina el fondo de cualquier foto en segundos, 100% automático y en tu navegador." },
      { property: "og:title", content: "Recorta — Quita el fondo de tus imágenes" },
      { property: "og:description", content: "Elimina el fondo de cualquier foto en segundos, gratis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Status = "idle" | "working" | "done" | "error";

function Index() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [original, setOriginal] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState(false);
  const [tab, setTab] = useState<"result" | "original">("result");

  async function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    setOriginal(URL.createObjectURL(file));
    setResult(null);
    setStatus("working");
    setProgress(0);
    setTab("result");
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        progress: (_k: string, cur: number, total: number) => {
          if (total) setProgress(Math.round((cur / total) * 100));
        },
      });
      setResult(URL.createObjectURL(blob));
      setStatus("done");
    } catch (e) {
      console.error(e);
      setStatus("error");
    }
  }

  function reset() {
    setOriginal(null);
    setResult(null);
    setStatus("idle");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">✂</span>
          Recorta
        </div>
        <nav className="hidden gap-6 text-sm font-medium text-muted-foreground sm:flex">
          <a href="#como" className="hover:text-foreground">Cómo funciona</a>
          <a href="#usos" className="hover:text-foreground">Usos</a>
        </nav>
      </header>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label="Subir imagen"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!original ? (
        <main className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Quita el fondo de tus imágenes
            </h1>
            <p className="mt-4 text-xl text-muted-foreground">
              100% automático y <span className="font-bold text-primary">gratis</span>
            </p>
            <div className="mt-8 h-56 rounded-3xl bg-checker shadow-soft" aria-hidden />
          </div>
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
            className={`rounded-3xl bg-card p-10 text-center shadow-soft transition ${drag ? "ring-4 ring-primary" : ""}`}
          >
            <button
              onClick={() => inputRef.current?.click()}
              className="rounded-full bg-primary px-10 py-4 text-lg font-bold text-primary-foreground shadow-glow transition hover:scale-105"
            >
              Subir imagen
            </button>
            <p className="mt-5 font-semibold">o arrastra un archivo aquí</p>
            <p className="mt-1 text-sm text-muted-foreground">JPG, PNG o WEBP</p>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-4xl px-6 py-10">
          <div className="rounded-3xl bg-card p-6 shadow-soft">
            <div className="mb-4 flex gap-2">
              {(["result", "original"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === t ? "bg-secondary text-secondary-foreground" : "text-muted-foreground"}`}
                >
                  {t === "result" ? "Sin fondo" : "Original"}
                </button>
              ))}
            </div>
            <div className="grid min-h-80 place-items-center overflow-hidden rounded-2xl bg-checker">
              {tab === "original" || !result ? (
                <img src={original} alt="Imagen original" className={`max-h-[60vh] ${status === "working" && tab === "result" ? "opacity-40 blur-xs" : ""}`} />
              ) : (
                <img src={result} alt="Imagen sin fondo" className="max-h-[60vh]" />
              )}
            </div>
            {status === "working" && (
              <p className="mt-4 text-center font-medium text-muted-foreground">
                Quitando el fondo… {progress > 0 && progress < 100 ? `${progress}%` : ""}
              </p>
            )}
            {status === "error" && (
              <p className="mt-4 text-center font-medium text-destructive">No se pudo procesar la imagen. Prueba con otra.</p>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {result && (
                <a
                  href={result}
                  download="sin-fondo.png"
                  className="rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground shadow-glow"
                >
                  Descargar
                </a>
              )}
              <button onClick={reset} className="rounded-full border px-8 py-3 font-semibold">
                Subir otra
              </button>
            </div>
          </div>
        </main>
      )}

      <section id="como" className="bg-secondary py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-extrabold">Cómo funciona</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              ["1", "Sube tu foto", "Elige o arrastra cualquier imagen."],
              ["2", "Magia automática", "La IA detecta el sujeto y elimina el fondo."],
              ["3", "Descarga", "Obtén un PNG transparente al instante."],
            ].map(([n, t, d]) => (
              <div key={n} className="rounded-2xl bg-card p-6 shadow-soft">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-primary font-bold text-primary-foreground">{n}</div>
                <h3 className="mt-4 text-lg font-bold">{t}</h3>
                <p className="mt-1 text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="usos" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-center text-3xl font-extrabold">Perfecto para</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {["Tiendas en línea", "Fotos de perfil", "Diseño gráfico", "Redes sociales"].map((u) => (
            <div key={u} className="rounded-2xl border p-6 text-center font-semibold">{u}</div>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-muted-foreground">Tus imágenes se procesan en tu navegador; nunca se suben a ningún servidor.</p>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">© Recorta</footer>
    </div>
  );
}
