/**
 * Twitter Content Generator Service
 * Sử dụng AI Service để generate tweets
 */

const aiService = require('./aiService');

/**
 * Generate tweet từ idea content với tone cụ thể
 */
async function generateTweet(ideaContent, tone = 'casual', provider = 'openai') {
  // Mapping tone sang mô tả chi tiết
  const toneDescriptions = {
    formal: 'chuyên nghiệp, trang trọng, học thuật',
    casual: 'thân thiện, gần gũi, dễ hiểu',
    funny: 'hài hước, vui vẻ, có emoji',
    professional: 'nghiêm túc, chuyên nghiệp, có giá trị'
  };

  const toneDesc = toneDescriptions[tone] || toneDescriptions.casual;

  // Tạo prompt chi tiết
  const prompt = `
Dựa trên ý tưởng sau, hãy viết 1 tweet:

YÊU CẦU:
- Tối đa 280 ký tự (BẮT BUỘC)
- Tone: ${toneDesc}
- Hấp dẫn, thu hút engagement
- Có thể dùng emoji phù hợp
- Viết bằng tiếng Việt
- Không cần hashtag

Ý TƯỞNG:
${ideaContent}

TWEET:
`.trim();

  try {
    // Gọi AI service với provider được chọn
    const result = await aiService.generate({
      prompt: prompt,
      provider: provider,
      temperature: tone === 'funny' ? 0.9 : 0.7,
    });

    let tweet = result.content.trim();

    // Remove các prefix không cần thiết
    tweet = tweet.replace(/^(Tweet:|TWEET:)\s*/i, '');
    tweet = tweet.replace(/^["']|["']$/g, '');

    // Đảm bảo không vượt quá 280 ký tự
    if (tweet.length > 280) {
      console.warn(`⚠️  Tweet quá dài (${tweet.length} chars), cắt ngắn...`);
      tweet = tweet.substring(0, 277) + '...';
    }

    return {
      tweet: tweet,
      provider: result.provider,
      model: result.model,
      tone: tone,
      length: tweet.length,
      usage: result.usage,
      generatedAt: result.generatedAt,
    };

  } catch (error) {
    console.error('❌ Error generating tweet:', error.message);
    throw new Error(`Failed to generate tweet: ${error.message}`);
  }
}

/**
 * Generate multiple tweet variations
 */
async function generateTweetVariations(ideaContent, tone = 'casual', count = 3, provider = 'openai') {
  const variations = [];
  
  for (let i = 0; i < count; i++) {
    try {
      console.log(`\n📝 Generating variation ${i + 1}/${count}...`);
      const result = await generateTweet(ideaContent, tone, provider);
      variations.push(result);
      
      // Delay nhỏ giữa các requests để tránh rate limit
      if (i < count - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`❌ Failed to generate variation ${i + 1}:`, error.message);
    }
  }

  return variations;
}

/**
 * Test generate với prompt tùy chỉnh
 */
async function generateCustomContent(prompt, provider = 'openai', temperature = 0.7) {
  try {
    const result = await aiService.generate({
      prompt: prompt,
      provider: provider,
      temperature: temperature,
    });

    return {
      content: result.content,
      provider: result.provider,
      model: result.model,
      usage: result.usage,
      generatedAt: result.generatedAt,
    };
  } catch (error) {
    console.error('❌ Error generating custom content:', error.message);
    throw new Error(`Failed to generate content: ${error.message}`);
  }
}

/**
 * Generate content cho platform cụ thể (Twitter, Facebook, LinkedIn, SEO)
 */
async function generateContentForPlatform(ideaContent, platform = 'twitter', tone = 'casual', provider = 'openai') {
  // Mapping tone sang mô tả chi tiết
  const toneDescriptions = {
    formal: 'chuyên nghiệp, trang trọng, học thuật',
    casual: 'thân thiện, gần gũi, dễ hiểu',
    funny: 'hài hước, vui vẻ, có emoji',
    professional: 'nghiêm túc, chuyên nghiệp, có giá trị'
  };

  const toneDesc = toneDescriptions[tone] || toneDescriptions.casual;

  // Platform-specific prompts và limits
  const platformConfigs = {
    twitter: {
      maxChars: 280,
      prompt: `
Dựa trên ý tưởng sau, hãy viết 1 tweet cho X (Twitter):

YÊU CẦU:
- Tối đa 280 ký tự (BẮT BUỘC)
- Tone: ${toneDesc}
- Hấp dẫn, thu hút engagement
- Có thể dùng emoji phù hợp
- Viết bằng tiếng Việt
- Có thể có hashtag nếu phù hợp

Ý TƯỞNG:
${ideaContent}

TWEET:
`.trim()
    },
    facebook: {
      maxChars: 5000,
      prompt: `
Dựa trên ý tưởng sau, hãy viết 1 post Facebook:

YÊU CẦU:
- Tối đa 5000 ký tự (khuyến nghị 250-500 ký tự)
- Tone: ${toneDesc}
- Format tự nhiên như post Facebook thật
- Có thể dùng emoji, line breaks
- Có thể có call-to-action
- Viết bằng tiếng Việt
- Hấp dẫn, storytelling, community-focused

Ý TƯỞNG:
${ideaContent}

FACEBOOK POST:
`.trim()
    },
    linkedin: {
      maxChars: 3000,
      prompt: `
Dựa trên ý tưởng sau, hãy viết 1 LinkedIn post:

YÊU CẦU:
- Tối đa 3000 ký tự (khuyến nghị 150-300 ký tự)
- Tone: ${toneDesc}, chuyên nghiệp, B2B
- Format LinkedIn post chuyên nghiệp
- Có thể có line breaks để dễ đọc
- Value-driven, industry insights
- Viết bằng tiếng Việt
- Professional, authoritative

Ý TƯỞNG:
${ideaContent}

LINKEDIN POST:
`.trim()
    },
    instagram: {
      maxChars: 2200,
      prompt: `
Dựa trên ý tưởng sau, hãy viết 1 Instagram caption:

YÊU CẦU:
- Tối đa 2200 ký tự (khuyến nghị 100-300 ký tự)
- Tone: ${toneDesc}, visual, engaging
- Format Instagram caption với hashtags
- Có thể dùng emoji phù hợp
- Có thể có line breaks
- Visual storytelling, aesthetic
- Viết bằng tiếng Việt
- Hấp dẫn, có thể có call-to-action

Ý TƯỞNG:
${ideaContent}

INSTAGRAM CAPTION:
`.trim()
    },
    tiktok: {
      maxChars: 2200,
      prompt: `
Dựa trên ý tưởng sau, hãy viết 1 TikTok caption:

YÊU CẦU:
- Tối đa 2200 ký tự (khuyến nghị 50-150 ký tự)
- Tone: ${toneDesc}, trendy, viral
- Format TikTok caption ngắn gọn, catchy
- Có thể dùng emoji, trending hashtags
- Hook mạnh ở đầu, engaging
- Viết bằng tiếng Việt
- Trendy, relatable, entertaining

Ý TƯỞNG:
${ideaContent}

TIKTOK CAPTION:
`.trim()
    },
    seo: {
      maxChars: null, // SEO có format đặc biệt
      prompt: `
Dựa trên ý tưởng sau, hãy tạo SEO meta tags và content outline:

YÊU CẦU:
- Meta title: Tối đa 60 ký tự, keyword-rich, hấp dẫn
- Meta description: Tối đa 160 ký tự, mô tả hấp dẫn, có CTA
- Content outline: 3-5 điểm chính cho bài viết
- SEO-optimized, keyword-rich
- Viết bằng tiếng Việt

Ý TƯỞNG:
${ideaContent}

OUTPUT FORMAT (JSON):
{
  "metaTitle": "Meta title ở đây (tối đa 60 ký tự)",
  "metaDescription": "Meta description ở đây (tối đa 160 ký tự)",
  "outline": [
    "Điểm 1: ...",
    "Điểm 2: ...",
    "Điểm 3: ..."
  ]
}
`.trim()
    }
  };

  const config = platformConfigs[platform.toLowerCase()];
  if (!config) {
    throw new Error(`Unsupported platform: ${platform}. Supported: twitter, facebook, linkedin, instagram, tiktok, seo`);
  }

  try {
    // Gọi AI service
    const result = await aiService.generate({
      prompt: config.prompt,
      provider: provider,
      temperature: tone === 'funny' ? 0.9 : 0.7,
    });

    let content = result.content.trim();

    // Xử lý content theo platform
    if (platform === 'seo') {
      // Parse JSON response cho SEO
      try {
        // Remove markdown code blocks nếu có
        content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const seoData = JSON.parse(content);
        
        return {
          content: seoData,
          platform: platform,
          provider: result.provider,
          model: result.model,
          tone: tone,
          format: 'seo',
          usage: result.usage,
          generatedAt: result.generatedAt,
        };
      } catch (parseError) {
        // Nếu không parse được JSON, tạo structure từ text
        const lines = content.split('\n').filter(l => l.trim());
        return {
          content: {
            metaTitle: lines[0]?.substring(0, 60) || 'Meta Title',
            metaDescription: lines[1]?.substring(0, 160) || 'Meta Description',
            outline: lines.slice(2).filter(l => l.trim()).slice(0, 5)
          },
          platform: platform,
          provider: result.provider,
          model: result.model,
          tone: tone,
          format: 'seo',
          usage: result.usage,
          generatedAt: result.generatedAt,
        };
      }
    } else {
      // Xử lý cho Twitter, Facebook, LinkedIn
      // Remove các prefix không cần thiết
      content = content.replace(/^(Tweet:|TWEET:|Facebook Post:|FACEBOOK POST:|LinkedIn Post:|LINKEDIN POST:)\s*/i, '');
      content = content.replace(/^["']|["']$/g, '');

      // Validate character limit
      if (config.maxChars && content.length > config.maxChars) {
        console.warn(`⚠️  ${platform} content quá dài (${content.length} chars), cắt ngắn...`);
        content = content.substring(0, config.maxChars - 3) + '...';
      }

      return {
        content: content,
        platform: platform,
        provider: result.provider,
        model: result.model,
        tone: tone,
        length: content.length,
        maxChars: config.maxChars,
        usage: result.usage,
        generatedAt: result.generatedAt,
      };
    }

  } catch (error) {
    console.error(`❌ Error generating ${platform} content:`, error.message);
    throw new Error(`Failed to generate ${platform} content: ${error.message}`);
  }
}

module.exports = {
  generateTweet,
  generateTweetVariations,
  generateCustomContent,
  generateContentForPlatform,
};
