import { useQuery } from '@tanstack/react-query';
import { Award, Clock, Target, Zap } from 'lucide-react';
import { fetchHistory, fetchStats } from '../../api/client';
import { UserProfile } from '../../types';

interface ProfileViewProps {
  user: UserProfile;
}

export function ProfileView({ user }: ProfileViewProps) {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['user-stats', user.id],
    queryFn: fetchStats,
  });

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ['user-history', user.id],
    queryFn: () => fetchHistory(0, 15),
  });

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between p-6 bg-[var(--sub-alt-color)] border-4 border-[var(--text-color)] shadow-[8px_8px_0_var(--text-color)]">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--main-color)]">{user.username}</h2>
          <p className="text-xs text-[var(--sub-color)] mt-1">
            joined {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>
        {stats && (
          <div className="flex gap-8 text-right tabular-nums">
            <div>
              <div className="text-xs text-[var(--sub-color)] flex items-center justify-end gap-1">
                <Zap className="w-3.5 h-3.5" /> avg wpm
              </div>
              <div className="text-2xl font-semibold text-[var(--text-color)]">
                {Math.round(stats.averageWpm)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--sub-color)] flex items-center justify-end gap-1">
                <Target className="w-3.5 h-3.5" /> avg acc
              </div>
              <div className="text-2xl font-semibold text-[var(--text-color)]">
                {Math.round(stats.averageAccuracy)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--sub-color)] flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5" /> tests
              </div>
              <div className="text-2xl font-semibold text-[var(--text-color)]">
                {stats.totalTests}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Personal Bests */}
      <div className="p-5 rounded-2xl bg-[var(--sub-alt-color)]/70">
        <h3 className="text-sm font-medium text-[var(--sub-color)] mb-4 flex items-center gap-2">
          <Award className="w-4 h-4 text-[var(--main-color)]" /> Personal Bests
        </h3>
        {statsLoading ? (
          <div className="text-xs text-[var(--sub-color)]">Loading stats...</div>
        ) : stats && stats.personalBests.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stats.personalBests.map((pb, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[var(--bg-color)] flex flex-col gap-1"
              >
                <span className="text-xs text-[var(--sub-color)]">
                  {pb.mode} {pb.modeConfig} · {pb.language}
                </span>
                <span className="text-2xl font-semibold text-[var(--main-color)] tabular-nums">
                  {Math.round(pb.wpm)} wpm
                </span>
                <span className="text-xs text-[var(--text-color)] tabular-nums">
                  {Math.round(pb.accuracy)}% acc
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-xs text-[var(--sub-color)]">Complete a test to set your first PB.</div>
        )}
      </div>

      {/* Weak Keys */}
      {stats && stats.weakKeys.length > 0 && (
        <div className="p-5 rounded-2xl bg-[var(--sub-alt-color)]/70">
          <h3 className="text-sm font-medium text-[var(--sub-color)] mb-3">Weakest Keys</h3>
          <div className="flex flex-wrap gap-2">
            {stats.weakKeys.map((k) => (
              <div
                key={k.keyChar}
                className="px-3 py-2 rounded-lg bg-[var(--bg-color)] text-xs flex items-center gap-2"
              >
                <span className="font-semibold text-[var(--main-color)] text-sm">
                  {k.keyChar}
                </span>
                <span className="text-[var(--error-color)]">{k.misses} misses</span>
                <span className="text-[var(--sub-color)]">{Math.round(k.avgLatencyMs)}ms</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent History */}
      <div className="p-5 rounded-2xl bg-[var(--sub-alt-color)]/70">
        <h3 className="text-sm font-medium text-[var(--sub-color)] mb-3">Recent Tests</h3>
        {historyLoading ? (
          <div className="text-xs text-[var(--sub-color)]">Loading history...</div>
        ) : history && history.content.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className="text-[var(--sub-color)] border-b border-[var(--sub-color)]/20">
                  <th className="py-2">wpm</th>
                  <th className="py-2">raw</th>
                  <th className="py-2">acc</th>
                  <th className="py-2">mode</th>
                  <th className="py-2">date</th>
                </tr>
              </thead>
              <tbody>
                {history.content.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[var(--sub-color)]/10 text-[var(--text-color)]"
                  >
                    <td className="py-2.5 font-semibold text-[var(--main-color)]">
                      {Math.round(item.wpm)}
                    </td>
                    <td className="py-2.5">{Math.round(item.rawWpm)}</td>
                    <td className="py-2.5">{Math.round(item.accuracy)}%</td>
                    <td className="py-2.5">
                      {item.mode} {item.modeConfig} ({item.language})
                    </td>
                    <td className="py-2.5 text-[var(--sub-color)]">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-xs text-[var(--sub-color)]">No tests recorded yet.</div>
        )}
      </div>
    </div>
  );
}
