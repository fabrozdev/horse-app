const buildSystemPrompt = (prompt: string): LLmPayload => {
  return {
    role: 'system',
    content: prompt,
  };
};

export { buildSystemPrompt };
