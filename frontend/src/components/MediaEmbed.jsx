function getYouTubeEmbedUrl(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    }
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (u.pathname.startsWith("/embed/")) return url;
    }
  } catch {
    return null;
  }
  return null;
}

function getVimeoEmbedUrl(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export default function MediaEmbed({ type, url }) {
  if (type === "audio") {
    return (
      <audio controls className="w-full">
        <source src={url} />
        Ton navigateur ne supporte pas la lecture audio.
      </audio>
    );
  }

  const yt = getYouTubeEmbedUrl(url);
  const vimeo = getVimeoEmbedUrl(url);
  const embedUrl = yt || vimeo;

  if (embedUrl) {
    return (
      <div className="relative w-full pt-[56.25%] rounded-xl overflow-hidden bg-black/80">
        <iframe
          src={embedUrl}
          title="Vidéo"
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  // Fallback : lien direct ou fichier vidéo hébergé ailleurs
  return (
    <video controls className="w-full rounded-xl bg-black/80">
      <source src={url} />
      <a href={url} target="_blank" rel="noreferrer" className="text-wine underline">
        Voir la vidéo
      </a>
    </video>
  );
}
