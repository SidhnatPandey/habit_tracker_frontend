import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Target, Calendar, Award, BarChart3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/ui/stats-card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { habitApi } from "@/lib/api";

export default function Analytics() {
  // Fetch analytics data
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: habitApi.getAnalytics,
  });

  // Mock data for demo
  const mockWeeklyData = [
    { day: 'Mon', completed: 6, total: 8 },
    { day: 'Tue', completed: 7, total: 8 },
    { day: 'Wed', completed: 5, total: 8 },
    { day: 'Thu', completed: 8, total: 8 },
    { day: 'Fri', completed: 6, total: 8 },
    { day: 'Sat', completed: 4, total: 8 },
    { day: 'Sun', completed: 7, total: 8 },
  ];

  const mockMonthlyTrend = [
    { week: 'Week 1', completion: 78 },
    { week: 'Week 2', completion: 82 },
    { week: 'Week 3', completion: 75 },
    { week: 'Week 4', completion: 89 },
  ];

  const mockCategoryData = [
    { category: 'Health', count: 3, color: '#10b981' },
    { category: 'Learning', count: 2, color: '#3b82f6' },
    { category: 'Wellness', count: 2, color: '#8b5cf6' },
    { category: 'Productivity', count: 1, color: '#f59e0b' },
  ];

  const mockTopHabits = [
    { id: '1', title: 'Morning Exercise', completionRate: 92, currentStreak: 15 },
    { id: '2', title: 'Read Books', completionRate: 86, currentStreak: 12 },
    { id: '3', title: 'Meditation', completionRate: 81, currentStreak: 8 },
  ];

  const mockAnalytics = {
    totalHabits: 8,
    activeHabits: 6,
    completedToday: 5,
    averageCompletionRate: 78,
    topHabits: mockTopHabits,
  };

  const displayAnalytics = analytics || mockAnalytics;

  const chartConfig = {
    completed: {
      label: "Completed",
      color: "hsl(var(--primary))",
    },
    total: {
      label: "Total",
      color: "hsl(var(--muted))",
    },
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track your progress and identify patterns
          </p>
        </div>
      </div>

      {/* Key Metrics */}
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
          title="Average Rate"
          value={`${displayAnalytics.averageCompletionRate}%`}
          description="Overall completion"
          icon={<Award className="h-5 w-5" />}
          trend={{ value: 5, isPositive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Progress Chart */}
        <Card className="bg-gradient-card shadow-elegant-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Weekly Progress
            </CardTitle>
            <CardDescription>
              Daily habit completion this week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockWeeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="day" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="completed" 
                    fill="hsl(var(--primary))" 
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar 
                    dataKey="total" 
                    fill="hsl(var(--muted))" 
                    radius={[4, 4, 0, 0]}
                    opacity={0.3}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card className="bg-gradient-card shadow-elegant-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-success" />
              Monthly Trend
            </CardTitle>
            <CardDescription>
              Completion rate trend over the month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{ completion: { label: "Completion %", color: "hsl(var(--success))" } }} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockMonthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="week" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="completion" 
                    stroke="hsl(var(--success))" 
                    strokeWidth={3}
                    dot={{ fill: "hsl(var(--success))", strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <Card className="bg-gradient-card shadow-elegant-md">
          <CardHeader>
            <CardTitle>Habit Categories</CardTitle>
            <CardDescription>
              Distribution of habits by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mockCategoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {mockCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-background border border-border rounded-lg p-3 shadow-md">
                            <p className="font-medium">{data.category}</p>
                            <p className="text-sm text-muted-foreground">
                              {data.count} habit{data.count !== 1 ? 's' : ''}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {mockCategoryData.map((item) => (
                <div key={item.category} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-muted-foreground">
                    {item.category} ({item.count})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Performing Habits */}
        <Card className="bg-gradient-card shadow-elegant-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Top Performers
            </CardTitle>
            <CardDescription>
              Your most consistent habits
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockTopHabits.map((habit, index) => (
                <div key={habit.id} className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-100 text-gray-800' :
                      'bg-orange-100 text-orange-800'
                    }`}>
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{habit.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {habit.currentStreak} day streak
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-success">{habit.completionRate}%</p>
                    <p className="text-xs text-muted-foreground">completion</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}