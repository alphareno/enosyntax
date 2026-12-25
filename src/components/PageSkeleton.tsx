import { clsx } from "clsx";

function Bone({ className }: { className?: string }) {
  return <div className={clsx("bone", className)} />;
}

function Lines({ widths }: { widths: string[] }) {
  return (
    <div className="space-y-2.5">
      {widths.map((w, i) => (
        <Bone key={i} className={clsx("h-3.5", w)} />
      ))}
    </div>
  );
}

function CodeBones() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-code">
      <div className="flex items-center gap-3 border-b border-line bg-card px-3 py-2 sm:px-4">
        <Bone className="h-8 w-8" />
        <Bone className="h-4 w-24" />
        <Bone className="ml-auto h-8 w-20" />
      </div>
      <div className="p-4 sm:p-5">
        <Lines widths={["w-1/2", "w-1/3", "w-2/5", "w-3/5", "w-1/4", "w-1/2"]} />
      </div>
    </div>
  );
}

function CardBones({ count }: { count: number }) {
  return (
    <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card flex gap-3 p-3.5 sm:gap-6 sm:p-6">
          <Bone className="h-12 w-12 shrink-0 sm:h-16 sm:w-16" />
          <div className="flex-1 space-y-2.5">
            <Bone className="h-5 w-2/5" />
            <Lines widths={["w-full", "w-3/4"]} />
            <Bone className="h-5 w-32 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function HomeBones() {
  return (
    <div className="grid items-center gap-8 py-7 sm:py-14 lg:grid-cols-[minmax(0,1fr)_480px]">
      <div className="space-y-5">
        <Bone className="h-9 w-3/5 sm:h-12" />
        <Bone className="h-9 w-4/5 sm:h-12" />
        <Lines widths={["w-full", "w-11/12", "w-2/3"]} />
        <div className="flex gap-4">
          <Bone className="h-12 w-44" />
          <Bone className="h-12 w-40" />
        </div>
      </div>
      <Bone className="mx-auto h-56 w-56 rounded-3xl sm:h-80 sm:w-80" />
    </div>
  );
}

function ListBones() {
  return (
    <>
      <div className="flex flex-col items-center gap-3 py-6 sm:py-10">
        <Bone className="h-12 w-12" />
        <Bone className="h-8 w-64 sm:h-10 sm:w-96" />
        <Bone className="h-4 w-72 max-w-full sm:w-[520px]" />
      </div>
      <Bone className="mb-8 h-11 w-full sm:h-12" />
      <CardBones count={6} />
    </>
  );
}

function SearchBones() {
  return (
    <div className="space-y-4 py-6 sm:py-10">
      <Bone className="h-8 w-40 sm:h-10" />
      <Bone className="h-4 w-72 max-w-full" />
      <Bone className="h-12 w-full sm:h-14" />
      <Bone className="mb-8 h-11 w-64" />
      <CardBones count={6} />
    </div>
  );
}

/** Halaman konsep, algoritma, dan bahasa: jejak halaman, ubin dengan judul, teks, lalu kode. */
function DetailBones() {
  return (
    <>
      <Bone className="my-3 h-4 w-48 sm:my-4" />
      <div className="flex items-center gap-3.5 py-5 sm:gap-7 sm:py-7">
        <Bone className="h-14 w-14 shrink-0 rounded-xl sm:h-24 sm:w-24 sm:rounded-2xl" />
        <div className="space-y-2.5">
          <Bone className="h-7 w-44 sm:h-10 sm:w-72" />
          <Bone className="h-5 w-20 rounded-full" />
        </div>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-12">
        <div className="min-w-0 space-y-6">
          <Lines widths={["w-full", "w-11/12", "w-2/3"]} />
          <Bone className="h-32 w-full" />
          <div className="flex gap-2 overflow-hidden">
            {["w-28", "w-28", "w-24", "w-20"].map((w, i) => (
              <Bone key={i} className={clsx("h-9 shrink-0 rounded-full", w)} />
            ))}
          </div>
          <CodeBones />
        </div>
        <Bone className="hidden h-96 lg:block" />
      </div>
    </>
  );
}

/** Kerangka yang meniru halaman tujuan. Menutup isi di bawah header, jadi posisi scroll tidak berubah. */
export function PageSkeleton({ path }: { path: string }) {
  const Shape =
    path === "/"
      ? HomeBones
      : path === "/search"
        ? SearchBones
        : /^\/(concepts|algorithms)$/.test(path)
          ? ListBones
          : DetailBones;
  return (
    <div
      data-testid="page-skeleton"
      className="page-skeleton fixed inset-x-0 bottom-0 top-14 z-40 overflow-hidden bg-page sm:top-16"
    >
      <p role="status" className="sr-only">
        Loading page
      </p>
      <div aria-hidden="true" className="bones wrap h-full">
        <Shape />
      </div>
    </div>
  );
}
