import { defineField, defineType } from 'sanity';

export const weeklyDispatch = defineType({
  name: 'weeklyDispatch',
  title: '1BWS Weekly Intelligence Brief (v2.0)',
  type: 'document',
  fields: [
    defineField({
      name: 'issueNo',
      title: 'Issue No. (e.g. 2026-W50 or 2026-23)',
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
          { title: 'Scheduled (Fri 07:00 KST)', value: 'scheduled' },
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
      name: 'readTimeMinutes',
      title: 'Estimated Read Time (Minutes)',
      type: 'number',
      initialValue: 4,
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
      title: "Section 0: Editor's Note / 이번 주 한 줄 시선 (3-4 Lines)",
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    // Section 1: THIS WEEK ON 1BWS (Mon Podcast Build-up + Thu Talking-Head Pairing)
    defineField({
      name: 'podcastTitle',
      title: 'Section 1A: Mon 18:00 Podcast Build-up Title',
      type: 'string',
    }),
    defineField({
      name: 'podcastSummary',
      title: 'Section 1A: Mon 18:00 Podcast Build-up Summary',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'podcastUrl',
      title: 'Section 1A: Mon 18:00 Podcast URL',
      type: 'url',
    }),
    defineField({
      name: 'featuredEpisodeTitle',
      title: 'Section 1B: Thu 18:00 Talking-Head Episode Title',
      type: 'string',
    }),
    defineField({
      name: 'featuredEpisodeSummary',
      title: 'Section 1B: Thu 18:00 Talking-Head Summary',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'youtubeUrl',
      title: 'Section 1B: Thu 18:00 Talking-Head YouTube URL',
      type: 'url',
    }),
    defineField({
      name: 'dossierUrl',
      title: 'Published / Unlisted Stock Dossier URL',
      type: 'url',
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
    // Section 2: THE BIG 4 SIGNALS
    defineField({
      name: 'big4Signals',
      title: 'Section 2: THE BIG 4 SIGNALS (지정학·안보 / 테크·AI·인프라 / 글로벌 경제·자본 / 코리아 링크)',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'signalBrief',
          fields: [
            {
              name: 'category',
              title: 'Category',
              type: 'string',
              options: {
                list: [
                  { title: '지정학·안보', value: '지정학·안보' },
                  { title: '테크·AI·인프라', value: '테크·AI·인프라' },
                  { title: '글로벌 경제·자본', value: '글로벌 경제·자본' },
                  { title: '코리아 링크', value: '코리아 링크' },
                ],
              },
            },
            { name: 'headline', title: 'Headline', type: 'string' },
            { name: 'fact', title: '1-Line Fact (+ Number)', type: 'text', rows: 2 },
            { name: 'mechanism', title: 'Hidden Mechanism (이면의 구조)', type: 'text', rows: 2 },
            { name: 'koreaImpact', title: 'Korea / Business Implication (한국 직결)', type: 'text', rows: 2 },
            { name: 'sourceName', title: 'Primary Source Name', type: 'string' },
            { name: 'sourceUrl', title: 'Primary Source URL', type: 'url' },
            { name: 'radarPageId', title: 'Notion Daily Signal Radar Page ID', type: 'string' },
          ],
        },
      ],
      validation: (Rule) => Rule.max(6),
    }),
    // Section 3: Optional Partner Brief
    defineField({
      name: 'containsSponsor',
      title: 'Contains Sponsor / Partner Brief ((광고) prefix required in KR)',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'sponsorBlock',
      title: 'Section 3: PARTNER BRIEF (Optional)',
      type: 'object',
      fields: [
        { name: 'partnerName', title: 'Partner Brand Name', type: 'string' },
        { name: 'headline', title: 'Partner Headline', type: 'string' },
        { name: 'body', title: 'Partner Insight Copy', type: 'text', rows: 3 },
        { name: 'ctaLabel', title: 'CTA Button Label', type: 'string' },
        { name: 'ctaUrl', title: 'CTA URL', type: 'url' },
      ],
    }),
    // Section 4: THE RECEIPT (Single-Number Impact Card)
    defineField({
      name: 'receiptCard',
      title: 'Section 4: THE RECEIPT (금주의 숫자 영수증)',
      type: 'object',
      fields: [
        { name: 'bigNumber', title: 'Big Number (e.g. 140주 / $1조)', type: 'string' },
        { name: 'label', title: 'Short Context Title', type: 'string' },
        { name: 'explanation', title: '2-Line Explanation', type: 'text', rows: 2 },
        { name: 'source', title: 'Primary Data Source', type: 'string' },
      ],
    }),
    // Section 5: NEXT WEEK'S WATCHLIST (3 Upcoming Events)
    defineField({
      name: 'watchlist',
      title: "Section 5: NEXT WEEK'S WATCHLIST (다음 주 미리 볼 일정 3개)",
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'watchlistItem',
          fields: [
            { name: 'dateLabel', title: 'Date Label (e.g. 12/15 (월))', type: 'string' },
            { name: 'event', title: 'Event Name', type: 'string' },
            { name: 'watchPoint', title: '1-Line Watch Point', type: 'string' },
          ],
        },
      ],
      validation: (Rule) => Rule.max(5),
    }),
    defineField({
      name: 'scheduledFor',
      title: 'Scheduled Send Time (Fri 07:00 KST)',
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
