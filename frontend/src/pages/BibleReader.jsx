import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

export default function BibleReader() {
  const [versions, setVersions] = useState([]);
  const [books, setBooks] = useState([]);
  const [versionCode, setVersionCode] = useState("LSG");
  const [bookCode, setBookCode] = useState("JHN");
  const [chapter, setChapter] = useState(1);
  const [chaptersCount, setChaptersCount] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getVersions(), api.getBooks()])
      .then(([v, b]) => {
        setVersions(v);
        setBooks(b);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!bookCode) return;
    api.getChaptersCount(bookCode).then((r) => setChaptersCount(r.count || 1));
  }, [bookCode]);

  useEffect(() => {
    if (!versionCode || !bookCode || !chapter) return;
    setError(null);
    api
      .getChapter(versionCode, bookCode, chapter)
      .then(setData)
      .catch((e) => {
        setData(null);
        setError(e.message);
      });
  }, [versionCode, bookCode, chapter]);

  const currentBook = useMemo(() => books.find((b) => b.code === bookCode), [books, bookCode]);

  function changeBook(code) {
    setBookCode(code);
    setChapter(1);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl text-wineDark mb-6">Lecteur biblique</h1>

      {loading ? (
        <p className="text-ink/50">Chargement...</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 mb-8">
            <select
              value={versionCode}
              onChange={(e) => setVersionCode(e.target.value)}
              className="rounded-lg border border-gold/30 bg-white/70 px-3 py-2 text-sm font-medium"
            >
              {versions.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.name} ({v.code})
                </option>
              ))}
            </select>

            <select
              value={bookCode}
              onChange={(e) => changeBook(e.target.value)}
              className="rounded-lg border border-gold/30 bg-white/70 px-3 py-2 text-sm font-medium"
            >
              <optgroup label="Ancien Testament">
                {books.filter((b) => b.testament === "AT").map((b) => (
                  <option key={b.code} value={b.code}>{b.nameFr}</option>
                ))}
              </optgroup>
              <optgroup label="Nouveau Testament">
                {books.filter((b) => b.testament === "NT").map((b) => (
                  <option key={b.code} value={b.code}>{b.nameFr}</option>
                ))}
              </optgroup>
            </select>

            <select
              value={chapter}
              onChange={(e) => setChapter(Number(e.target.value))}
              className="rounded-lg border border-gold/30 bg-white/70 px-3 py-2 text-sm font-medium"
            >
              {Array.from({ length: chaptersCount || 1 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>Chapitre {n}</option>
              ))}
            </select>
          </div>

          <div className="bg-white/60 rounded-2xl p-6 md:p-10 shadow-sm border border-gold/10 min-h-[300px]">
            {error && (
              <p className="text-ink/60 italic">
                Ce chapitre n'est pas encore en base. Si tu es l'administrateur du site : lance{" "}
                <code className="not-italic bg-vellumDark/60 px-1.5 py-0.5 rounded text-sm">npm run import:bible</code>{" "}
                dans le dossier <code className="not-italic bg-vellumDark/60 px-1.5 py-0.5 rounded text-sm">backend</code>{" "}
                pour charger la Bible LSG et KJV en entier (66 livres). Les autres versions (S21, PDV, Semeur) se
                remplissent chapitre par chapitre depuis le tableau de bord.
              </p>
            )}

            {data && !error && (
              <>
                <h2 className="font-display text-2xl text-wineDark mb-4">
                  {data.book.nameFr} {data.chapterNumber}
                  <span className="text-sm text-ink/40 font-sans ml-2">({data.version.code})</span>
                </h2>
                <div className="font-serif text-lg leading-relaxed space-y-1">
                  {data.verses.map((v) => (
                    <p key={v.number}>
                      <sup className="text-gold font-sans font-semibold mr-1">{v.number}</sup>
                      {v.text}
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
