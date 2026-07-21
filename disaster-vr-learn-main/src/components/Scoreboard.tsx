import React from "react";
import { useScore } from "./ScoreContext";

export const Scoreboard = () => {
  const { participants, addParticipant } = useScore();

  return (
    <div className="absolute top-4 right-4 z-20 p-4 bg-card/95 backdrop-blur-md rounded-lg border-2 border-primary w-56 shadow-lg">
      <h4 className="text-lg font-bold mb-3 text-foreground">Scoreboard</h4>
      <ul className="text-sm space-y-2">
        {participants.map((p) => (
          <li key={p.id} className="flex justify-between items-center p-2 bg-accent/30 rounded hover:bg-accent/50 transition">
            <span className="font-medium text-foreground">{p.name}</span>
            <span className="font-mono text-lg font-bold text-primary">{p.score}</span>
          </li>
        ))}
      </ul>
      <button
        className="mt-4 w-full bg-primary text-primary-foreground py-2 rounded-md font-semibold hover:bg-primary/90 transition"
        onClick={() => addParticipant(`Player ${participants.length + 1}`)}
      >
        + Add Participant
      </button>
    </div>
  );
};
