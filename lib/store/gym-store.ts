import { useState, useEffect } from 'react';
import {
  MemberSubscription,
  Lead,
  MembershipPlan,
  TrainingProgram,
  Trainer,
  Facility,
  Review,
  GalleryItem,
  BusinessInfo,
  LeadStatus,
  SubscriptionStatus,
  BroadcastCampaign,
  MemberEngagementMetrics,
  ChurnAnalytics,
  RiskLevel,
  Exercise,
  WorkoutPlan,
  DietPlan,
  MemberPlanAssignment,
} from '../types';

const DEFAULT_BUSINESS_INFO: BusinessInfo = {
  name: 'Petalyx Gym OS',
  tagline: 'Benchmark and Automate All Gym Operations',
  phone: '+91 98765 43210',
  whatsapp: '+91 98765 43210',
  email: 'contact@petalyx.gym',
  address: 'Apex Fitness Center, Suite 400, Tech Park Road',
  timing: 'Mon - Sat: 5:30 AM - 10:30 PM | Sun: 7:00 AM - 2:00 PM',
  accentColor: '#4d6a10',
  announcementText: '🎉 New Year Special — 20% off all annual plans!',
  upiId: 'petalyx.fitness@okhdfcbank',
  cardCheckoutUrl: 'https://pay.petalyx.gym/renew',
  inactivityThresholdDays: 7,
};

const DEFAULT_MEMBERSHIPS: MembershipPlan[] = [
  {
    id: 'plan-1',
    name: 'Monthly Strength & Cardio',
    price: 1800,
    duration: '1 Month',
    popular: false,
    description: 'Full floor access with locker and QR turnstile check-in.',
    features: ['Access to all weight & cardio floors', 'Automated WhatsApp renewal reminders', '1 Free trainer fitness assessment', 'Mobile QR access pass'],
  },
  {
    id: 'plan-2',
    name: 'Quarterly Hypertrophy (3 Mos)',
    price: 4500,
    duration: '3 Months',
    popular: true,
    description: 'Our most popular plan with steam and diet plan included.',
    features: ['All Monthly benefits', 'Custom nutritional guideline', 'Steam & recovery room pass', 'Priority PT slot booking'],
  },
  {
    id: 'plan-3',
    name: 'Annual VIP All-Access (12 Mos)',
    price: 14500,
    duration: '12 Months',
    popular: false,
    description: 'Complete year-round fitness with 2 months freeze facility.',
    features: ['Unlimited turnstile entry', '30-day membership pause option', '5 Complimentary PT sessions', 'VIP locker & shower access'],
  },
];

const DEFAULT_PROGRAMS: TrainingProgram[] = [
  {
    id: 'prog-1',
    title: 'Hypertrophy & Bodybuilding',
    level: 'Intermediate - Advanced',
    duration: '12 Weeks',
    description: 'Scientific progressive overload program targeted at maximum lean muscle growth.',
    image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'prog-2',
    title: 'Functional HIIT & Fat Loss',
    level: 'All Levels',
    duration: '8 Weeks',
    description: 'High intensity metabolic conditioning to torch calories while retaining endurance.',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'prog-3',
    title: 'Powerlifting Fundamentals',
    level: 'Beginner - Intermediate',
    duration: '16 Weeks',
    description: 'Focus on squat, bench press, and deadlift biomechanics with licensed coaches.',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop',
  },
];

const DEFAULT_TRAINERS: Trainer[] = [
  {
    id: 'tr-1',
    name: 'Maya Roy',
    role: 'Head of Strength & Conditioning',
    specialties: ['Hypertrophy', 'Biomechanics', 'Posture Correction'],
    bio: 'CSCS certified trainer with 8+ years coaching national level physique athletes.',
    image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=800&auto=format&fit=crop',
    phone: '9876543201',
    activeClients: 14,
  },
  {
    id: 'tr-2',
    name: 'Vikram Singh',
    role: 'Senior Powerlifting & Mobility Coach',
    specialties: ['Powerlifting', 'Rehab & Mobility', 'Olympic Lifts'],
    bio: 'State gold medalist powerlifter specializing in joint longevity and strength foundations.',
    image: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=800&auto=format&fit=crop',
    phone: '9876543202',
    activeClients: 11,
  },
  {
    id: 'tr-3',
    name: 'Alex Rivera',
    role: 'HIIT & Endurance Specialist',
    specialties: ['Metabolic Conditioning', 'Kettlebells', 'Fat Loss'],
    bio: 'Former athlete dedicated to energetic group fitness and body recomposition.',
    image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop',
    phone: '9876543203',
    activeClients: 9,
  },
];

const DEFAULT_FACILITIES: Facility[] = [
  { id: 'fac-1', name: 'Biometric Turnstiles', description: 'RFID and facial recognition access control synced to dues.', icon: 'ShieldCheck' },
  { id: 'fac-2', name: 'Olympic Free Weight Zone', description: 'Eleiko plates, calibrated bars, and 6 dedicated squat platforms.', icon: 'Dumbbell' },
  { id: 'fac-3', name: 'Cardio & Recovery Lounge', description: 'Assault bikes, stairmasters, dry sauna, and cold showers.', icon: 'Sparkles' },
];

const DEFAULT_SUBSCRIPTIONS: MemberSubscription[] = [
  {
    id: 'sub-1',
    memberId: 'PX-101',
    memberName: 'Rahul Sharma',
    phone: '9876500111',
    planName: 'Quarterly Hypertrophy (3 Mos)',
    startDate: '2026-09-15',
    endDate: '2026-12-15',
    amountPaid: 4500,
    paymentMethod: 'UPI',
    status: 'Active',
    trainerAssigned: 'Maya Roy',
    lockerNumber: 'L-14',
    notes: 'Morning shift lifter. Excellent attendance.',
    lastVisitDate: '2026-11-10',
    engagementStatus: 'Active',
  },
  {
    id: 'sub-2',
    memberId: 'PX-102',
    memberName: 'Priya Verma',
    phone: '9876500222',
    planName: 'Annual VIP All-Access (12 Mos)',
    startDate: '2026-01-10',
    endDate: '2026-11-14',
    amountPaid: 14500,
    paymentMethod: 'Card',
    status: 'Expiring Soon',
    trainerAssigned: 'Vikram Singh',
    lockerNumber: 'L-02',
    notes: 'Renewal WhatsApp alert queued for 3 days before expiry.',
    lastVisitDate: '2026-11-09',
    engagementStatus: 'Active',
    lastReminderStage: '3-Day',
  },
  {
    id: 'sub-3',
    memberId: 'PX-103',
    memberName: 'Marcus Vance',
    phone: '9876500333',
    planName: 'Monthly Strength & Cardio',
    startDate: '2026-10-01',
    endDate: '2026-11-01',
    amountPaid: 1800,
    paymentMethod: 'UPI',
    status: 'Expired',
    trainerAssigned: 'Maya Roy',
    lockerNumber: '',
    notes: 'Turnstile access locked. Automated payment link sent.',
    lastVisitDate: '2026-10-24', // 18 days inactive!
    engagementStatus: 'High Risk',
    lastReminderStage: 'Expired',
  },
  {
    id: 'sub-4',
    memberId: 'PX-104',
    memberName: 'Ananya Deshmukh',
    phone: '9876500444',
    planName: 'Quarterly Hypertrophy (3 Mos)',
    startDate: '2026-10-15',
    endDate: '2027-01-15',
    amountPaid: 4500,
    paymentMethod: 'UPI',
    status: 'Active',
    trainerAssigned: 'Maya Roy',
    lockerNumber: 'L-21',
    notes: 'Attends 6 PM conditioning sessions.',
    lastVisitDate: '2026-11-02', // 9 days inactive! Trigger 7+ day alert!
    engagementStatus: 'At Risk',
  },
  {
    id: 'sub-5',
    memberId: 'PX-105',
    memberName: 'Karan Mehra',
    phone: '9876500555',
    planName: 'Monthly Strength & Cardio',
    startDate: '2026-10-12',
    endDate: '2026-11-12', // Expires tomorrow!
    amountPaid: 1800,
    paymentMethod: 'UPI',
    status: 'Expiring Soon',
    trainerAssigned: 'Vikram Singh',
    lockerNumber: 'L-08',
    notes: '1-day final renewal notice queued with instant UPI link.',
    lastVisitDate: '2026-11-10',
    engagementStatus: 'Active',
    lastReminderStage: '1-Day',
  },
];
    trainerAssigned: 'Alex Rivera',
    lockerNumber: 'L-22',
  },
  {
    id: 'sub-5',
    memberId: 'PX-105',
    memberName: 'David Kim',
    phone: '9876500555',
    planName: 'Monthly Strength & Cardio',
    startDate: '2026-10-20',
    endDate: '2026-11-20',
    amountPaid: 1800,
    paymentMethod: 'Cash',
    status: 'Active',
    lockerNumber: 'L-09',
  },
];

const DEFAULT_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Amitabh Sen',
    phone: '9820011223',
    goal: 'Weight Loss & Muscle Tone',
    status: 'New',
    preferredDate: '2026-11-12',
    preferredTime: 'Evening (6 PM - 8 PM)',
    createdAt: '2026-11-10',
  },
  {
    id: 'lead-2',
    name: 'Sanya Malhotra',
    phone: '9819922334',
    goal: 'Powerlifting Form Coaching',
    status: 'Trial Scheduled',
    preferredDate: '2026-11-13',
    preferredTime: 'Morning (7 AM)',
    createdAt: '2026-11-09',
  },
  {
    id: 'lead-3',
    name: 'Karan Mehra',
    phone: '9833344556',
    goal: 'Annual Membership Enquiry',
    status: 'Contacted',
    createdAt: '2026-11-08',
  },
];

const DEFAULT_CAMPAIGNS: BroadcastCampaign[] = [
  {
    id: 'camp-1',
    name: 'New Year Special Offer',
    type: 'promotion',
    status: 'sent',
    message: '🎉 New Year Special — 20% off all annual plans! Start 2026 strong with Petalyx Gym. Offer valid till Jan 15th. Reply YES to claim!',
    targetAudience: 'all',
    sentDate: '2026-01-01',
    recipientCount: 156,
    deliveryCount: 148,
    createdAt: '2025-12-28',
    createdBy: 'Asha',
  },
  {
    id: 'camp-2',
    name: 'Diwali Holiday Notice',
    type: 'holiday',
    status: 'sent',
    message: '🪔 Happy Diwali from Petalyx Gym! We will be closed on Oct 31st & Nov 1st. Reopens Nov 2nd at 5:30 AM. Wishing you a safe and joyful festival!',
    targetAudience: 'all',
    sentDate: '2026-10-28',
    recipientCount: 162,
    deliveryCount: 159,
    createdAt: '2026-10-27',
    createdBy: 'Asha',
  },
  {
    id: 'camp-3',
    name: 'Referral Bonus Launch',
    type: 'referral',
    status: 'draft',
    message: '🎁 Refer a friend, get 1 month FREE! For every friend who joins, you get 1 month added to your membership. Share the fitness journey! Terms apply.',
    targetAudience: 'active',
    createdAt: '2026-12-06',
    createdBy: 'Asha',
  },
];

const DEFAULT_EXERCISES: Exercise[] = [
  {
    id: 'ex-1',
    name: 'Barbell Squat',
    category: 'strength',
    muscleGroup: ['quadriceps', 'glutes', 'hamstrings'],
    equipment: ['barbell', 'squat rack'],
    difficulty: 'intermediate',
    description: 'Compound leg exercise targeting quadriceps, glutes, and hamstrings.',
    videoUrl: 'https://www.youtube.com/watch?v=SW_C1BRetkQ',
    duration: 10,
    sets: 4,
    reps: '8-12',
    restTime: 90,
    calories: 50,
  },
  {
    id: 'ex-2',
    name: 'Bench Press',
    category: 'strength',
    muscleGroup: ['chest', 'triceps', 'shoulders'],
    equipment: ['barbell', 'bench'],
    difficulty: 'intermediate',
    description: 'Classic chest pressing exercise for upper body strength.',
    videoUrl: 'https://www.youtube.com/watch?v=2yjwXTZQDDI',
    duration: 10,
    sets: 4,
    reps: '8-12',
    restTime: 90,
    calories: 45,
  },
  {
    id: 'ex-3',
    name: 'Deadlift',
    category: 'strength',
    muscleGroup: ['back', 'glutes', 'hamstrings'],
    equipment: ['barbell'],
    difficulty: 'advanced',
    description: 'Full-body compound exercise for posterior chain strength.',
    videoUrl: 'https://www.youtube.com/watch?v=op9kVnSso6Q',
    duration: 12,
    sets: 4,
    reps: '5-8',
    restTime: 120,
    calories: 60,
  },
  {
    id: 'ex-4',
    name: 'Running',
    category: 'cardio',
    muscleGroup: ['legs', 'cardiovascular'],
    equipment: ['treadmill', 'outdoors'],
    difficulty: 'beginner',
    description: 'Basic cardiovascular exercise for endurance and calorie burn.',
    duration: 30,
    calories: 300,
  },
  {
    id: 'ex-5',
    name: 'Burpees',
    category: 'hiit',
    muscleGroup: ['full body'],
    equipment: [],
    difficulty: 'intermediate',
    description: 'High-intensity full-body exercise combining squat, push-up, and jump.',
    duration: 5,
    sets: 3,
    reps: '15',
    restTime: 60,
    calories: 80,
  },
];

const DEFAULT_WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: 'wp-1',
    name: 'Beginner Full Body',
    description: 'Perfect for beginners starting their fitness journey. Covers all major muscle groups.',
    category: 'strength',
    difficulty: 'beginner',
    durationWeeks: 8,
    daysPerWeek: 3,
    estimatedCaloriesBurn: 1500,
    days: [
      {
        day: 'Monday',
        exercises: [
          { exerciseId: 'ex-1', sets: 3, reps: '10', restTime: 90 },
          { exerciseId: 'ex-2', sets: 3, reps: '10', restTime: 90 },
        ],
      },
      {
        day: 'Wednesday',
        exercises: [
          { exerciseId: 'ex-4', sets: 1, reps: '20 min', restTime: 0 },
        ],
      },
      {
        day: 'Friday',
        exercises: [
          { exerciseId: 'ex-1', sets: 3, reps: '10', restTime: 90 },
          { exerciseId: 'ex-2', sets: 3, reps: '10', restTime: 90 },
        ],
      },
    ],
    createdBy: 'Maya Roy',
    createdAt: '2026-11-01',
  },
  {
    id: 'wp-2',
    name: 'Advanced Hypertrophy',
    description: 'Intensive muscle-building program for experienced lifters.',
    category: 'muscle_gain',
    difficulty: 'advanced',
    durationWeeks: 12,
    daysPerWeek: 5,
    estimatedCaloriesBurn: 2500,
    days: [
      {
        day: 'Monday',
        exercises: [
          { exerciseId: 'ex-1', sets: 5, reps: '8-10', restTime: 120 },
          { exerciseId: 'ex-2', sets: 5, reps: '8-10', restTime: 120 },
          { exerciseId: 'ex-3', sets: 4, reps: '5-6', restTime: 150 },
        ],
      },
      {
        day: 'Tuesday',
        exercises: [
          { exerciseId: 'ex-5', sets: 4, reps: '20', restTime: 60 },
        ],
      },
    ],
    createdBy: 'Vikram Singh',
    createdAt: '2026-11-01',
  },
];

const DEFAULT_DIET_PLANS: DietPlan[] = [
  {
    id: 'dp-1',
    name: 'Weight Loss (1800 kcal)',
    description: 'Balanced deficit diet for healthy weight loss.',
    goal: 'weight_loss',
    caloriesPerDay: 1800,
    macroSplit: { protein: 40, carbs: 35, fats: 25 },
    durationWeeks: 8,
    days: [
      {
        day: 'Monday',
        meals: [
          { mealId: 'meal-1', type: 'breakfast', portion: '1 serving' },
          { mealId: 'meal-2', type: 'lunch', portion: '1 serving' },
          { mealId: 'meal-3', type: 'dinner', portion: '1 serving' },
        ],
        totalCalories: 1800,
        totalProtein: 150,
        totalCarbs: 140,
        totalFats: 50,
      },
    ],
    createdBy: 'Maya Roy',
    createdAt: '2026-11-01',
  },
];

const DEFAULT_MEMBER_ASSIGNMENTS: MemberPlanAssignment[] = [
  {
    id: 'assign-1',
    memberId: 'sub-1',
    memberName: 'Rahul Sharma',
    workoutPlanId: 'wp-1',
    workoutPlanName: 'Beginner Full Body',
    assignedBy: 'Maya Roy',
    assignedDate: '2026-11-05',
    startDate: '2026-11-06',
    endDate: '2027-01-06',
    progress: 25,
  },
];

export function useGym() {
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>(DEFAULT_BUSINESS_INFO);
  const [subscriptions, setSubscriptions] = useState<MemberSubscription[]>(DEFAULT_SUBSCRIPTIONS);
  const [programs, setPrograms] = useState<TrainingProgram[]>(DEFAULT_PROGRAMS);
  const [memberships, setMemberships] = useState<MembershipPlan[]>(DEFAULT_MEMBERSHIPS);
  const [trainers, setTrainers] = useState<Trainer[]>(DEFAULT_TRAINERS);
  const [facilities, setFacilities] = useState<Facility[]>(DEFAULT_FACILITIES);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [leads, setLeads] = useState<Lead[]>(DEFAULT_LEADS);
  const [campaigns, setCampaigns] = useState<BroadcastCampaign[]>(DEFAULT_CAMPAIGNS);
  const [exercises, setExercises] = useState<Exercise[]>(DEFAULT_EXERCISES);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>(DEFAULT_WORKOUT_PLANS);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>(DEFAULT_DIET_PLANS);
  const [memberAssignments, setMemberAssignments] = useState<MemberPlanAssignment[]>(DEFAULT_MEMBER_ASSIGNMENTS);

  // Load from localStorage if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem('petalyx_gym_state');
      if (stored) {
        const data = JSON.parse(stored);
        if (data.businessInfo) setBusinessInfo(data.businessInfo);
        if (data.subscriptions) setSubscriptions(data.subscriptions);
        if (data.programs) setPrograms(data.programs);
        if (data.memberships) setMemberships(data.memberships);
        if (data.trainers) setTrainers(data.trainers);
        if (data.facilities) setFacilities(data.facilities);
        if (data.leads) setLeads(data.leads);
        if (data.campaigns) setCampaigns(data.campaigns);
        if (data.exercises) setExercises(data.exercises);
        if (data.workoutPlans) setWorkoutPlans(data.workoutPlans);
        if (data.dietPlans) setDietPlans(data.dietPlans);
        if (data.memberAssignments) setMemberAssignments(data.memberAssignments);
      }
    } catch (e) {
      console.warn('Could not read state from localStorage', e);
    }
  }, []);

  const saveState = (newState: any) => {
    try {
      localStorage.setItem('petalyx_gym_state', JSON.stringify(newState));
    } catch (e) {
      console.warn('Could not save state to localStorage', e);
    }
  };

  const updateBusinessInfo = (info: Partial<BusinessInfo>) => {
    setBusinessInfo((prev) => {
      const next = { ...prev, ...info };
      saveState({ businessInfo: next, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const addSubscription = (sub: Omit<MemberSubscription, 'id'>) => {
    const newSub: MemberSubscription = { ...sub, id: `sub-${Date.now()}` };
    setSubscriptions((prev) => {
      const next = [newSub, ...prev];
      saveState({ businessInfo, subscriptions: next, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const updateSubscription = (id: string, sub: Partial<MemberSubscription>) => {
    setSubscriptions((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...sub } : s));
      saveState({ businessInfo, subscriptions: next, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const renewSubscription = (id: string, months = 3) => {
    setSubscriptions((prev) => {
      const next = prev.map((s) => {
        if (s.id !== id) return s;
        const currentEnd = new Date(s.endDate);
        const start = isNaN(currentEnd.getTime()) || currentEnd < new Date() ? new Date() : currentEnd;
        start.setMonth(start.getMonth() + months);
        return {
          ...s,
          status: 'Active' as SubscriptionStatus,
          endDate: start.toISOString().split('T')[0],
        };
      });
      saveState({ businessInfo, subscriptions: next, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const deleteSubscription = (id: string) => {
    setSubscriptions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveState({ businessInfo, subscriptions: next, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const addProgram = (prog: Omit<TrainingProgram, 'id'>) => {
    const newP: TrainingProgram = { ...prog, id: `prog-${Date.now()}` };
    setPrograms((prev) => [...prev, newP]);
  };
  const updateProgram = (id: string, prog: Partial<TrainingProgram>) => {
    setPrograms((prev) => prev.map((p) => (p.id === id ? { ...p, ...prog } : p)));
  };
  const deleteProgram = (id: string) => {
    setPrograms((prev) => prev.filter((p) => p.id !== id));
  };

  const addMembership = (m: Omit<MembershipPlan, 'id'>) => {
    const newM: MembershipPlan = { ...m, id: `plan-${Date.now()}` };
    setMemberships((prev) => [...prev, newM]);
  };
  const updateMembership = (id: string, m: Partial<MembershipPlan>) => {
    setMemberships((prev) => prev.map((item) => (item.id === id ? { ...item, ...m } : item)));
  };
  const deleteMembership = (id: string) => {
    setMemberships((prev) => prev.filter((item) => item.id !== id));
  };

  const addTrainer = (t: Omit<Trainer, 'id'>) => {
    const newT: Trainer = { ...t, id: `tr-${Date.now()}` };
    setTrainers((prev) => [...prev, newT]);
  };
  const updateTrainer = (id: string, t: Partial<Trainer>) => {
    setTrainers((prev) => prev.map((item) => (item.id === id ? { ...item, ...t } : item)));
  };
  const deleteTrainer = (id: string) => {
    setTrainers((prev) => prev.filter((item) => item.id !== id));
  };

  const updateFacility = (id: string, f: Partial<Facility>) => {
    setFacilities((prev) => prev.map((item) => (item.id === id ? { ...item, ...f } : item)));
  };

  const updateReview = (id: string, r: Partial<Review>) => {
    setReviews((prev) => prev.map((item) => (item.id === id ? { ...item, ...r } : item)));
  };

  const addGalleryItem = (g: Omit<GalleryItem, 'id'>) => {
    setGallery((prev) => [...prev, { ...g, id: `gal-${Date.now()}` }]);
  };
  const deleteGalleryItem = (id: string) => {
    setGallery((prev) => prev.filter((item) => item.id !== id));
  };

  const updateLeadStatus = (id: string, status: LeadStatus) => {
    setLeads((prev) => {
      const next = prev.map((l) => (l.id === id ? { ...l, status } : l));
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads: next, campaigns, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const deleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const addCampaign = (camp: Omit<BroadcastCampaign, 'id'>) => {
    const newCamp: BroadcastCampaign = { ...camp, id: `camp-${Date.now()}` };
    setCampaigns((prev) => {
      const next = [newCamp, ...prev];
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns: next, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const updateCampaign = (id: string, camp: Partial<BroadcastCampaign>) => {
    setCampaigns((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...camp } : c));
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns: next, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const deleteCampaign = (id: string) => {
    setCampaigns((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns: next, exercises, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  // Exercise CRUD
  const addExercise = (ex: Omit<Exercise, 'id'>) => {
    const newEx: Exercise = { ...ex, id: `ex-${Date.now()}` };
    setExercises((prev) => {
      const next = [newEx, ...prev];
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises: next, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const updateExercise = (id: string, ex: Partial<Exercise>) => {
    setExercises((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...ex } : e));
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises: next, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  const deleteExercise = (id: string) => {
    setExercises((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises: next, workoutPlans, dietPlans, memberAssignments });
      return next;
    });
  };

  // Workout Plan CRUD
  const addWorkoutPlan = (wp: Omit<WorkoutPlan, 'id'>) => {
    const newWp: WorkoutPlan = { ...wp, id: `wp-${Date.now()}` };
    setWorkoutPlans((prev) => {
      const next = [newWp, ...prev];
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans: next, dietPlans, memberAssignments });
      return next;
    });
  };

  const updateWorkoutPlan = (id: string, wp: Partial<WorkoutPlan>) => {
    setWorkoutPlans((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, ...wp } : w));
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans: next, dietPlans, memberAssignments });
      return next;
    });
  };

  const deleteWorkoutPlan = (id: string) => {
    setWorkoutPlans((prev) => {
      const next = prev.filter((w) => w.id !== id);
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans: next, dietPlans, memberAssignments });
      return next;
    });
  };

  // Diet Plan CRUD
  const addDietPlan = (dp: Omit<DietPlan, 'id'>) => {
    const newDp: DietPlan = { ...dp, id: `dp-${Date.now()}` };
    setDietPlans((prev) => {
      const next = [newDp, ...prev];
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans: next, memberAssignments });
      return next;
    });
  };

  const updateDietPlan = (id: string, dp: Partial<DietPlan>) => {
    setDietPlans((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, ...dp } : d));
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans: next, memberAssignments });
      return next;
    });
  };

  const deleteDietPlan = (id: string) => {
    setDietPlans((prev) => {
      const next = prev.filter((d) => d.id !== id);
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans: next, memberAssignments });
      return next;
    });
  };

  // Member Assignment CRUD
  const addMemberAssignment = (ma: Omit<MemberPlanAssignment, 'id'>) => {
    const newMa: MemberPlanAssignment = { ...ma, id: `assign-${Date.now()}` };
    setMemberAssignments((prev) => {
      const next = [newMa, ...prev];
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments: next });
      return next;
    });
  };

  const updateMemberAssignment = (id: string, ma: Partial<MemberPlanAssignment>) => {
    setMemberAssignments((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...ma } : m));
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments: next });
      return next;
    });
  };

  const deleteMemberAssignment = (id: string) => {
    setMemberAssignments((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveState({ businessInfo, subscriptions, programs, memberships, trainers, facilities, leads, campaigns, exercises, workoutPlans, dietPlans, memberAssignments: next });
      return next;
    });
  };

  const calculateMemberEngagement = (subscription: MemberSubscription): MemberEngagementMetrics => {
    const today = new Date();
    const lastVisit = subscription.lastVisitDate ? new Date(subscription.lastVisitDate) : new Date(subscription.startDate);
    const daysInactive = Math.floor((today.getTime() - lastVisit.getTime()) / 86400000);

    let riskLevel: RiskLevel = 'low';
    if (daysInactive >= 21) riskLevel = 'critical';
    else if (daysInactive >= 14) riskLevel = 'high';
    else if (daysInactive >= 7) riskLevel = 'medium';

    const membershipStart = new Date(subscription.startDate);
    const membershipDays = Math.floor((today.getTime() - membershipStart.getTime()) / 86400000);
    const weeksActive = Math.max(1, membershipDays / 7);
    const averageVisitsPerWeek = subscription.lastVisitDate ? Math.round((membershipDays / daysInactive) / weeksActive * 10) / 10 : 0;

    return {
      memberId: subscription.id,
      memberName: subscription.memberName,
      phone: subscription.phone,
      lastVisitDate: subscription.lastVisitDate || subscription.startDate,
      daysInactive,
      riskLevel,
      visitFrequency: membershipDays > 0 ? Math.round(daysInactive / membershipDays * 100) : 0,
      averageVisitsPerWeek: Math.max(0, averageVisitsPerWeek),
      totalVisits: Math.floor(membershipDays / (daysInactive + 1)),
    };
  };

  const getEngagementMetrics = (): MemberEngagementMetrics[] => {
    return subscriptions.map(calculateMemberEngagement).sort((a, b) => b.daysInactive - a.daysInactive);
  };

  const getChurnAnalytics = (): ChurnAnalytics => {
    const totalMembers = subscriptions.length;
    const activeMembers = subscriptions.filter(s => s.status === 'Active').length;
    const inactiveMembers = subscriptions.filter(s => s.status === 'Expired').length;

    const engagementMetrics = getEngagementMetrics();
    const atRiskMembers = engagementMetrics.filter(m => m.riskLevel === 'medium' || m.riskLevel === 'high').length;
    const criticalRiskMembers = engagementMetrics.filter(m => m.riskLevel === 'critical').length;

    const churnRate = totalMembers > 0 ? Math.round((inactiveMembers / totalMembers) * 100) : 0;
    const retentionRate = totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0;

    const averageInactiveDays = engagementMetrics.length > 0
      ? Math.round(engagementMetrics.reduce((sum, m) => sum + m.daysInactive, 0) / engagementMetrics.length)
      : 0;

    return {
      totalMembers,
      activeMembers,
      inactiveMembers,
      atRiskMembers,
      criticalRiskMembers,
      churnRate,
      retentionRate,
      averageInactiveDays,
      monthlyChurnTrend: [churnRate, Math.round(churnRate * 0.9), Math.round(churnRate * 1.1), Math.round(churnRate * 0.8), Math.round(churnRate * 1.2), Math.round(churnRate * 0.95)],
      topChurnReasons: [
        { reason: 'Inactivity (10+ days)', count: criticalRiskMembers },
        { reason: 'Expired Membership', count: inactiveMembers },
        { reason: 'Payment Issues', count: Math.round(inactiveMembers * 0.3) },
        { reason: 'Relocation', count: Math.round(inactiveMembers * 0.15) },
      ],
    };
  };

  const resetToDefaults = () => {
    setBusinessInfo(DEFAULT_BUSINESS_INFO);
    setSubscriptions(DEFAULT_SUBSCRIPTIONS);
    setPrograms(DEFAULT_PROGRAMS);
    setMemberships(DEFAULT_MEMBERSHIPS);
    setTrainers(DEFAULT_TRAINERS);
    setFacilities(DEFAULT_FACILITIES);
    setLeads(DEFAULT_LEADS);
    setCampaigns(DEFAULT_CAMPAIGNS);
    setExercises(DEFAULT_EXERCISES);
    setWorkoutPlans(DEFAULT_WORKOUT_PLANS);
    setDietPlans(DEFAULT_DIET_PLANS);
    setMemberAssignments(DEFAULT_MEMBER_ASSIGNMENTS);
    localStorage.removeItem('petalyx_gym_state');
  };

  return {
    businessInfo,
    updateBusinessInfo,
    subscriptions,
    addSubscription,
    updateSubscription,
    renewSubscription,
    deleteSubscription,
    programs,
    addProgram,
    updateProgram,
    deleteProgram,
    memberships,
    addMembership,
    updateMembership,
    deleteMembership,
    trainers,
    addTrainer,
    updateTrainer,
    deleteTrainer,
    facilities,
    updateFacility,
    reviews,
    updateReview,
    gallery,
    addGalleryItem,
    deleteGalleryItem,
    leads,
    updateLeadStatus,
    deleteLead,
    campaigns,
    addCampaign,
    updateCampaign,
    deleteCampaign,
    calculateMemberEngagement,
    getEngagementMetrics,
    getChurnAnalytics,
    exercises,
    addExercise,
    updateExercise,
    deleteExercise,
    workoutPlans,
    addWorkoutPlan,
    updateWorkoutPlan,
    deleteWorkoutPlan,
    dietPlans,
    addDietPlan,
    updateDietPlan,
    deleteDietPlan,
    memberAssignments,
    addMemberAssignment,
    updateMemberAssignment,
    deleteMemberAssignment,
    resetToDefaults,
  };
}

