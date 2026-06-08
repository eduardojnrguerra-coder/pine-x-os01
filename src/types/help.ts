export type HelpArticle = {
  id: string;
  title: string;
  shortDescription: string;
  whyItMatters?: string;
  steps?: string[];
  example?: string;
  warning?: string;
  tip?: string;
  relatedFields: string[];
  lastUpdated: string;
};
