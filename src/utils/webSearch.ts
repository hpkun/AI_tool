/**
 * 网络搜索服务
 * 当前项目未接入百炼的搜索能力，保留空结果以避免影响主流程
 */

export interface WebSearchRequest {
  search_query: string;
  search_engine?: 'search_std' | 'search_pro' | 'search_pro_sogou' | 'search_pro_quark';
  search_intent?: boolean;
  count?: number;
  search_domain_filter?: string;
  search_recency_filter?: 'oneDay' | 'oneWeek' | 'oneMonth' | 'oneYear' | 'noLimit';
  content_size?: 'medium' | 'high';
  request_id?: string;
  user_id?: string;
}

export interface SearchIntent {
  query: string;
  intent: 'SEARCH_ALL' | 'SEARCH_NONE' | 'SEARCH_ALWAYS';
  keywords: string;
}

export interface SearchResult {
  title: string;
  content: string;
  link: string;
  media: string;
  icon?: string;
  refer?: string;
  publish_date?: string;
}

export interface WebSearchResponse {
  id: string;
  created: number;
  request_id: string;
  search_intent: SearchIntent[];
  search_result: SearchResult[];
}

export interface WebSearchError {
  error: {
    code: string;
    message: string;
  };
}

export async function searchWeb(
  query: string,
  options?: {
    search_engine?: WebSearchRequest['search_engine'];
    count?: number;
    content_size?: 'medium' | 'high';
    search_recency_filter?: WebSearchRequest['search_recency_filter'];
  }
): Promise<WebSearchResponse> {
  console.warn('⚠️ 注意: 当前未接入百炼网络搜索功能，返回空搜索结果');
  
  return {
    id: `empty-search-${Date.now()}`,
    created: Math.floor(Date.now() / 1000),
    request_id: `search-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    search_intent: [],
    search_result: []
  };

}

/**
 * 格式化搜索结果，生成摘要文本
 */
export function formatSearchResults(results: SearchResult[]): string {
  if (results.length === 0) {
    return '未找到相关信息。';
  }

  let formatted = `找到 ${results.length} 条相关信息：\n\n`;

  results.forEach((result, index) => {
    formatted += `${index + 1}. **${result.title}**\n`;
    formatted += `   ${result.content}\n`;
    formatted += `   来源: ${result.media} | [链接](${result.link})\n\n`;
  });

  return formatted;
}

/**
 * 提取搜索结果中的链接列表
 */
export function extractSearchLinks(results: SearchResult[]): Array<{ title: string; url: string; media: string }> {
  return results.map(result => ({
    title: result.title,
    url: result.link,
    media: result.media,
  }));
}

