const DashboardBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Main gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      
      {/* Top right glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] -translate-y-1/2 animate-blob" />
      
      {/* Bottom left glow */}
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] translate-y-1/2 animate-blob animation-delay-2000" />
      
      {/* Center subtle glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/3 rounded-full blur-[200px] animate-blob animation-delay-4000" />
      
      {/* Floating particles */}
      <div className="absolute top-1/4 right-1/4 w-2 h-2 bg-primary/40 rounded-full animate-float" />
      <div className="absolute top-1/3 left-1/3 w-1.5 h-1.5 bg-primary/30 rounded-full animate-float animation-delay-1000" />
      <div className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-primary/20 rounded-full animate-float animation-delay-2000" />
      <div className="absolute bottom-1/3 left-1/4 w-2 h-2 bg-primary/25 rounded-full animate-float animation-delay-3000" />
      
      {/* Grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--primary) / 0.1) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}
      />
    </div>
  );
};

export default DashboardBackground;
