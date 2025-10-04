import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { X, Search, ChevronDown, ChevronRight } from 'lucide-react';

interface HelpPanelProps {
  isVisible: boolean;
  onClose: () => void;
}

interface HelpSection {
  id: string;
  title: string;
  icon: string;
  content: HelpItem[];
}

interface HelpItem {
  question: string;
  answer: string;
  tags: string[];
}

const HELP_SECTIONS: HelpSection[] = [
  {
    id: 'basics',
    title: 'Basics',
    icon: '🎮',
    content: [
      {
        question: 'How do I play the game?',
        answer: 'Click on cells in the grid to dig. The goal is to find treasures and accumulate the highest score with limited digs.',
        tags: ['basics', 'play', 'dig']
      },
      {
        question: 'How is the score calculated?',
        answer: 'You earn points when finding items: Stone (+1), Gold (+5), Diamond (+10), Emerald (+15), Ruby (+20). Bonus when unlocking new areas.',
        tags: ['score', 'points', 'items']
      },
      {
        question: 'How many digs do I have?',
        answer: 'You start with 100 digs. Use them wisely! You can increase them by building camps.',
        tags: ['digs', 'limit']
      }
    ]
  },
  {
    id: 'features',
    title: 'Features',
    icon: '⚡',
    content: [
      {
        question: 'What is Auto-dig?',
        answer: 'Auto-dig mode automatically finds and digs the nearest cell with items. Saves time when you want to collect quickly.',
        tags: ['auto-dig', 'automatic', 'feature']
      },
      {
        question: 'How does Batch mode work?',
        answer: 'Batch dig mode allows you to select multiple cells (up to 5) and dig them at once. Hold Ctrl and click to select.',
        tags: ['batch', 'multiple', 'cells']
      },
      {
        question: 'How do I build structures?',
        answer: 'Click the Build button, select a structure, then click on a dug cell to build. You need enough resources (gold) to build.',
        tags: ['building', 'structures', 'build']
      }
    ]
  },
  {
    id: 'biomes',
    title: 'Biomes',
    icon: '🗺️',
    content: [
      {
        question: 'What are biomes?',
        answer: 'Different areas with unique resources. Each biome has different item types and difficulty levels.',
        tags: ['biome', 'areas', 'regions']
      },
      {
        question: 'How do I unlock new biomes?',
        answer: 'Dig deep enough or find enough items in the current area. Each biome has its own unlock conditions.',
        tags: ['unlock', 'new areas', 'conditions']
      },
      {
        question: 'Which biome has the most diamonds?',
        answer: 'Mountains and Caves have many diamonds. Volcanic areas have Ruby, Ice areas have Emerald. Explore to find out!',
        tags: ['diamonds', 'mountains', 'caves']
      }
    ]
  },
  {
    id: 'shortcuts',
    title: 'Shortcuts',
    icon: '⌨️',
    content: [
      {
        question: 'What keyboard shortcuts are available?',
        answer: 'Space: Quick dig, A: Auto-dig, P: Pause, R: Reset, B: Build menu, Esc: Cancel build, Ctrl+Click: Select batch',
        tags: ['shortcuts', 'keyboard', 'hotkeys']
      },
      {
        question: 'How do I zoom and move around?',
        answer: 'Scroll mouse wheel to zoom in/out. Drag to move camera. Click minimap to quickly jump to location.',
        tags: ['zoom', 'movement', 'camera']
      }
    ]
  },
  {
    id: 'tips',
    title: 'Tips & Tricks',
    icon: '💡',
    content: [
      {
        question: 'What is the most effective strategy?',
        answer: 'Explore all areas evenly to unlock early. Use batch mode for resource-rich areas. Build camps to increase digs.',
        tags: ['strategy', 'effective', 'tips']
      },
      {
        question: 'When should I use auto-dig?',
        answer: 'Use auto-dig when you want to collect quickly in familiar areas. Turn it off when exploring new areas for better control.',
        tags: ['auto-dig', 'when', 'usage']
      },
      {
        question: 'How do I optimize my score?',
        answer: 'Focus on diamonds and gems. Unlock multiple areas for bonuses. Build structures to increase efficiency.',
        tags: ['optimize', 'high score', 'tactics']
      }
    ]
  }
];

/**
 * Help panel component with searchable FAQ and game guide
 * Provides comprehensive help and tips for players
 */
export const HelpPanel: React.FC<HelpPanelProps> = ({ isVisible, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState<string[]>(['basics']);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  if (!isVisible) return null;

  // Filter help items based on search term
  const filteredSections = HELP_SECTIONS.map(section => ({
    ...section,
    content: section.content.filter(item =>
      item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  })).filter(section => section.content.length > 0);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const toggleItem = (itemId: string) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">❓</span>
            <h2 className="text-2xl font-bold text-white">Help & Guide</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-gray-700">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions, features, tips..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredSections.length === 0 ? (
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">🔍</span>
              <p className="text-gray-400 text-lg">No results found</p>
              <p className="text-gray-500 text-sm mt-2">Try searching with different keywords</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSections.map((section) => (
                <div key={section.id} className="border border-gray-700 rounded-lg overflow-hidden">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between p-4 bg-gray-800 hover:bg-gray-750 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{section.icon}</span>
                      <span className="font-semibold text-white">{section.title}</span>
                      <span className="text-sm text-gray-400">({section.content.length})</span>
                    </div>
                    {expandedSections.includes(section.id) ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </button>

                  {/* Section Content */}
                  {expandedSections.includes(section.id) && (
                    <div className="bg-gray-850">
                      {section.content.map((item, index) => {
                        const itemId = `${section.id}-${index}`;
                        const isExpanded = expandedItems.includes(itemId);
                        
                        return (
                          <div key={index} className="border-t border-gray-700">
                            <button
                              onClick={() => toggleItem(itemId)}
                              className="w-full text-left p-4 hover:bg-gray-800 transition-colors"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-blue-300">{item.question}</span>
                                {isExpanded ? (
                                  <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 ml-2" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 ml-2" />
                                )}
                              </div>
                            </button>
                            
                            {isExpanded && (
                              <div className="px-4 pb-4">
                                <p className="text-gray-300 leading-relaxed mb-3">{item.answer}</p>
                                <div className="flex flex-wrap gap-2">
                                  {item.tags.map((tag, tagIndex) => (
                                    <span
                                      key={tagIndex}
                                      className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded-full"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700 bg-gray-850">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-400">
              💡 Tip: Use H key to quickly open/close help panel
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPanel;