import sourceCatalog from '../data/source-catalog.json';
import taxonomy from '../data/taxonomy.json';
import editorial from '../../content/editorial/models.id.json';

export { taxonomy };

export type Model = (typeof sourceCatalog.models)[number] & {
  editorial: (typeof editorial)[keyof typeof editorial];
  collection: (typeof taxonomy.collections)[keyof typeof taxonomy.collections];
};

export const collections = sourceCatalog.collections.map((collection) => ({
  ...collection,
  ...taxonomy.collections[collection.id as keyof typeof taxonomy.collections],
  count: collection.modelIds.length
}));

export const models: Model[] = sourceCatalog.models.map((model) => ({
  ...model,
  editorial: editorial[model.id as keyof typeof editorial],
  collection: taxonomy.collections[model.collectionId as keyof typeof taxonomy.collections]
}));

export const featuredModels = models
  .filter((model) => model.featured)
  .sort((a, b) => (a.featuredRank || 99) - (b.featuredRank || 99));

export const priorityModels = models.filter((model) => model.editorial.priorityCandidate);

export function getCollectionBySlug(slug: string) {
  return collections.find((collection) => collection.slug === slug);
}

export function getModelsByCollection(collectionId: string) {
  return models.filter((model) => model.collectionId === collectionId);
}

export function labelFor(map: Record<string, string | { label: string }>, id: string) {
  const value = map[id];
  return typeof value === 'string' ? value : value?.label || id;
}
