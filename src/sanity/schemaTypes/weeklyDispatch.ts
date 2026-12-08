import { defineField, defineType } from 'sanity';

export const weeklyDispatch = defineType({
  name: 'weeklyDispatch',
  title: '1BWS Weekly Intelligence Dispatch (Flow)',
  type: 'document',
  fields: [
    defineField({
      name: 'issueNo',
      title: 'Issue No. (e.g. 2026-W49 or 2026-23)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'episodeCode',
      title: 'Episode Code (e.g. EP23)',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'lang',
      title: 'Language',
      type: 'string',
      options: {
        list: [
          { title: 'Korean (KO)', value: 'ko' },
          { title: 'English (EN)', value: 'en' },
        ],
        layout: 'radio',
      },
      initialValue: 'ko',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Dispatch Status',
      type: 'string',
      options: {
        list: [
          { title: 'Draft (3-Min Review)', value: 'draft' },
          { title: 'Scheduled (Tue 07:00 KST)', value: 'scheduled' },
          { title: 'Published (Live Web Archive)', value: 'published' },
          { title: 'Cancelled / Rejected (반려 · 취소)', value: 'cancelled' },
        ],
        layout: 'radio',
      },
      initialValue: 'draft',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'reviewToken',
      title: 'Internal Review Token (Loginless 3-Min Review)',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      options: { source: 'issueNo', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subject',
      title: 'Email Subject Line',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'previewText',
      title: 'Inbox Preview Text',
      type: 'string',
    }),
    defineField({
      name: 'timelyHook',
      title: 'Timely Hook (3–4 Lines Max)',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tierAStats',
      title: '3 Tier A Anchor Metrics',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'statAnchor',
          fields: [
            { name: 'value', title: 'Value (e.g. 140주 / $3T)', type: 'string' },
            { name: 'label', title: 'Context Label (1 line)', type: 'string' },
          ],
        },
      ],
      validation: (Rule) => Rule.max(3),
    }),
    defineField({
      name: 'youtubeUrl',
      title: 'YouTube Episode URL',
      type: 'url',
    }),
    defineField({
      name: 'dossierUrl',
      title: 'Published Intelligence Dossier URL',
      type: 'url',
    }),
    defineField({
      name: 'containsSponsor',
      title: 'Contains Sponsor / Commercial Block ((광고) prefix required in KR)',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'scheduledFor',
      title: 'Scheduled Send Time (Tue 07:00 KST)',
      type: 'datetime',
    }),
    defineField({
      name: 'resendBroadcastId',
      title: 'Resend Broadcast ID',
      type: 'string',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
    }),
    defineField({
      name: 'notionReviewPageId',
      title: 'Notion Content Review Hub Page ID',
      type: 'string',
    }),
    defineField({
      name: 'reviewNote',
      title: 'Review / Rejection Note (검수 · 반려 메모)',
      type: 'text',
      rows: 3,
    }),
  ],
  preview: {
    select: {
      title: 'subject',
      issueNo: 'issueNo',
      lang: 'lang',
      status: 'status',
    },
    prepare({ title, issueNo, lang, status }) {
      return {
        title: title || 'Untitled Dispatch',
        subtitle: `${issueNo || '-'} · ${String(lang || 'ko').toUpperCase()} · ${status || 'draft'}`,
      };
    },
  },
});
