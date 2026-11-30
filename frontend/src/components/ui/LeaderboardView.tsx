import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Trophy } from 'lucide-react';
import { fetchLeaderboard } from '../../api/client';

export function LeaderboardView() {
  const [modeConfig, setModeConfig] = useState<'15' | '60'>('15');

  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', 'time', modeConfig, 'english'],
    queryFn: () => fetchLeaderboard({ mode: 'time', modeConfig, language: 'english' }),
  });

  return (
    <div className="w-full max-w-3xl mx-auto p-6 bg-[var(--sub-alt-color)] border-4 border-[var(--text-color)] shadow-[8px_8px_0_var(--text-color)]">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[var(--text-color)] flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[var(--main-color)]" /> Global Leaderboard
        </h2>
        <div className="flex gap-2 text-xs">
          {(['15', '60'] as const).map((cfg) => (
            <button
              key={cfg}
              onClick={() => setModeConfig(cfg)}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                modeConfig === cfg
                  ? 'bg-[var(--main-color)] text-[var(--bg-color)] font-semibold'
                  : 'bg-[var(--bg-color)] text-[var(--sub-color)] hover:text-[var(--text-color)]'
              }`}
            >
              time {cfg}s
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="text-xs text-[var(--sub-color)] py-8 text-center">Loading rankings...</div>
      ) : data && data.entries.length > 0 ? (
        <table className="w-full text-left text-sm tabular-nums">
          <thead>
            <tr className="text-xs text-[var(--sub-color)] border-b border-[var(--sub-color)]/20">
              <th className="py-2 w-12">#</th>
              <th className="py-2">user</th>
              <th className="py-2">wpm</th>
              <th className="py-2">acc</th>
              <th className="py-2 text-right">date</th>
            </tr>
          </thead>
          <tbody>
            {data.entries.map((entry) => (
              <tr
                key={`${entry.rank}-${entry.username}`}
                className="border-b border-[var(--sub-color)]/10 text-[var(--text-color)]"
              >
                <td className="py-3 font-semibold text-[var(--sub-color)]">{entry.rank}</td>
                <td className="py-3 font-medium">{entry.username}</td>
                <td className="py-3 font-semibold text-[var(--main-color)]">
                  {Math.round(entry.wpm)}
                </td>
                <td className="py-3">{Math.round(entry.accuracy)}%</td>
                <td className="py-3 text-right text-xs text-[var(--sub-color)]">
                  {new Date(entry.achievedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="text-xs text-[var(--sub-color)] py-8 text-center">
          No leaderboard entries yet for time {modeConfig}s. Sign in and set the first record!
        </div>
      )}
    </div>
  );
}
