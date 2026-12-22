import type { Access, CollectionConfig, Field, GlobalConfig } from 'payload'
import { isPhoneNumber } from './contact-links'

const signedIn: Access = ({ req }) => Boolean(req.user)
const publicRead = () => true
const referenceAccess = { read: publicRead, create: signedIn, update: signedIn, delete: signedIn }
const globalAccess = { read: publicRead, update: signedIn }

function image(name: string, label: string): Field {
  return { name, label, type: 'upload', relationTo: 'media' }
}

const section: Field = { name: 'section', label: 'Раздел каталога', type: 'relationship', relationTo: 'catalog-sections' }
const showcaseFields: Field[] = [
  { name: 'title', label: 'Заголовок', type: 'text', required: true },
  { name: 'description', label: 'Текст', type: 'textarea', required: true },
  section,
  { name: 'linkLabel', label: 'Текст ссылки', type: 'text', required: true },
  image('cover', 'Основное изображение'),
]

function featured(name: string, label: string, kind: 'product' | 'service'): Field {
  return {
    name, label, type: 'array',
    fields: [
      {
        name: 'item', label: 'Карточка', type: 'relationship', relationTo: 'catalog',
        filterOptions: { kind: { equals: kind } },
      },
      { name: 'label', label: 'Подпись на главной', type: 'text' },
      image('image', 'Изображение для главной'),
    ],
  }
}

export const catalogSections: CollectionConfig = {
  slug: 'catalog-sections',
  labels: { singular: 'Раздел каталога', plural: 'Разделы каталога' },
  admin: {
    description: 'Группы изделий на странице «Каталог». Здесь задаются название, адрес, оформление и порядок показа разделов.',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'position'],
  },
  access: referenceAccess,
  fields: [
    { name: 'title', label: 'Название', type: 'text', required: true },
    {
      name: 'slug', label: 'Адрес', type: 'text', required: true, unique: true,
      access: { update: () => false },
      validate: (value: string | null | undefined) =>
        Boolean(value && value !== 'service' && value !== 'work' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
        'Используйте строчные латинские буквы и цифры, разделённые дефисом.',
      admin: { description: 'Используется в публичных ссылках и задаётся при создании.' },
    },
    { name: 'description', label: 'Описание на странице раздела', type: 'textarea', required: true },
    { name: 'intro', label: 'Текст на развороте каталога', type: 'textarea', required: true },
    image('cover', 'Обложка'),
    image('detail', 'Дополнительное изображение'),
    { name: 'position', label: 'Порядок показа', type: 'number', defaultValue: 100 },
  ],
}

export const priceGroups: CollectionConfig = {
  slug: 'price-groups',
  labels: { singular: 'Раздел прайса', plural: 'Разделы прайса' },
  admin: {
    description: 'Названия и порядок групп на странице «Прайс-лист». Цены и сроки редактируются в коллекции «Прайс-лист».',
    useAsTitle: 'title',
    defaultColumns: ['title', 'position'],
  },
  access: referenceAccess,
  fields: [
    { name: 'title', label: 'Название', type: 'text', required: true, unique: true },
    { name: 'position', label: 'Порядок показа', type: 'number', defaultValue: 100 },
  ],
}

export const siteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Настройки сайта',
  admin: { description: 'Общие контакты, график работы, условия доставки и гарантии, которые используются на страницах сайта.' },
  access: globalAccess,
  fields: [
    {
      name: 'phone', label: 'Телефон', type: 'text', required: true,
      validate: (value: string | null | undefined) =>
        Boolean(value && isPhoneNumber(value)) || 'Укажите номер телефона.',
    },
    { name: 'email', label: 'Почта', type: 'email', required: true },
    { name: 'address', label: 'Адрес', type: 'text', required: true },
    { name: 'schedule', label: 'График работы', type: 'text', required: true },
    {
      name: 'socialUrl', label: 'ВКонтакте', type: 'text',
      validate: (value: string | null | undefined) =>
        !value || /^https:\/\//i.test(value) || 'Укажите ссылку, начинающуюся с https://.',
    },
    {
      name: 'additionalContacts', label: 'Дополнительные контакты', type: 'array',
      labels: { singular: 'Дополнительный контакт', plural: 'Дополнительные контакты' },
      admin: { description: 'Показываются на странице «Контакты» в порядке списка.' },
      fields: [
        { name: 'title', label: 'Заголовок', type: 'text', required: true },
        {
          name: 'type', label: 'Тип', type: 'select', required: true, defaultValue: 'other',
          options: [
            { value: 'phone', label: 'Телефон' },
            { value: 'website', label: 'Сайт' },
            { value: 'vk', label: 'ВКонтакте' },
            { value: 'instagram', label: 'Instagram' },
            { value: 'max', label: 'MAX' },
            { value: 'other', label: 'Другое' },
          ],
        },
        {
          name: 'value', label: 'Значение', type: 'text', required: true,
          admin: { description: 'Введите номер, полную ссылку с https:// или текст.' },
          validate: (value: string | null | undefined, { siblingData }: { siblingData: { type?: string } }) => {
            if (!value?.trim()) return 'Укажите значение контакта.'
            if (siblingData.type === 'phone' && !isPhoneNumber(value.trim())) return 'Укажите номер телефона.'
            return true
          },
        },
      ],
    },
    { name: 'delivery', label: 'Условия доставки', type: 'textarea', required: true },
    { name: 'warranty', label: 'Гарантия', type: 'textarea', required: true },
  ],
}

export const orderPage: GlobalConfig = {
  slug: 'order-page',
  label: 'Как заказать',
  admin: { description: 'Текст и ссылки для страницы «Как заказать». Условия доставки и гарантии редактируются в «Настройках сайта».' },
  access: globalAccess,
  fields: [{ name: 'instructions', label: 'Инструкция', type: 'richText' }],
}

export const homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Главная страница',
  admin: { description: 'Первый экран, быстрые ссылки, подборки изделий и услуг и преимущества на главной странице сайта.' },
  access: globalAccess,
  fields: [
    {
      name: 'hero', label: 'Первый экран', type: 'group',
      fields: [
        { name: 'title', label: 'Заголовок', type: 'textarea', required: true },
        { name: 'description', label: 'Подзаголовок', type: 'textarea', required: true },
        image('left', 'Изображение слева'),
        image('top', 'Изображение сверху'),
        image('side', 'Изображение сбоку'),
      ],
    },
    {
      name: 'quickLinks', label: 'Быстрые ссылки', type: 'array',
      fields: [
        { name: 'label', label: 'Текст ссылки', type: 'text', required: true },
        {
          name: 'type', label: 'Назначение', type: 'select', required: true, defaultValue: 'content',
          options: [
            { value: 'content', label: 'Карточка или раздел' },
            { value: 'catalog', label: 'Каталог' },
            { value: 'prices', label: 'Прайс-лист' },
          ],
        },
        {
          name: 'target', label: 'Карточка или раздел', type: 'relationship',
          relationTo: ['catalog', 'catalog-sections'], required: true,
          admin: { condition: (_data, siblingData) => siblingData.type === 'content' },
        },
      ],
    },
    {
      name: 'milling', label: 'Фрезеровка', type: 'group',
      fields: [...showcaseFields, featured('models', 'Выбранные модели', 'product')],
    },
    { name: 'handles', label: 'Интегрированные ручки', type: 'group', fields: [...showcaseFields, image('detail', 'Крупный план')] },
    { name: 'radius', label: 'Радиусные фасады', type: 'group', fields: showcaseFields },
    {
      name: 'services', label: 'Покрытия и услуги', type: 'group',
      fields: [
        { name: 'title', label: 'Заголовок', type: 'text', required: true },
        { name: 'linkLabel', label: 'Текст ссылки на список услуг', type: 'text', required: true },
        featured('items', 'Выбранные услуги', 'service'),
      ],
    },
    {
      name: 'benefits', label: 'Преимущества', type: 'array',
      fields: [
        { name: 'title', label: 'Заголовок', type: 'text', required: true },
        { name: 'description', label: 'Описание', type: 'textarea', required: true },
      ],
    },
    image('contactsImage', 'Изображение рядом с контактами'),
  ],
}
