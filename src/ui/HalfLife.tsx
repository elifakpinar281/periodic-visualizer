import { useEffect, useState } from 'react';
import { formatDuration } from '../science/decay';
import { Icon } from './Icon';

const COUNT = 100;
const LAST = 7; 

function rollMoments(): number[] {
  const moments: number[] = [];
  for (let i = 0; i < COUNT; i++) {
    moments.push(-Math.log2(1 - Math.random()));
  }
  return moments;
}

export function HalfLife({ halfLife }: { halfLife: number }) {
  const [moments, setMoments] = useState(rollMoments);
  const [time, setTime] = useState(0); // in half-lives
  const [isPlaying, setIsPlaying] = useState(false);
  const left = moments.filter((moment) => moment > time).length;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const passed = (now - last) / 1300;
      last = now;
      setTime((value) => {
        if (value + passed >= LAST) {
          setIsPlaying(false);
          return LAST;
        }
        return value + passed;
      });
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  function togglePlay() {
    if (!isPlaying && time >= LAST) {
      setTime(0);
      setMoments(rollMoments());
    }
    setIsPlaying(!isPlaying);
  }

  return (
    <div className="half-life">
      <svg viewBox="0 0 200 50" role="img" aria-label={`${left} of 100 atoms are left`}>
        {moments.map((moment, index) => (
          <circle key={index} cx={5 + (index % 20) * 10} cy={5 + Math.floor(index / 20) * 10} r={3.6} className={moment > time ? undefined : 'is-gone'} />
        ))}
      </svg>
      <p>
        After {formatDuration(time * halfLife)} <strong>{left} of 100 atoms</strong> are left.
      </p>
      <div className="half-life-controls">
        <button onClick={togglePlay} aria-label={isPlaying ? 'Stop' : 'Play'}>
          <Icon name={isPlaying ? 'pause' : 'play'} />
        </button>
        <input type="range" min={0} max={LAST} step={0.01} value={time} aria-label="Time" aria-valuetext={formatDuration(time * halfLife)} onChange={(event) => setTime(Number(event.target.value))} />
      </div>
    </div>
  );
}
