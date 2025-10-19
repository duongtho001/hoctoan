import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Operation, Problem } from '../types';
import { RabbitIcon, StarIcon, BackIcon } from './icons';

interface GameScreenProps {
  operation: Operation | 'RANDOM';
  onBack: () => void;
  isMuted: boolean;
}

const TOTAL_QUESTIONS = 10;

// Sound URLs - Using more reliable sources
const CORRECT_SOUND_URL = 'https://actions.google.com/sounds/v1/positive/success.ogg';
const WRONG_SOUND_URL = 'https://actions.google.com/sounds/v1/negative/failure.ogg';
const NEXT_QUESTION_SOUND_URL = 'https://actions.google.com/sounds/v1/ui/ui_tap_forward.ogg';
const FINISH_SOUND_URL = 'https://actions.google.com/sounds/v1/human_voices/celebration.ogg';


const GameScreen: React.FC<GameScreenProps> = ({ operation, onBack, isMuted }) => {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [score, setScore] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [rabbitState, setRabbitState] = useState<'idle' | 'happy' | 'sad'>('idle');
  
  // Memoize audio objects to prevent re-creating them on every play
  const correctSound = useMemo(() => new Audio(CORRECT_SOUND_URL), []);
  const wrongSound = useMemo(() => new Audio(WRONG_SOUND_URL), []);
  const nextQuestionSound = useMemo(() => new Audio(NEXT_QUESTION_SOUND_URL), []);
  const finishSound = useMemo(() => new Audio(FINISH_SOUND_URL), []);

  const playSound = useCallback((sound: HTMLAudioElement) => {
    if (!isMuted) {
        sound.currentTime = 0; // Rewind to the start before playing
        sound.play().catch(e => console.error("Error playing sound:", e));
    }
  }, [isMuted]);

  const generateProblem = useCallback(() => {
    let currentOp: Operation;
    if (operation === 'RANDOM') {
        const ops = Object.values(Operation);
        currentOp = ops[Math.floor(Math.random() * ops.length)];
    } else {
        currentOp = operation;
    }

    let num1: number, num2: number, answer: number;

    switch (currentOp) {
      case Operation.Addition:
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 50) + 1;
        answer = num1 + num2;
        break;
      case Operation.Subtraction:
        num1 = Math.floor(Math.random() * 50) + 20;
        num2 = Math.floor(Math.random() * (num1-1)) + 1;
        answer = num1 - num2;
        break;
      case Operation.Multiplication:
        num1 = Math.floor(Math.random() * 9) + 2;
        num2 = Math.floor(Math.random() * 9) + 2;
        answer = num1 * num2;
        break;
      case Operation.Division:
        num2 = Math.floor(Math.random() * 9) + 2;
        answer = Math.floor(Math.random() * 9) + 2;
        num1 = num2 * answer;
        break;
    }

    const options = new Set<number>();
    options.add(answer);
    while (options.size < 4) {
      const randomOffset = Math.floor(Math.random() * 10) - 5;
      const wrongAnswer = answer + randomOffset;
      if (wrongAnswer !== answer && wrongAnswer > 0) {
        options.add(wrongAnswer);
      }
    }

    setProblem({ num1, num2, operation: currentOp, answer, options: Array.from(options).sort(() => Math.random() - 0.5) });
  }, [operation]);

  useEffect(() => {
    generateProblem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getOperationSymbol = (op: Operation) => {
    switch (op) {
      case Operation.Addition: return '+';
      case Operation.Subtraction: return '-';
      case Operation.Multiplication: return '×';
      case Operation.Division: return '÷';
    }
  };
  
  const handleAnswer = (option: number) => {
    if(isAnswered) return;
    setIsAnswered(true);
    setSelectedAnswer(option);
    if(option === problem?.answer) {
        playSound(correctSound);
        setScore(s => s + 1);
        setRabbitState('happy');
    } else {
        playSound(wrongSound);
        setRabbitState('sad');
    }
  };

  const handleNext = () => {
    if (questionNumber < TOTAL_QUESTIONS) {
        playSound(nextQuestionSound);
        setQuestionNumber(q => q + 1);
        setIsAnswered(false);
        setSelectedAnswer(null);
        setRabbitState('idle');
        generateProblem();
    } else {
        playSound(finishSound);
        setIsFinished(true);
    }
  };

  const handleRestart = () => {
    playSound(nextQuestionSound);
    setScore(0);
    setQuestionNumber(1);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setIsFinished(false);
    setRabbitState('idle');
    generateProblem();
  };

  const getButtonClass = (option: number) => {
    if (!isAnswered) {
        return "bg-white hover:bg-yellow-100 text-blue-600";
    }
    if (option === problem?.answer) {
        return "bg-green-500 text-white";
    }
    if (option === selectedAnswer) {
        return "bg-red-500 text-white";
    }
    return "bg-white text-blue-600 opacity-60";
  }
  
  if (isFinished) {
    return (
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center flex flex-col items-center">
            <h2 className="text-4xl font-display text-orange-500 mb-4">Hoàn thành!</h2>
            <div className="flex items-center text-3xl text-gray-700 font-semibold my-4">
                <StarIcon className="h-8 w-8 text-yellow-400 mr-2" />
                <span>Điểm của bạn: {score} / {TOTAL_QUESTIONS}</span>
            </div>
            <p className="text-lg text-gray-600 mb-8">{score > 7 ? "Làm tốt lắm!" : "Cố gắng hơn nhé!"}</p>
            <div className="flex gap-4">
              <button onClick={handleRestart} className="py-3 px-6 bg-blue-500 text-white rounded-xl font-bold text-lg hover:bg-blue-600 transition">Chơi lại</button>
              <button onClick={onBack} className="py-3 px-6 bg-gray-200 text-gray-700 rounded-xl font-bold text-lg hover:bg-gray-300 transition">Về bản đồ</button>
            </div>
        </div>
    )
  }

  return (
    <div className="w-full">
        <button onClick={onBack} className="absolute top-28 left-4 sm:left-8 flex items-center gap-2 text-gray-600 hover:text-orange-600 font-semibold transition">
            <BackIcon className="h-6 w-6"/>
            <span>Về bản đồ</span>
        </button>
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-2xl mx-auto">
            {problem && (
            <>
                <div className="flex justify-between items-center mb-6">
                    <div className="text-xl font-bold text-gray-700">Câu hỏi: {questionNumber}/{TOTAL_QUESTIONS}</div>
                    <div className="flex items-center text-xl font-bold text-yellow-500 bg-yellow-100 px-4 py-2 rounded-full">
                        <StarIcon className="h-6 w-6 mr-2"/>
                        <span>{score}</span>
                    </div>
                </div>
                <div className="flex justify-center items-center my-8 relative">
                    <RabbitIcon className={`h-24 w-24 text-orange-400 transition-transform duration-500 ${rabbitState === 'happy' ? 'animate-bounce' : ''} ${rabbitState === 'sad' ? '-rotate-12' : ''}`} />
                    <div className={`absolute -top-8 bg-white px-4 py-2 rounded-lg shadow-md font-display text-2xl transition-opacity duration-300 ${isAnswered ? 'opacity-100' : 'opacity-0'}`}>
                        {selectedAnswer === problem.answer ? <span className="text-green-500">Đúng rồi!</span> : <span className="text-red-500">Sai rồi!</span>}
                    </div>
                </div>
                <div className="text-center bg-blue-50 p-8 rounded-xl">
                    <p className="text-6xl font-bold text-blue-800 tracking-wider">
                        {problem.num1} {getOperationSymbol(problem.operation)} {problem.num2} = ?
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-8">
                    {problem.options.map((option) => (
                        <button key={option} onClick={() => handleAnswer(option)} disabled={isAnswered}
                            className={`p-6 rounded-xl text-3xl font-bold shadow-md transition-all duration-300 transform ${getButtonClass(option)} ${!isAnswered ? 'hover:scale-105' : ''}`}>
                            {option}
                        </button>
                    ))}
                </div>
                {isAnswered && (
                    <div className="mt-6 text-center">
                        {selectedAnswer !== problem.answer && (
                            <p className="text-lg text-red-600 font-semibold mb-4">Đáp án đúng là {problem.answer}</p>
                        )}
                        <button onClick={handleNext} className="py-3 px-8 bg-orange-500 text-white rounded-xl font-bold text-xl hover:bg-orange-600 transition shadow-lg">
                            {questionNumber === TOTAL_QUESTIONS ? 'Hoàn thành' : 'Tiếp theo'}
                        </button>
                    </div>
                )}
            </>
            )}
        </div>
    </div>
  );
};

export default GameScreen;