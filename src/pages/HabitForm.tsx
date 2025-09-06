import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { habitApi, CreateHabitData, UpdateHabitData } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const habitFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  description: z.string().max(500, "Description must be less than 500 characters").optional(),
  category_id: z.number().min(1, "Category is required"),
  frequency: z.enum(["daily", "weekly"], {
    required_error: "Please select a frequency",
  }),
  start_date: z.string().min(1, "Start date is required"),
});

type HabitFormData = z.infer<typeof habitFormSchema>;

export default function HabitForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const form = useForm<HabitFormData>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: {
      title: "",
      description: "",
      category_id: 0,
      frequency: "daily",
      start_date: new Date().toISOString().split('T')[0],
    },
  });

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: habitApi.getCategories,
  });

  // Fetch habit data if editing
  const { data: habit, isLoading } = useQuery({
    queryKey: ['habit', id],
    queryFn: () => habitApi.getHabit(Number(id!)),
    enabled: isEditing && Boolean(id),
  });

  // Set form values when habit data is loaded
  useEffect(() => {
    if (habit) {
      form.reset({
        title: habit.title,
        description: habit.description || "",
        category_id: habit.category_id,
        frequency: habit.frequency,
        start_date: habit.start_date,
      });
    }
  }, [habit, form]);

  // Create habit mutation
  const createHabitMutation = useMutation({
    mutationFn: (data: CreateHabitData) => habitApi.createHabit(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      toast({
        title: "Habit created",
        description: "Your new habit has been created successfully!",
      });
      navigate('/habits');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create habit. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update habit mutation
  const updateHabitMutation = useMutation({
    mutationFn: (data: UpdateHabitData) => habitApi.updateHabit(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['habits'] });
      queryClient.invalidateQueries({ queryKey: ['habit', id] });
      toast({
        title: "Habit updated",
        description: "Your habit has been updated successfully!",
      });
      navigate('/habits');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update habit. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: HabitFormData) => {
    const habitData = {
      title: data.title,
      description: data.description || undefined,
      category_id: data.category_id,
      frequency: data.frequency,
      start_date: data.start_date,
    };

    if (isEditing && id) {
      updateHabitMutation.mutate({ ...habitData, id: Number(id) });
    } else {
      createHabitMutation.mutate(habitData as CreateHabitData);
    }
  };

  const isSubmitting = createHabitMutation.isPending || updateHabitMutation.isPending;

  if (isEditing && isLoading) {
    return (
      <div className="p-6">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="p-8">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-10 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-20 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="h-10 bg-muted rounded"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => navigate('/habits')}
            className="shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isEditing ? 'Edit Habit' : 'Create New Habit'}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isEditing ? 'Update your habit details' : 'Set up a new habit to track'}
            </p>
          </div>
        </div>

        {/* Form */}
        <Card className="bg-gradient-card shadow-elegant-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isEditing ? <Save className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              Habit Details
            </CardTitle>
            <CardDescription>
              Fill in the information below to {isEditing ? 'update' : 'create'} your habit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Title */}
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Habit Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Morning Exercise, Read Books..." 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Give your habit a clear, motivating name.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your habit in more detail..."
                          className="resize-none"
                          rows={3}
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Add any additional details or motivation for this habit.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Category */}
                  <FormField
                    control={form.control}
                    name="category_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select 
                          onValueChange={(value) => field.onChange(Number(value))} 
                          value={field.value ? field.value.toString() : ""}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories?.map((category) => (
                              <SelectItem key={category.id} value={category.id.toString()}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Frequency */}
                  <FormField
                    control={form.control}
                    name="frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Frequency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="How often?" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          How often do you want to perform this habit?
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Start Date */}
                <FormField
                  control={form.control}
                  name="start_date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormDescription>
                        When do you want to start tracking this habit?
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/habits')}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-primary hover:opacity-90 transition-opacity"
                  >
                    {isSubmitting ? (
                      <>Saving...</>
                    ) : (
                      <>
                        {isEditing ? <Save className="h-4 w-4 mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                        {isEditing ? 'Update Habit' : 'Create Habit'}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}