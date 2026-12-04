import { type SchemaTypeDefinition } from 'sanity';
import { pressRelease } from './pressRelease';
import { blogPost } from './blogPost';
import { dossier } from './dossier';
import { siteMetrics } from './siteMetrics';
import { weeklyDispatch } from './weeklyDispatch';

export const schemaTypes: SchemaTypeDefinition[] = [
  pressRelease,
  blogPost,
  dossier,
  weeklyDispatch,
  siteMetrics,
];
