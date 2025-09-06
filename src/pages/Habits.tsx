import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Filter, Edit, Trash2, CheckCircle, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { habitApi, Habit } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export default function Habits() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: habitApi.getCategories,
  });

  // Fetch habits with filters
  const { data: habits, isLoading } = useQuery({
    queryKey: ['habits', { categoryFilter, statusFilter }],
    queryFn: () => habitApi.getHabits({
      category_id: categoryFilter !== "all" ? Number(categoryFilter) : undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
    }),
  });

  // Delete habit mutation
  const deleteHabitMutation = useMutation({
    mutationFn: habitApi.deleteHabit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      toast({
        title: "Habit deleted",
        description: "The habit has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete habit. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Mark complete mutation
  const markCompleteMutation = useMutation({
    mutationFn: ({ habit_id, status }: { habit_id: number; status: boolean }) =>
      habitApi.markComplete({
        habit_id,
        date: new Date().toISOString().split('T')[0],
        status,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      toast({
        title: "Habit updated",
        description: "Habit status updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update habit status.",
        variant: "destructive",
      });
    },
  });

  // Mock data for demo
  const mockHabits: Habit[] = [
    {
      id: 1,
      title: 'Morning Exercise',
      description: '30 minutes of cardio exercise',
      category_id: 1,
      category: { id: 1, name: 'Health' },
      frequency: 'daily',
      start_date: '2024-01-01',
      current_streak: 12,
      longest_streak: 15,
      completion_percentage: 89,
      is_completed: true,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    },
    {
      id: 2,
      title: 'Read Books',
      description: 'Read for at least 30 minutes',
      category_id: 2,
      category: { id: 2, name: 'Learning' },
      frequency: 'daily',
      start_date: '2024-01-01',
      current_streak: 8,
      longest_streak: 12,
      completion_percentage: 76,
      is_completed: false,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    },
    {
      id: 3,
      title: 'Meditation',
      description: '10 minutes of mindfulness meditation',
      category_id: 4,
      category: { id: 4, name: 'Mindfulness' },
      frequency: 'daily',
      start_date: '2024-01-01',
      current_streak: 5,
      longest_streak: 8,
      completion_percentage: 82,
      is_completed: true,
      created_at: '2024-01-01',
      updated_at: '2024-01-01',
    },
  ];

  const displayHabits = habits || mockHabits;

  // Filter habits based on search query
  const filteredHabits = displayHabits.filter(habit =>
    habit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    habit.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (habitId: number) => {
    if (confirm('Are you sure you want to delete this habit?')) {
      deleteHabitMutation.mutate(habitId);
    }
  };

  const handleToggleComplete = (habitId: number, currentStatus: boolean) => {
    markCompleteMutation.mutate({
      habit_id: habitId,
      status: !currentStatus,
    });
  };

  const getCategoryColor = (categoryName: string) => {
    const colors = {
      'Health': 'bg-success/10 text-success',
      'Learning': 'bg-primary/10 text-primary',
      'Mindfulness': 'bg-purple-100 text-purple-800',
      'Productivity': 'bg-orange-100 text-orange-800',
      'Social': 'bg-pink-100 text-pink-800',
    };
    return colors[categoryName as keyof typeof colors] || 'bg-muted text-muted-foreground';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Habits</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your daily habits
          </p>
        </div>
        <Button 
          onClick={() => navigate('/habits/new')}
          className="bg-gradient-primary hover:opacity-90 transition-opacity"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Habit
        </Button>
      </div>

      {/* Filters and Search */}
      <Card className="bg-gradient-card shadow-elegant-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search habits..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Habits Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-muted rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredHabits.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-muted-foreground mb-4">
              {searchQuery ? 'No habits found matching your search.' : 'No habits yet. Start building better habits today!'}
            </p>
            <Button onClick={() => navigate('/habits/new')}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Habit
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHabits.map((habit) => (
            <Card key={habit.id} className="bg-gradient-card shadow-elegant-md hover:shadow-elegant-lg transition-all duration-200">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold">{habit.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {habit.description}
                    </CardDescription>
                  </div>
                  <button
                    onClick={() => handleToggleComplete(habit.id, habit.is_completed || false)}
                    className="ml-2 transition-colors"
                  >
                    {habit.is_completed ? (
                      <CheckCircle className="h-6 w-6 text-success" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground hover:text-primary" />
                    )}
                  </button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-4">
                  {/* Category and frequency */}
                  <div className="flex items-center gap-2">
                    <Badge className={getCategoryColor(habit.category?.name || 'Other')}>
                      {habit.category?.name || 'Uncategorized'}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {habit.frequency}
                    </Badge>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Current Streak</p>
                      <p className="font-semibold text-primary">{habit.current_streak} days</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Best Streak</p>
                      <p className="font-semibold">{habit.longest_streak} days</p>
                    </div>
                  </div>

                  {/* Completion rate */}
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Completion Rate</span>
                      <span className="font-medium">{habit.completion_percentage}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-gradient-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${habit.completion_percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={true}
                      onClick={() => navigate(`/habits/${habit.id}/edit`)}
                      className="flex-1 text-xs"
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(habit.id)}
                      className="flex-1 text-xs text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}