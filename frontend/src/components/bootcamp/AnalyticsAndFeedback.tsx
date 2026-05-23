import { useState } from 'react';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { FeedbackComponent } from './FeedbackComponent';
import { BarChart3, MessageSquare } from 'lucide-react';

interface AnalyticsAndFeedbackProps {
  bootcampId: string;
  isInstructor: boolean;
}

type SubTab = 'analytics' | 'feedback';

export const AnalyticsAndFeedback = ({ bootcampId, isInstructor }: AnalyticsAndFeedbackProps) => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('analytics');

  const subTabs = [
    { id: 'analytics' as SubTab, label: 'Analytics Overview', icon: BarChart3, show: isInstructor },
    { id: 'feedback' as SubTab, label: 'Session Feedback', icon: MessageSquare, show: true },
  ].filter(tab => tab.show);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 border-b border-gray-200 pb-4">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                activeSubTab === tab.id
                  ? 'bg-gray-800 text-white font-semibold'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div>
        {activeSubTab === 'analytics' && isInstructor && (
          <AnalyticsDashboard bootcampId={bootcampId} />
        )}
        {activeSubTab === 'feedback' && (
          <FeedbackComponent bootcampId={bootcampId} isInstructor={isInstructor} />
        )}
      </div>
    </div>
  );
};
