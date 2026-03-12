export const DEPARTMENTS = [
  'Engineering',
  'Human Resources',
  'Finance',
  'Marketing',
  'Sales',
  'Operations',
  'Design',
  'Product',
  'Legal',
  'Customer Support',
  'IT',
  'Administration',
] as const;

export type Department = (typeof DEPARTMENTS)[number];
