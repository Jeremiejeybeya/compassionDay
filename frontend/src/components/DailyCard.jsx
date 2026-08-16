export default function DailyCard({ daily }) {
  const dateLabel = new Date(daily.date).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <p className="text-sm uppercase tracking-widest text-gold font-medium">{dateLabel}</p>

      {daily.verseText && (
        <blockquote className="border-l-4 border-gold pl-5 py-1">
          <p className="font-display text-2xl md:text-3xl text-wineDark leading-snug">
            « {daily.verseText} »
          </p>
          <cite className="block mt-2 text-sm text-ink/60 not-italic">— {daily.verseRef}</cite>
        </blockquote>
      )}

      <section>
        <h2 className="font-display text-xl text-wineDark mb-3">Message du jour</h2>
        <p className="font-serif text-lg leading-relaxed dropcap">{daily.message}</p>
      </section>

      <section className="bg-vellumDark/60 rounded-2xl p-6 border border-gold/20">
        <h2 className="font-display text-xl text-wineDark mb-3">Prière</h2>
        <p className="font-serif text-lg leading-relaxed italic">{daily.prayer}</p>
      </section>
    </div>
  );
}
