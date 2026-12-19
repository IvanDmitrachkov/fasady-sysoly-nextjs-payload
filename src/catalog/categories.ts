const productCategories = [
  { value: 'straight', label: 'Прямые фасады' },
  { value: 'handles', label: 'С интегрированной ручкой' },
  { value: 'milled', label: 'С фрезеровкой' },
  { value: 'radius', label: 'Радиальные фасады' },
  { value: 'worktops', label: 'Столешницы' },
] as const

export const contentCategories = [
  ...productCategories,
  { value: 'service', label: 'Услуга' },
  { value: 'work', label: 'Пример работы' },
] as const
