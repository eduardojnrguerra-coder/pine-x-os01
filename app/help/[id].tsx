import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { HelpArticleScreen } from "@/src/components/help/HelpArticleScreen";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getHelpArticle } from "@/src/lib/help/helpArticles";
import { trackSafeEvent } from "@/src/lib/analytics/track";

export default function HelpArticleRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const article = getHelpArticle(id);

  useEffect(() => {
    if (id) trackSafeEvent("help_article_viewed", { screen: "help_article", source: id }).catch(() => undefined);
  }, [id]);

  if (!article) {
    return (
      <Screen>
        <Text tone="headline">Guide not found</Text>
      </Screen>
    );
  }

  return <HelpArticleScreen article={article} onBack={() => router.back()} />;
}
