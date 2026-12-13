export type LeadStatus = 'New' | 'Contacted' | 'Trial Scheduled' | 'Visited' | 'Joined' | 'Lost';
export type SubscriptionStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Paused';
export type EngagementStatus = 'Active' | 'At Risk' | 'High Risk' | 'Nudged' | 'Re-engaged';

export interface MemberSubscription {
  id: string;
  memberId: string;
  memberName: string;
  phone: string;
  planName: string;
  startDate: string;
  endDate: string;
  amountPaid: number;
  paymentMethod: 'UPI' | 'Cash' | 'Card' | 'Net Banking';
  status: SubscriptionStatus;
  trainerAssigned?: string;
  lockerNumber?: string;
  notes?: string;
  lastVisitDate?: string;
  engagementStatus?: EngagementStatus;
  lastReminderSent?: string;
  lastReminderStage?: '7-Day' | '3-Day' | '1-Day' | 'Expired';
}

export interface WhatsAppReminderConfig {
  enabled: boolean;
  upiId: string;
  cardCheckoutUrl: string;
  send7DaysBefore: boolean;
  send3DaysBefore: boolean;
  send1DayBefore: boolean;
  inactivityThresholdDays: number;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  goal: string;
  status: LeadStatus;
  preferredDate?: string;
  preferredTime?: string;
  createdAt: string;
  notes?: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  duration: string;
  popular?: boolean;
  features: string[];
  description?: string;
}

export interface TrainingProgram {
  id: string;
  title: string;
  level: string;
  duration: string;
  description: string;
  image?: string;
}

export interface Trainer {
  id: string;
  name: string;
  role: string;
  specialties: string[];
  bio: string;
  image?: string;
  phone?: string;
  activeClients?: number;
}

export interface Facility {
  id: string;
  name: string;
  description: string;
  icon?: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  content: string;
  date: string;
}

export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  title?: string;
  category?: string;
}

export interface BusinessInfo {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  timing: string;
  accentColor?: string;
  announcementText?: string;
  upiId?: string;
  cardCheckoutUrl?: string;
  inactivityThresholdDays?: number;
}

export type CampaignType = 'promotion' | 'holiday' | 'referral' | 'announcement';
export type CampaignStatus = 'draft' | 'scheduled' | 'sent' | 'cancelled';

export interface BroadcastCampaign {
  id: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  message: string;
  targetAudience: 'all' | 'active' | 'expiring' | 'inactive' | 'custom';
  customRecipientPhones?: string[];
  scheduledDate?: string;
  sentDate?: string;
  recipientCount?: number;
  deliveryCount?: number;
  createdAt: string;
  createdBy?: string;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface MemberEngagementMetrics {
  memberId: string;
  memberName: string;
  phone: string;
  lastVisitDate: string;
  daysInactive: number;
  riskLevel: RiskLevel;
  visitFrequency: number;
  averageVisitsPerWeek: number;
  totalVisits: number;
  streakDays?: number;
  interventionHistory?: InterventionRecord[];
}

export interface InterventionRecord {
  id: string;
  type: 'whatsapp' | 'call' | 'in_person' | 'email';
  date: string;
  performedBy: string;
  notes?: string;
  outcome?: 'responded' | 'no_response' | 're_engaged' | 'cancelled'];
}

export interface ChurnAnalytics {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  atRiskMembers: number;
  criticalRiskMembers: number;
  churnRate: number;
  retentionRate: number;
  averageInactiveDays: number;
  monthlyChurnTrend: number[];
  topChurnReasons: { reason: string; count: number }[];
}

export interface Exercise {
  id: string;
  name: string;
  category: 'strength' | 'cardio' | 'flexibility' | 'hiit' | 'recovery';
  muscleGroup: string[];
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  videoUrl?: string;
  gifUrl?: string;
  duration?: number;
  sets?: number;
  reps?: string;
  restTime?: number;
  calories?: number;
}

export interface WorkoutDay {
  day: string;
  exercises: {
    exerciseId: string;
    sets: number;
    reps: string;
    restTime: number;
    notes?: string;
  }[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  category: 'strength' | 'weight_loss' | 'muscle_gain' | 'endurance' | 'rehabilitation';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  durationWeeks: number;
  daysPerWeek: number;
  estimatedCaloriesBurn: number;
  days: WorkoutDay[];
  createdBy: string;
  createdAt: string;
  assignedTo?: string[];
}

export interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
  instructions: string[];
  imageUrl?: string;
  prepTime?: number;
}

export interface DietDay {
  day: string;
  meals: {
    mealId: string;
    type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    portion?: string;
  }[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
}

export interface DietPlan {
  id: string;
  name: string;
  description: string;
  goal: 'weight_loss' | 'muscle_gain' | 'maintenance' | 'bulking';
  caloriesPerDay: number;
  macroSplit: { protein: number; carbs: number; fats: number };
  durationWeeks: number;
  days: DietDay[];
  createdBy: string;
  createdAt: string;
  assignedTo?: string[];
}

export interface MemberPlanAssignment {
  id: string;
  memberId: string;
  memberName: string;
  workoutPlanId?: string;
  workoutPlanName?: string;
  dietPlanId?: string;
  dietPlanName?: string;
  assignedBy: string;
  assignedDate: string;
  startDate: string;
  endDate: string;
  progress?: number;
  notes?: string;
}

