import { motion } from 'framer-motion';
import { ArrowRight, Crown, RotateCcw, Target } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CompletedTestPayload } from '../../hooks/useTypingEngine';

interface ResultsScreenProps {
  payload: CompletedTestPayload;
  isNewPb: boolean;
  onNextTest: () => void;
  onRepeatTest: () => void;
  onPracticeMissed: () => void;
}

export function ResultsScreen({
  payload,
  isNewPb,
  onNextTest,
  onRepeatTest,
  onPracticeMissed,
}: ResultsScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-4xl mx-auto flex flex-col gap-6"
    >
      {/* Top Hero + Chart */}
      <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 items-center">
        <div className="flex flex-col gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-[var(--sub-color)]">
              <span>wpm</span>
              {isNewPb && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--main-color)] text-[var(--bg-color)] text-[11px] font-semibold">
                  <Crown className="w-3 h-3" /> PB
                </span>
              )}
            </div>
            <div className="text-5xl font-semibold text-[var(--main-color)] tabular-nums">
              {Math.round(payload.wpm)}
            </div>
          </div>

          <div>
            <div className="text-sm text-[var(--sub-color)]">acc</div>
            <div className="text-4xl font-semibold text-[var(--main-color)] tabular-nums">
              {Math.round(payload.accuracy)}%
            </div>
          </div>
        </div>

        <div className="h-52 w-full bg-[var(--sub-alt-color)]/60 rounded-xl p-4">
          {payload.wpmTimeline.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={payload.wpmTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.15)" />
                <XAxis
                  dataKey="second"
                  stroke="var(--sub-color)"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--sub-color)"
                  fontSize={11}
                  tickLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--sub-alt-color)',
                    borderColor: 'var(--sub-color)',
                    borderRadius: '8px',
                    color: 'var(--text-color)',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rawWpm"
                  name="raw"
                  stroke="var(--sub-color)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="wpm"
                  name="wpm"
                  stroke="var(--main-color)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-[var(--sub-color)]">
              Test completed under 1 second — no timeline samples recorded.
            </div>
          )}
        </div>
      </div>

      {/* Secondary Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-2">
        <div>
          <div className="text-xs text-[var(--sub-color)]">test type</div>
          <div className="text-sm font-medium text-[var(--main-color)]">
            {payload.mode} {payload.modeConfig} · {payload.language}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--sub-color)]">raw</div>
          <div className="text-xl font-semibold text-[var(--text-color)] tabular-nums">
            {Math.round(payload.rawWpm)}
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--sub-color)]">characters</div>
          <div className="text-lg font-medium text-[var(--text-color)] tabular-nums">
            <span title="correct">{payload.charCorrect}</span>/
            <span title="incorrect" className="text-[var(--error-color)]">{payload.charIncorrect}</span>/
            <span title="extra" className="text-[var(--error-extra-color)]">{payload.charExtra}</span>/
            <span title="missed" className="text-[var(--sub-color)]">{payload.charMissed}</span>
          </div>
        </div>
        <div>
          <div className="text-xs text-[var(--sub-color)]">consistency</div>
          <div className="text-xl font-semibold text-[var(--text-color)] tabular-nums">
            {Math.round(payload.consistency)}%
          </div>
        </div>
      </div>

      {payload.quoteSource && (
        <div className="text-xs text-[var(--sub-color)] px-2">
          source: <span className="text-[var(--text-color)]">{payload.quoteSource}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
        <button
          onClick={onNextTest}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--main-color)] text-[var(--bg-color)] text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          Next Test <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={onRepeatTest}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] text-sm hover:text-[var(--main-color)] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" /> Repeat Test
        </button>
        {payload.missedWords.length > 0 && (
          <button
            onClick={onPracticeMissed}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--sub-alt-color)] text-[var(--text-color)] text-sm hover:text-[var(--main-color)] transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4" /> Practice Missed ({payload.missedWords.length})
          </button>
        )}
      </div>
    </motion.div>
  );
}
