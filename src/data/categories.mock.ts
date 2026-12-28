import type { CategoryInfo } from '@/types'

export const MOCK_CATEGORIES: CategoryInfo[] = [
  {
    id: 'analgesicos',
    name: 'Analgésicos y Fiebre',
    shortName: 'Analgésicos',
    description: 'Alivio confiable para dolores musculares, cefaleas y cuadros febriles.',
    image: '/images/prod-analgesics.jpg',
  },
  {
    id: 'vitaminas',
    name: 'Vitaminas y Defensas',
    shortName: 'Vitaminas',
    description: 'Suplementos diarios para energía, inmunidad y bienestar familiar.',
    image: '/images/prod-vitamins.jpg',
  },
  {
    id: 'respiratorio',
    name: 'Cuidado Respiratorio',
    shortName: 'Respiratorio',
    description: 'Soluciones nasales, jarabes y alivio para vías respiratorias.',
    image: '/images/prod-respiratory.jpg',
  },
  {
    id: 'dermocosmetica',
    name: 'Dermocosmética',
    shortName: 'Dermocosmética',
    description: 'Hidratación reparadora y fotoprotección clínica para toda la familia.',
    image: '/images/prod-dermo.jpg',
  },
  {
    id: 'pediatrico',
    name: 'Cuidado Pediátrico',
    shortName: 'Pediátrico',
    description: 'Hidratación oral y monitoreo suave pensado para los más pequeños.',
    image: '/images/prod-pediatric.jpg',
  },
  {
    id: 'botiquin',
    name: 'Botiquín del Hogar',
    shortName: 'Botiquín',
    description: 'Antisépticos, gasas estériles e insumos esenciales de primeros auxilios.',
    image: '/images/prod-first-aid.jpg',
  },
]
