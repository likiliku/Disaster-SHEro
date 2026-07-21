import React, { createContext, useContext, useState } from 'react';

type Participant = { id: string; name: string; score: number };

type ScoreContextType = {
  participants: Participant[];
  activeId: string | null;
  addParticipant: (name: string) => string;
  setActive: (id: string) => void;
  addScore: (id: string, delta: number) => void;
  addScoreActive: (delta: number) => void;
  // scenario completion tracking
  completed: { flood: boolean; wildfire: boolean; earthquake: boolean };
  markScenarioComplete: (name: 'flood' | 'wildfire' | 'earthquake') => void;
  resetScenarios: () => void;
};

const ScoreContext = createContext<ScoreContextType | null>(null);

export const ScoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [participants, setParticipants] = useState<Participant[]>([
    { id: 'P1', name: 'Player 1', score: 0 }
  ]);
  const [activeId, setActiveId] = useState<string | null>('P1');
  const [completed, setCompleted] = useState<{ flood: boolean; wildfire: boolean; earthquake: boolean }>({
    flood: false,
    wildfire: false,
    earthquake: false,
  });

  const addParticipant = (name: string) => {
    const id = `P${participants.length + 1}`;
    const p = { id, name, score: 0 };
    setParticipants(prev => [...prev, p]);
    setActiveId(id);
    return id;
  };

  const setActive = (id: string) => setActiveId(id);

  const addScore = (id: string, delta: number) => {
    setParticipants(prev => prev.map(p => p.id === id ? { ...p, score: p.score + delta } : p));
  };

  const addScoreActive = (delta: number) => {
    if (!activeId) return;
    addScore(activeId, delta);
  };

  const markScenarioComplete = (name: 'flood' | 'wildfire' | 'earthquake') => {
    setCompleted(prev => ({ ...prev, [name]: true }));
  };

  const resetScenarios = () => {
    setCompleted({ flood: false, wildfire: false, earthquake: false });
  };

  return (
    <ScoreContext.Provider value={{ participants, activeId, addParticipant, setActive, addScore, addScoreActive, completed, markScenarioComplete, resetScenarios }}>
      {children}
    </ScoreContext.Provider>
  );
};

export const useScore = () => {
  const ctx = useContext(ScoreContext);
  if (!ctx) throw new Error('useScore must be used within ScoreProvider');
  return ctx;
};
