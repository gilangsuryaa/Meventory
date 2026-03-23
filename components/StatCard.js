export default function StatCard({ title, value, subtitle, icon, color = 'green', trend }) {
  const colors = {
    green: {
      bg: 'bg-green-50',
      icon: 'text-green-600',
      badge: 'bg-green-100 text-green-700',
    },
    blue: {
      bg: 'bg-blue-50',
      icon: 'text-blue-600',
      badge: 'bg-blue-100 text-blue-700',
    },
    amber: {
      bg: 'bg-amber-50',
      icon: 'text-amber-600',
      badge: 'bg-amber-100 text-amber-700',
    },
    red: {
      bg: 'bg-red-50',
      icon: 'text-red-600',
      badge: 'bg-red-100 text-red-700',
    },
  }

  const c = colors[color] || colors.green

  return (
    <div className="card p-5 flex items-start gap-4 hover:shadow-md transition-shadow duration-200 animate-slide-up">
      <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center flex-shrink-0`}>
        <span className={c.icon}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-surface-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-surface-900 mt-0.5 truncate" style={{ fontFamily: 'Sora, sans-serif' }}>
          {value}
        </p>
        {subtitle && <p className="text-xs text-surface-400 mt-1">{subtitle}</p>}
      </div>
      {trend !== undefined && (
        <span className={`badge ${c.badge} flex-shrink-0`}>
          {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
  )
}
