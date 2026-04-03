/**
 * Admin Background - Pure Black with Gold Accents
 */
export function AdminBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      {/* Pure black background */}
      <div className="absolute inset-0 bg-black" />
      
      {/* Top right gold glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gold-500/10 rounded-full blur-[150px] -translate-y-1/4" />
      
      {/* Bottom left gold glow */}
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gold-500/8 rounded-full blur-[120px] translate-y-1/4" />
      
      {/* Center subtle gold accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gold-500/5 rounded-full blur-[200px]" />
      
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 215, 0, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 215, 0, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      />
    </div>
  );
}