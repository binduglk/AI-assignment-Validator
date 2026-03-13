
import React from 'react';

interface ScoreCardProps {
  title: string;
  score: number;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ title, score }) => {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-400';
    if (score >= 5) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-slate-900/70 p-4 rounded-lg text-center shadow">
      <h4 className="text-sm font-medium text-slate-400 mb-1">{title}</h4>
      <p className={`text-4xl font-bold ${getScoreColor(score)}`}>{score}</p>
      <p className="text-xs text-slate-500">out of 10</p>
    </div>
  );
};

export default ScoreCard;
