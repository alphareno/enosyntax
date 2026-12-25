export default function Loading() {
  return (
    <>
      <p role="status" className="sr-only">
        Loading page
      </p>
      <div aria-hidden="true" className="bones">
        <div className="bone mb-6 h-7 w-44" />
        <div className="space-y-4">
          {["h-28", "h-48", "h-48"].map((h, i) => (
            <div key={i} className={`bone w-full ${h}`} />
          ))}
        </div>
      </div>
    </>
  );
}
