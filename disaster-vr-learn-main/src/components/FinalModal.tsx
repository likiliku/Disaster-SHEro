import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useScore } from './ScoreContext';

export const FinalModal: React.FC = () => {
  const { participants, completed, resetScenarios } = useScore();

  if (!participants) return null;
  const allDone = completed.flood && completed.wildfire && completed.earthquake;
  if (!allDone) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }}>
      <Card className="p-6 bg-card/95">
        <h2 className="text-2xl font-bold mb-3">All Scenarios Completed</h2>
        <p className="mb-4">Great job — you finished all scenarios. Final scores:</p>
        <ul className="mb-4">
          {participants.map(p => (
            <li key={p.id} className="mb-2">{p.name}: <strong>{p.score}</strong></li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Button onClick={() => resetScenarios()} variant="default">Close</Button>
        </div>
      </Card>
    </div>
  );
};
