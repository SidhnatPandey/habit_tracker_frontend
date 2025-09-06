import { useQuery } from "@tanstack/react-query";
import { Target, TrendingUp, Calendar, Award } from "lucide-react";
import { StatsCard } from "@/components/ui/stats-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { habitApi } from "@/lib/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  // Fetch dashboard data
  const { data: habits, isLoading: habitsLoading } = useQuery({
    queryKey: ['habits'],
    queryFn: () => habitApi.getHabits(),
  });

  const isLoading = habitsLoading;

  // Calculate analytics from habits data
  const analytics = habits ? {
    totalHabits: habits.length,
    activeHabits: habits.filter(h => h.current_streak > 0).length,
    completedToday: habits.filter(h => h.is_completed).length,
    averageCompletionRate: Math.round(
      habits.reduce((sum, h) => sum + h.completion_percentage, 0) / habits.length || 0
    ),
    topHabits: habits
      .sort((a, b) => b.completion_percentage - a.completion_percentage)
      .slice(0, 3)
      .map(h => ({ id: h.id, title: h.title, completionRate: h.completion_percentage }))
  } : null;

  // Mock data for demo purposes (when API fails)
  const mockAnalytics = {
    totalHabits: 8,
    activeHabits: 6,
    completedToday: 4,
    averageCompletionRate: 78,
    topHabits: [
      { id: 1, title: 'Morning Exercise', completionRate: 92 },
      { id: 2, title: 'Read 30min', completionRate: 86 },
      { id: 3, title: 'Drink Water', completionRate: 81 },
    ],
  };

  const mockHabits = [
    { 
      id: 1, 
      title: 'Morning Exercise', 
      description: '30 minutes of cardio',
      current_streak: 12,
      is_completed: true,
      category: { name: 'Health' }
    },
    { 
      id: 2, 
      title: 'Read Books', 
      description: 'Read for 30 minutes',
      current_streak: 8,
      is_completed: false,
      category: { name: 'Learning' }
    },
    { 
      id: 3, 
      title: 'Meditation', 
      description: '10 minutes mindfulness',
      current_streak: 5,
      is_completed: true,
      category: { name: 'Wellness' }
    },
  ];

  const displayAnalytics = analytics || mockAnalytics;
  const displayHabits = habits || mockHabits;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Track your progress and stay motivated
          </p>
        </div>
        <Button 
          onClick={() => navigate('/habits/new')}
          className="bg-gradient-primary hover:opacity-90 transition-opacity"
        >
          Add New Habit
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Habits"
          value={displayAnalytics.totalHabits}
          description="All time created"
          icon={<Target className="h-5 w-5" />}
          variant="primary"
        />
        <StatsCard
          title="Active Habits"
          value={displayAnalytics.activeHabits}
          description="Currently tracking"
          icon={<TrendingUp className="h-5 w-5" />}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Completed Today"
          value={displayAnalytics.completedToday}
          description={`Out of ${displayAnalytics.activeHabits} habits`}
          icon={<Calendar className="h-5 w-5" />}
          variant="success"
        />
        <StatsCard
          title="Success Rate"
          value={`${displayAnalytics.averageCompletionRate}%`}
          description="Average completion"
          icon={<Award className="h-5 w-5" />}
          trend={{ value: 5, isPositive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Habits */}
        <Card className="bg-gradient-card shadow-elegant-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Today's Habits
            </CardTitle>
            <CardDescription>
              Mark your habits as complete for today
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {displayHabits.slice(0, 5).map((habit) => (
              <div 
                key={habit.id} 
                className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${
                    habit.is_completed ? 'bg-success' : 'bg-muted-foreground/30'
                  }`} />
                  <div>
                    <p className="font-medium text-sm">{habit.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {habit.current_streak} day streak
                    </p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded">
                  {habit.category?.name || 'Uncategorized'}
                </div>
              </div>
            ))}
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => navigate('/habits')}
            >
              View All Habits
            </Button>
          </CardContent>
        </Card>

        {/* Top Performing Habits */}
        <Card className="bg-gradient-card shadow-elegant-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-success" />
              Top Performers
            </CardTitle>
            <CardDescription>
              Your most consistent habits this month
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {displayAnalytics.topHabits?.slice(0, 3).map((habit, index) => (
              <div 
                key={habit.id} 
                className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0 ? 'bg-yellow-100 text-yellow-800' :
                    index === 1 ? 'bg-gray-100 text-gray-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    #{index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{habit.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {habit.completionRate}% completion rate
                    </p>
                  </div>
                </div>
              </div>
            )) || (
              <p className="text-sm text-muted-foreground text-center py-8">
                Start tracking habits to see your top performers!
              </p>
            )}
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => navigate('/analytics')}
            >
              View Analytics
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}