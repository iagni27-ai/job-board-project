export default function ApplicantAvatar({ applicationId, name, hasAvatar }) {
  const initials = name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "P";
  return (
    <div
      role="img"
      aria-label={`Foto profil ${name}`}
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#e8e2d8] bg-[#f2e6da] bg-cover bg-center text-sm font-bold text-[#8e5034]"
      style={hasAvatar ? { backgroundImage: `url("/api/applications/${applicationId}/documents?file=avatar")` } : undefined}
    >
      <span className={hasAvatar ? "sr-only" : ""}>{initials}</span>
    </div>
  );
}
