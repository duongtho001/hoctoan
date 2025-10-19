
import React from 'react';
import { Operation } from '../types';
import { PlusIcon, MinusIcon, MultiplyIcon, DivideIcon, SparklesIcon } from './icons';

interface WorldMapProps {
  onSelectOperation: (operation: Operation | 'RANDOM') => void;
}

const operationCards = [
  {
    operation: Operation.Addition,
    title: 'Rừng Cộng',
    description: 'Khám phá phép cộng',
    icon: PlusIcon,
    color: 'bg-green-500',
    hoverColor: 'hover:bg-green-600',
  },
  {
    operation: Operation.Subtraction,
    title: 'Núi Trừ',
    description: 'Chinh phục phép trừ',
    icon: MinusIcon,
    color: 'bg-blue-500',
    hoverColor: 'hover:bg-blue-600',
  },
  {
    operation: Operation.Multiplication,
    title: 'Biển Nhân',
    description: 'Vượt qua phép nhân',
    icon: MultiplyIcon,
    color: 'bg-red-500',
    hoverColor: 'hover:bg-red-600',
  },
  {
    operation: Operation.Division,
    title: 'Làng Chia',
    description: 'Làm chủ phép chia',
    icon: DivideIcon,
    color: 'bg-purple-500',
    hoverColor: 'hover:bg-purple-600',
  },
];

const WorldMap: React.FC<WorldMapProps> = ({ onSelectOperation }) => {
  return (
    <div className="flex flex-col items-center">
      <h2 className="text-4xl font-display text-gray-700 mb-4">Chọn một vùng đất!</h2>
      <p className="text-lg text-gray-600 mb-8">Cùng thỏ Mathy bắt đầu cuộc phiêu lưu toán học nào!</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl">
        {operationCards.map((card) => (
          <button
            key={card.operation}
            onClick={() => onSelectOperation(card.operation)}
            className={`p-6 rounded-2xl text-white flex items-center gap-6 shadow-lg transform hover:-translate-y-1 transition-all duration-300 ${card.color} ${card.hoverColor}`}
          >
            <card.icon className="h-16 w-16 opacity-80" />
            <div>
              <h3 className="text-3xl font-display text-left">{card.title}</h3>
              <p className="text-lg text-left opacity-90">{card.description}</p>
            </div>
          </button>
        ))}
      </div>
       <div className="mt-8 w-full max-w-3xl">
          <button
            onClick={() => onSelectOperation('RANDOM')}
            className="p-6 w-full rounded-2xl text-white flex items-center gap-6 shadow-lg transform hover:-translate-y-1 transition-all duration-300 bg-orange-500 hover:bg-orange-600"
          >
            <SparklesIcon className="h-16 w-16 opacity-80" />
            <div>
              <h3 className="text-3xl font-display text-left">Luyện tập nhanh</h3>
              <p className="text-lg text-left opacity-90">Thử thách với các câu hỏi ngẫu nhiên!</p>
            </div>
          </button>
        </div>
    </div>
  );
};

export default WorldMap;
