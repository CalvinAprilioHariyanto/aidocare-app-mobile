// Visit types a patient can choose when booking (same as the web app).
export const visitTypes = [
  { id: 'general', label: 'General consultation', description: 'In person, for a new health concern' },
  { id: 'follow-up', label: 'Follow-up visit', description: 'Check how a treatment is going' },
  { id: 'video', label: 'Video consultation', description: 'Talk to your doctor over video' },
] as const;
