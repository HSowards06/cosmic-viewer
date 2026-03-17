type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

import SatelliteTracker from "./components/SatelliteTracker";

type ApodData = {
  date: string;
  title: string;
  explanation: string;
  url: string;
  media_type: string;
};

function getRandomDate(): string {
  const start = new Date("1995-06-16");
  const end = new Date();
  const randomTime =
    start.getTime() + Math.random() * (end.getTime() - start.getTime());
  return new Date(randomTime).toISOString().split("T")[0];
}

function isValidDate(date: string): boolean {
  if (!date) return true;

  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(date)) return false;

  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;

  const min = new Date("1995-06-16T00:00:00");
  const max = new Date();
  max.setHours(23, 59, 59, 999);

  return parsed >= min && parsed <= max;
}

async function getApod(date: string): Promise<ApodData | null> {
  if (!isValidDate(date)) return null;

  const base = "https://api.nasa.gov/planetary/apod?api_key=54oLgtI8aoUkNXY4PJh9xr23IRmvkCFGSUQ3g4Eg";
  const url = date ? `${base}&date=${date}` : base;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;

  const data = await res.json();

  if (!data || data.code) return null;

  return data as ApodData;
}

export default async function Home({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const selectedDate =
    typeof params.date === "string" ? params.date : "";

  const data = await getApod(selectedDate);
  const randomDate = getRandomDate();

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-black via-slate-950 to-blue-950 text-white">
      <div className="star-layer star-layer-1" />
      <div className="star-layer star-layer-2" />
      <div className="star-layer star-layer-3" />

      <div className="relative z-10 mx-auto max-w-5xl px-6 py-10">
        <header className="mb-8">
          <p className="text-sm uppercase tracking-[0.3em] text-blue-300">
            NASA API Project
          </p>
          <h1 className="mt-2 text-5xl font-bold tracking-tight">
            Cosmic Viewer
          </h1>
          <p className="mt-3 text-lg text-gray-300">
            Explore NASA’s Astronomy Picture of the Day
          </p>
        </header>

        <form
          action="/"
          method="GET"
          className="mb-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm md:flex-row md:items-end"
        >
          <div className="flex-1">
            <label htmlFor="date" className="mb-2 block text-sm text-gray-300">
              Choose a date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              defaultValue={selectedDate}
              min="1995-06-16"
              max={new Date().toISOString().split("T")[0]}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-blue-500 px-5 py-3 font-semibold text-white transition hover:scale-[1.02]"
          >
            View Image
          </button>

          <a
            href="/"
            className="rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-center font-semibold text-white transition hover:scale-[1.02]"
          >
            Today
          </a>

          <a
            href={`/?date=${randomDate}`}
            className="rounded-xl border border-blue-300/20 bg-blue-400/20 px-5 py-3 text-center font-semibold text-white transition hover:scale-[1.02]"
          >
            Random
          </a>
        </form>

        {!data ? (
          <section className="rounded-3xl border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-sm">
            <p className="text-sm uppercase tracking-[0.3em] text-red-300">
              Error
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              Couldn’t load that image
            </h2>
            <p className="mt-4 text-gray-200">
              Try another date or go back to today.
            </p>
          </section>
        ) : (
          <>
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-sm">
              {data.media_type === "image" ? (
                <img
                  src={data.url}
                  alt={data.title}
                  className="w-full object-cover"
                />
              ) : (
                <iframe
                  src={data.url}
                  title={data.title}
                  className="aspect-video w-full"
                  allowFullScreen
                />
              )}
            </section>

            <section className="mt-8 rounded-3xl border border-white/10 bg-black/30 p-6 backdrop-blur-sm">
              <p className="text-sm uppercase tracking-[0.3em] text-blue-300">
                {data.date}
              </p>
              <h2 className="mt-2 text-3xl font-semibold">{data.title}</h2>
              <p className="mt-4 leading-8 text-gray-300">{data.explanation}</p>
            </section>
            <SatelliteTracker />
          </>
        )}
      </div>
    </main>
  );
}
