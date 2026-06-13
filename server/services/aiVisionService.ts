/**
 * 阿里云百炼 AI 视觉与文档分析服务
 */

import fs from 'fs/promises';
import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_BAILIAN_API_KEY = 'sk-93925781874441c69f406a39ed1170a8';
const BAILIAN_API_URL =
  process.env.BAILIAN_API_URL ||
  process.env.VITE_BAILIAN_API_URL ||
  'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const BAILIAN_TEXT_MODEL =
  process.env.BAILIAN_TEXT_MODEL ||
  process.env.BAILIAN_MODEL ||
  process.env.VITE_BAILIAN_TEXT_MODEL ||
  process.env.VITE_BAILIAN_MODEL ||
  'qwen-plus';
const BAILIAN_VISION_MODEL =
  process.env.BAILIAN_VISION_MODEL ||
  process.env.VITE_BAILIAN_VISION_MODEL ||
  'qwen-vl-plus';
const BAILIAN_API_KEY =
  process.env.BAILIAN_API_KEY ||
  process.env.VITE_BAILIAN_API_KEY ||
  process.env.DEEPSEEK_API_KEY ||
  process.env.VITE_DEEPSEEK_API_KEY ||
  process.env.ZHIPUAI_API_KEY ||
  process.env.VITE_ZHIPUAI_API_KEY ||
  process.env.VITE_GLM_API_KEY ||
  DEFAULT_BAILIAN_API_KEY;

interface ImageAnalysisResult {
  description: string;
  tags: string[];
  detailedAnalysis: any;
  suggestedTitle?: string;
  suggestedType?: 'task' | 'event' | 'note' | 'data';
}

export async function imageToBase64(filePath: string): Promise<string> {
  const buffer = await fs.readFile(filePath);
  return buffer.toString('base64');
}

export async function analyzeImageWithAI(
  imageBase64: string,
  prompt?: string,
  _userId?: string
): Promise<ImageAnalysisResult> {
  const apiKey = BAILIAN_API_KEY;

  if (!apiKey) {
    throw new Error('阿里云百炼 API Key 未配置');
  }

  const defaultPrompt = `请详细分析这张图片，包括：
1. 图片的主要内容和场景描述
2. 图片中的关键信息和要点
3. 建议的标签（3-5个）
4. 如果图片包含任务、事件或笔记相关内容，请提取出来
5. 为这张图片生成一个合适的标题

请以JSON格式返回结果，包含以下字段：
{
  "description": "详细描述",
  "tags": ["标签1", "标签2", "标签3"],
  "title": "建议的标题",
  "type": "task|event|note|data",
  "extractedContent": {
    "tasks": ["任务1", "任务2"],
    "events": ["事件1"],
    "notes": ["笔记内容"]
  }
}`;

  try {
    const response = await fetch(BAILIAN_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: BAILIAN_VISION_MODEL,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt || defaultPrompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`,
                },
              },
            ],
          },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('百炼图片分析调用失败:', response.status, errorText);
      throw new Error(`百炼图片分析调用失败: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    let parsedContent;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsedContent = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(content);
    } catch {
      parsedContent = {
        description: content,
        tags: extractTagsFromText(content),
        title: '图片分析',
        type: 'note',
      };
    }

    return {
      description: parsedContent.description || content,
      tags: parsedContent.tags || [],
      detailedAnalysis: parsedContent,
      suggestedTitle: parsedContent.title,
      suggestedType: parsedContent.type || 'note',
    };
  } catch (error: any) {
    console.error('图片分析失败:', error);
    throw new Error(`图片分析失败: ${error.message}`);
  }
}

function extractTagsFromText(text: string): string[] {
  const commonTags = ['工作', '生活', '学习', '娱乐', '重要', '紧急'];
  const foundTags: string[] = [];

  for (const tag of commonTags) {
    if (text.includes(tag)) {
      foundTags.push(tag);
    }
  }

  return foundTags.slice(0, 5);
}

export async function analyzeDocumentWithAI(
  documentText: string,
  filename: string,
  _userId?: string
): Promise<ImageAnalysisResult> {
  const apiKey = BAILIAN_API_KEY;

  if (!apiKey) {
    throw new Error('阿里云百炼 API Key 未配置');
  }

  const prompt = `请分析以下文档内容（文件名：${filename}）：

${documentText.substring(0, 2000)} ${documentText.length > 2000 ? '...' : ''}

请提供：
1. 文档的主要内容摘要
2. 关键信息提取
3. 建议的标签（3-5个）
4. 如果包含任务或事件，请提取出来
5. 为这个文档生成一个合适的标题

请以JSON格式返回结果。`;

  try {
    const response = await fetch(BAILIAN_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: BAILIAN_TEXT_MODEL,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      throw new Error(`百炼文档分析调用失败: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    let parsedContent;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsedContent = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(content);
    } catch {
      parsedContent = {
        description: content,
        tags: extractTagsFromText(content),
        title: filename,
        type: 'note',
      };
    }

    return {
      description: parsedContent.description || content,
      tags: parsedContent.tags || [],
      detailedAnalysis: parsedContent,
      suggestedTitle: parsedContent.title,
      suggestedType: parsedContent.type || 'note',
    };
  } catch (error: any) {
    console.error('文档分析失败:', error);
    throw new Error(`文档分析失败: ${error.message}`);
  }
}

export async function extractPDFText(filePath: string): Promise<string> {
  return `PDF文档: ${filePath}`;
}

export async function extractPlainText(filePath: string): Promise<string> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error('读取文本文件失败:', error);
    return '';
  }
}
