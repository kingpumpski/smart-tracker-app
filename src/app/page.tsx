export default function Home() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#0b1f3a] text-white">
      <div
        className="absolute inset-0 bg-[linear-gradient(120deg,rgba(11,31,58,.96),rgba(11,31,58,.72)),url('https://images.unsplash.com/photo-1494412651409-8963ce7935a7?auto=format&fit=crop&w=1800&q=85')] bg-cover bg-center"
        aria-hidden="true"
      />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-5 pb-10 pt-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full border border-amber-400/70 bg-white/10 text-xl font-black text-amber-400">
              POG
            </div>
            <div>
              <p className="text-sm font-bold tracking-[0.18em]">P.O.G LOGISTICS</p>
              <p className="text-xs text-slate-300">Quality is Our Hallmark</p>
            </div>
          </div>
          <a
            href="/auth"
            className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white hover:text-[#0b1f3a]"
          >
            Sign in
          </a>
        </header>

        <section className="flex flex-1 items-center py-16">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm font-semibold text-cyan-100">
              International logistics, simplified
            </p>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Streamline your shipment process.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-200 sm:text-xl">
              Track cargo, manage repacking and delivery, shop globally, and keep every P.O.G Logistics transaction in one reliable place.
            </p>
            <a
              href="/auth"
              className="mt-9 inline-flex min-h-14 items-center justify-center rounded-full bg-[#f59e0b] px-8 text-base font-bold text-[#0b1f3a] shadow-[0_16px_40px_rgba(245,158,11,.25)] transition hover:-translate-y-0.5 hover:bg-amber-300"
            >
              Continue
            </a>
          </div>
        </section>

        <div className="flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-5 text-sm text-slate-300">
          <span>Secure tracking</span>
          <span>Warehouse operations</span>
          <span>Verified payments</span>
        </div>
      </div>
    </main>
  );
}
