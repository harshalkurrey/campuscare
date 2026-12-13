export default function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none bg-gradient-to-b from-[#FFFFFF] via-[#FCFDFF] to-[#F8FAFC]"
    >
      {/* Architectural 32x32 hairline grid & dot matrix with seamless GPU diagonal drift */}
      <div
        className="animate-arch-grid absolute -inset-8"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 0.5px 0.5px, rgba(148, 163, 184, 0.24) 1px, transparent 1px)',
            'linear-gradient(to right, rgba(148, 163, 184, 0.16) 1px, transparent 1px)',
            'linear-gradient(to bottom, rgba(148, 163, 184, 0.16) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '32px 32px',
          maskImage:
            'radial-gradient(ellipse 92% 88% at 50% 42%, black 55%, rgba(0, 0, 0, 0.35) 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 88% at 50% 42%, black 55%, rgba(0, 0, 0, 0.35) 100%)',
        }}
      />

      {/* Drifting ambient glow orbs */}
      <div
        className="animate-orb-a absolute -top-36 -left-24 h-[34rem] w-[34rem] rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.08) 0%, rgba(37, 99, 235, 0.02) 55%, transparent 74%)',
        }}
      />
      <div
        className="animate-orb-b absolute top-[20%] -right-28 h-[38rem] w-[38rem] rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(59, 130, 246, 0.06) 0%, rgba(59, 130, 246, 0.015) 55%, transparent 74%)',
        }}
      />
      <div
        className="animate-orb-c absolute -bottom-40 left-[22%] h-[34rem] w-[34rem] rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, rgba(99, 102, 241, 0.012) 55%, transparent 74%)',
        }}
      />

      {/* Subtle sweeping diagonal light shimmer */}
      <div className="animate-light-beam absolute -top-1/2 left-0 h-[200%] w-64">
        <div className="relative h-full w-full bg-gradient-to-r from-transparent via-blue-500/[0.04] to-transparent">
          <div className="mx-auto h-full w-px bg-gradient-to-b from-transparent via-sky-400/20 to-transparent" />
        </div>
      </div>
    </div>
  );
}
