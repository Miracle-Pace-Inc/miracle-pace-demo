export default function Background() {
  // Shared Home/auth background: brand-blue header with a white base.
  return (
    <div className="fixed inset-0 -z-10" aria-hidden="true">
      {/* White base background */}
      <div className="absolute inset-0 bg-white" />
      {/* 300px height brand-blue header bar */}
      <div className="absolute top-0 right-0 left-0 h-75 bg-(--mp-brand)" />
    </div>
  )
}
