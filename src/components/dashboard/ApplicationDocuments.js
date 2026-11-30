export default function ApplicationDocuments({ applicationId, documentCount = 0 }) {
  return <div className="mt-2 flex flex-wrap gap-3 text-xs">
    <a className="font-semibold text-[#9c5b3c] underline" href={`/api/applications/${applicationId}/documents?file=cv`}>Unduh CV</a>
    {Array.from({ length: documentCount }, (_, index) => <a key={index} className="font-semibold text-[#9c5b3c] underline" href={`/api/applications/${applicationId}/documents?file=${index}`}>Berkas {index + 1}</a>)}
  </div>;
}
