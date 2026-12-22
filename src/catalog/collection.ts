import type { CollectionConfig } from 'payload'
import { contentCategories } from './categories'

export const catalogGalleryLimit = 9

export const catalogCollection: CollectionConfig = {
  slug: 'catalog',
  labels: { singular: 'Позиция', plural: 'Каталог и услуги' },
  admin: {
    description: 'Карточки для разделов «Каталог», «Услуги» и «Примеры работ». Выберите тип записи, а для изделия укажите раздел каталога.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'section', '_status'],
  },
  access: {
    read: ({ req }) => req.user ? true : { _status: { equals: 'published' } },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', label: 'Название', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Адрес',
      type: 'text',
      required: true,
      unique: true,
      validate: (value: string | null | undefined) =>
        Boolean(value && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
        'Используйте строчные латинские буквы и цифры, разделённые дефисом.',
    },
    { name: 'category', type: 'select', options: [...contentCategories], admin: { hidden: true } },
    {
      name: 'kind', label: 'Тип записи', type: 'select', required: true, index: true,
      options: [
        { value: 'product', label: 'Изделие' },
        { value: 'service', label: 'Услуга' },
        { value: 'work', label: 'Пример работы' },
      ],
    },
    {
      name: 'section', label: 'Раздел каталога', type: 'relationship',
      relationTo: 'catalog-sections', required: true, index: true,
      admin: { condition: (data) => data.kind === 'product' },
    },
    { name: 'position', label: 'Порядок показа', type: 'number', defaultValue: 100 },
    {
      name: 'cover',
      label: 'Изображение',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: (data) => data.kind !== 'product' },
    },
    {
      name: 'thumbnail',
      label: 'Миниатюра фасада',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (data) => data.kind === 'product',
        description: 'Фото отдельного изделия целиком. Сайт покажет его с исходными пропорциями.',
      },
    },
    {
      name: 'gallery',
      label: 'Фотографии фасада',
      type: 'array',
      maxRows: catalogGalleryLimit,
      fields: [
        { name: 'image', label: 'Фотография', type: 'upload', relationTo: 'media', required: true },
      ],
      admin: {
        condition: (data) => data.kind === 'product',
        description: 'Первое фото становится основным. Остальные показываются в порядке списка.',
      },
    },
    { name: 'diagram', label: 'Схема', type: 'upload', relationTo: 'media' },
    { name: 'description', label: 'Описание', type: 'textarea', required: true },
    {
      name: 'specs',
      label: 'Характеристики',
      type: 'array',
      fields: [
        { name: 'label', label: 'Параметр', type: 'text', required: true },
        { name: 'value', label: 'Значение', type: 'text', required: true },
      ],
    },
    {
      name: 'services',
      label: 'Связанные услуги',
      type: 'relationship',
      relationTo: 'catalog',
      hasMany: true,
      filterOptions: { kind: { equals: 'service' } },
      admin: { condition: (data) => data.kind !== 'service' },
    },
    {
      name: 'price',
      label: 'Цена с единицей измерения',
      type: 'text',
      admin: { hidden: true },
    },
    { name: 'leadTime', label: 'Срок изготовления', type: 'text', admin: { hidden: true } },
  ],
}
