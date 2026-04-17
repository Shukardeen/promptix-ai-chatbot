import { GoogleGenerativeAI } from '@google/generative-ai';
import { Message } from '../model/Message.model.js';
import { Session } from '../model/Session.model.js';
import { getModeConfig, MODES } from '../utils/Modes.js';
import { config } from '../config/env.js';

// SDK defaults to API version v1beta for model requests.
const genAI = new GoogleGenerativeAI(config.geminiKey);

/**
 * Extra model ids to try after `AI_MODEL` fails.
 * Use versioned ids — short names like `gemini-1.5-flash` often 404 on v1beta.
 */
const MODEL_FALLBACKS = [
  'gemini-2.0-flash-001',
  'gemini-1.5-flash-002',
  'gemini-1.5-flash-001',
  'gemini-1.5-pro-002',
];

function uniqueModels(primary) {
  const list = [primary, ...MODEL_FALLBACKS].filter(Boolean);
  return [...new Set(list)];
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Parse "Please retry in 41.18s" from Google quota errors. */
function parseRetryAfterMs(message) {
  const m = String(message).match(/Please retry in ([\d.]+)\s*s/i);
  if (m) {
    const sec = Number(m[1]);
    if (!Number.isNaN(sec)) return Math.min(Math.ceil(sec * 1000) + 500, 120_000);
  }
  return 45_000;
}

function isRateLimitError(err) {
  return err?.status === 429 || String(err?.message || '').includes('[429');
}

function isModelNotFoundError(err) {
  return err?.status === 404 || String(err?.message || '').includes('[404');
}

function systemInstructionContent(systemPrompt) {
  return { parts: [{ text: systemPrompt }] };
}

/** Pull a readable message from Google API / fetch-style errors. */
function formatGeminiError(err) {
  const raw = String(err?.message || err || '');
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return parsed.error.message;
    if (typeof parsed?.error === 'string') return parsed.error;
  } catch {
    // not JSON
  }
  return raw;
}

/**
 * Gemini chat history must:
 * - use roles `user` | `model`
 * - start with `user`
 * - alternate user → model → user → …
 * - omit empty text parts (can cause API errors)
 */
function buildGeminiHistory(messages) {
  const mapped = messages
    .map((m) => {
      const text = typeof m.content === 'string' ? m.content.trim() : '';
      if (!text) return null;
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text }],
      };
    })
    .filter(Boolean);

  while (mapped.length && mapped[0].role !== 'user') mapped.shift();

  const out = [];
  for (const item of mapped) {
    if (!out.length) {
      out.push(item);
      continue;
    }
    const last = out[out.length - 1];
    if (last.role === item.role) {
      last.parts[0].text += `\n${item.parts[0].text}`;
    } else {
      out.push(item);
    }
  }
  return out;
}

/** Some stream chunks have no text (safety/blocking); chunk.text() throws — ignore those chunks. */
function safeChunkText(chunk) {
  try {
    return chunk.text() || '';
  } catch {
    return '';
  }
}

// GET /api/chat/modes
export const getModes = (_req, res) => {
  const modes = Object.entries(MODES).map(([key, val]) => ({
    key,
    name:  val.name,
    emoji: val.emoji,
    color: val.color,
    desc:  val.desc,
  }));
  return res.json({ modes });
};

// POST /api/chat/send  (SSE streaming)
export const sendMessage = async (req, res, next) => {
  try {
    const { message, sessionId } = req.body;

    // Verify session belongs to user
    const session = await Session.findOne({ sessionId, userId: req.user._id });
    if (!session) {
      const err = new Error('Session not found');
      err.statusCode = 404;
      return next(err);
    }

    const modeConfig = getModeConfig(session.mode);

    // Persist user message
    await Message.create({
      userId:    req.user._id,
      sessionId,
      role:      'user',
      content:   message.trim(),
      mode:      session.mode,
    });

    // Fetch conversation history (newest first), then chronological excluding current user line
    const history = await Message.find({ sessionId, userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(config.maxHistoryMsgs)
      .lean();

    const priorMessages = history.reverse().slice(0, -1);
    const chatHistory = buildGeminiHistory(priorMessages);

    // Set up SSE
    res.setHeader('Content-Type',  'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection',    'keep-alive');
    res.flushHeaders();

    const contents = [
      ...chatHistory,
      { role: 'user', parts: [{ text: message.trim() }] },
    ];

    const generationConfig = {
      maxOutputTokens: Math.min(config.aiMaxTokens, 8192),
      temperature:     0.9,
      topP:            0.95,
    };

    const maxPerModelAttempts = 3;
    let result;
    let lastModelError;

    modelLoop: for (const modelId of uniqueModels(config.aiModel)) {
      for (let attempt = 0; attempt < maxPerModelAttempts; attempt++) {
        try {
          const model = genAI.getGenerativeModel({
            model:             modelId,
            systemInstruction: systemInstructionContent(modeConfig.systemPrompt),
            generationConfig,
          });
          result = await model.generateContentStream({ contents });
          break modelLoop;
        } catch (e) {
          lastModelError = e;
          const detail = formatGeminiError(e);

          if (isModelNotFoundError(e)) {
            console.warn(`[Gemini] model "${modelId}" not found, skipping:`, detail);
            continue modelLoop;
          }

          if (isRateLimitError(e) && attempt < maxPerModelAttempts - 1) {
            const waitMs = parseRetryAfterMs(detail);
            console.warn(
              `[Gemini] model "${modelId}" rate limited (429), waiting ${waitMs}ms then retry ${attempt + 2}/${maxPerModelAttempts}`
            );
            await sleep(waitMs);
            continue;
          }

          console.warn(`[Gemini] model "${modelId}" failed:`, detail);
          continue modelLoop;
        }
      }
    }

    if (!result) {
      throw lastModelError || new Error('No Gemini model available for streaming');
    }

    let fullResponse = '';
    let aborted = false;

    req.on('close', () => { aborted = true; });

    const stream = result.stream ?? result;
    for await (const chunk of stream) {
      if (aborted) break;
      const text = safeChunkText(chunk);
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    if (!aborted) {
      if (!fullResponse.trim()) {
        const msg =
          'No response text was returned (it may have been blocked by safety filters). Try rephrasing your message.';
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
        return;
      }

      await Promise.all([
        Message.create({
          userId:    req.user._id,
          sessionId,
          role:      'assistant',
          content:   fullResponse,
          mode:      session.mode,
        }),
        Session.findOneAndUpdate({ sessionId }, { updatedAt: new Date() }),
      ]);

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    }

    res.end();
  } catch (err) {
    const detail = formatGeminiError(err);
    console.error('Gemini stream error:', detail);
    if (config.nodeEnv === 'development') {
      console.error(err);
    }

    const errLower = detail.toLowerCase();
    const isQuota =
      detail.includes('[429') ||
      errLower.includes('429') ||
      errLower.includes('quota') ||
      errLower.includes('too many requests') ||
      errLower.includes('rate limit');
    const isModel =
      detail.includes('[404') ||
      errLower.includes('not found') ||
      errLower.includes('invalid model') ||
      errLower.includes('is not found for api version');

    let userMessage = 'AI stream error. Please try again.';
    if (isQuota) {
      userMessage =
        'Gemini API rate limit or quota was reached. Wait a minute and try again, or check usage and billing in Google AI Studio (https://aistudio.google.com).';
    } else if (isModel) {
      userMessage = `Model "${config.aiModel}" is not available for this API key. Set AI_MODEL in Backend/.env to a supported id (e.g. gemini-2.0-flash or gemini-1.5-flash-002).`;
    }

    if (!res.headersSent) return next(err);
    if (!res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          error: userMessage,
          ...(config.nodeEnv === 'development' && { detail }),
        })}\n\n`
      );
      res.end();
    }
  }
};
