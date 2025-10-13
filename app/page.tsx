

'use client';


import React, { useEffect, useState, useRef } from 'react';


type GifItem = {
  src: string;
  name: string;
  author: string;
  tags: string[];
};


export default function GifShowcase() {
const [gifs, setGifs] = useState<GifItem[]>([]);
const [query, setQuery] = useState('');
const [selected, setSelected] = useState<GifItem | null>(null);
const [isLoading, setIsLoading] = useState(true);
const lightboxRef = useRef<HTMLDivElement | null>(null);


useEffect(() => {
  let cancelled = false;
  async function load() {
    setIsLoading(true);
    try {
      const res = await fetch('/gifs.json');
      if (!res.ok) throw new Error('Could not load /gifs.json');
      const list: GifItem[] = await res.json();
      if (cancelled) return;
      setGifs(list);
    } catch (e) {
      console.error(e);
      setGifs([]);
    } finally {
      setIsLoading(false);
    }
  }
  load();
  return () => {
    cancelled = true;
  };
}, []);



useEffect(() => {
function onKey(e: KeyboardEvent) {
if (!selected) return;
if (e.key === 'Escape') setSelected(null);
if (e.key === 'ArrowRight') moveSelected(1);
if (e.key === 'ArrowLeft') moveSelected(-1);
}
window.addEventListener('keydown', onKey);
return () => window.removeEventListener('keydown', onKey);
}, [selected, gifs]);


function moveSelected(delta: number) {
if (!selected) return;
const idx = gifs.findIndex((g) => g.src === selected.src);
if (idx === -1) return;
const next = (idx + delta + gifs.length) % gifs.length;
setSelected(gifs[next]);
}


const filtered = gifs.filter(g =>
  g.name.toLowerCase().includes(query.toLowerCase()) ||
  g.author.toLowerCase().includes(query.toLowerCase()) ||
  g.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
);



return (
<main className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white p-6">
<div className="max-w-6xl mx-auto">
<header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
<div>
<h1 className="text-3xl font-extrabold tracking-tight">GIF Showcase</h1>
<p className="text-slate-300 mt-1">A sleek local GIF gallery — add GIFs to <code>public/gifs</code> and list them in <code>public/gifs.json</code>.</p>
</div>


<div className="flex items-center gap-3">
  <label className="relative">
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search GIFs..."
      className="bg-slate-700/40 placeholder-slate-300 px-4 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-slate-500"
    />
    <span className="sr-only">Search GIFs</span>
  </label>

  <button
    onClick={() => setQuery('')}
    className="px-3 py-2 bg-slate-700/30 hover:bg-slate-700/50 rounded-full text-sm"
  >
    Clear
  </button>

  <a
    href="https://github.com/alfredredbird/gif-showcase"
    target="_blank"
    rel="noopener noreferrer"
    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-full text-sm"
  >
    View on GitHub
  </a>
</div>

</header>


<section>
{isLoading ? (
<div className="py-24 text-center text-slate-300">Loading GIFs…</div>
) : filtered.length === 0 ? (
<div className="py-24 text-center text-slate-400">No GIFs found. Try adding some to <code>public/gifs</code>.</div>
) : (
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
{filtered.map((g) => (
<article
key={g.src}
className="relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-700/30 to-slate-800/30 shadow-lg hover:scale-[1.02] transition-transform cursor-pointer"
onClick={() => setSelected(g)}
>
<div className="aspect-w-1 aspect-h-1 w-full">
{/* eslint-disable-next-line @next/next/no-img-element */}
<img
src={g.src}
alt={g.name}
loading="lazy"
className="w-full h-full object-cover"
/>
</div>
<div className="absolute left-2 bottom-2 rounded-md px-2 py-1 bg-black/40 backdrop-blur-[1px] text-xs">
  <div>{g.name}</div>
  <div className="text-[0.65rem] text-slate-300">by {g.author}</div>
  <div className="flex flex-wrap gap-1 mt-1">
    {g.tags.map(tag => (
     <span key={tag} className="bg-slate-600/50 rounded px-1 py-0.5 text-[0.65rem]">{tag}</span>

    ))}
  </div>
</div>

</article>
))}
</div>
)}
</section>


{/* Lightbox */}
{selected && (
  <div
    ref={lightboxRef}
    className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70"
    onClick={(e) => {
      if (e.target === lightboxRef.current) setSelected(null);
    }}
  >
    <div className="max-w-4xl w-full">
      <div className="relative bg-slate-900 rounded-xl overflow-hidden shadow-2xl">
        
        {/* GIF */}
        <div className="aspect-w-16 aspect-h-9 w-full bg-black">
          <img
            src={selected.src}
            alt={selected.name}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Info Card */}
        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/50 backdrop-blur-md">
          
          {/* Details */}
          <div className="flex flex-col gap-1">
            <div className="text-lg text-slate-200 font-semibold">{selected.name}</div>
            <div className="text-sm text-slate-400">by {selected.author}</div>
            <div className="flex flex-wrap gap-2 mt-1">
              {selected.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-slate-700/40 px-2 py-0.5 rounded text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
            <a
              href={selected.src}
              download
              className="px-3 py-1 rounded-md bg-slate-700/60 hover:bg-slate-700/80 text-sm"
            >
              Download
            </a>
            <button
  onClick={() => {
    const baseUrl = 'https://gif-showcase.vercel.app/';
    const fullLink = selected.src.startsWith('http') ? selected.src : `${baseUrl}${selected.src}`;
    navigator.clipboard.writeText(fullLink);
  }}
  className="px-3 py-1 rounded-md bg-slate-700/60 hover:bg-slate-700/80 text-sm"
>
  Copy Link
</button>

            <button
              onClick={() => moveSelected(-1)}
              className="px-3 py-1 rounded-md bg-slate-700/30"
            >
              ◀
            </button>
            <button
              onClick={() => moveSelected(1)}
              className="px-3 py-1 rounded-md bg-slate-700/30"
            >
              ▶
            </button>
            <button
              onClick={() => setSelected(null)}
              className="px-3 py-1 rounded-md bg-red-600/80"
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  </div>
)}



<footer className="mt-8 text-center text-slate-400 text-sm">Built with ❤️ · Next.js + Tailwind</footer>
</div>
</main>
);
}