import React, { useEffect, useRef, useState } from "react";

export default function Timer({ seconds, onExpire, resetKey }) {
  const [remaining, setRemaining] = useState(seconds);
  const intervalRef = useRef(null);

  useEffect(() => {
    setRemaining(seconds);
    clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, seconds]);

  const pct = Math.max(0, Math.min(100, (remaining / seconds) * 100));
  const low = pct < 20;

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");

  return (
    <div className="flex items-center gap-3">
      <div className="w-24 meter-track h-1.5">
        <div
          className="meter-fill"
          style={{ width: `${pct}%`, backgroundColor: low ? "#E2685A" : "#E8A33D" }}
        />
      </div>
      <span className={`font-mono text-sm ${low ? "text-alert" : "text-mist"}`}>
        {mm}:{ss}
      </span>
    </div>
  );
}
