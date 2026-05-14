export default function Loader() {
  return (
    <div className="fixed inset-0 mesh-bg flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
        <span className="text-white/50 text-sm font-medium tracking-wider">LOADING</span>
      </div>
    </div>
  );
}
