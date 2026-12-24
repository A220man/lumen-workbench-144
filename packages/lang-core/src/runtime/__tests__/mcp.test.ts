import { extractToolResult } from '../mcp';

describe('extractToolResult', () => {
  it("joins text blocks with newline separator", () => {
    const result = {
      content: [
        { type: 'text', text: 'line one' },
        { type: 'text', text: 'line two' }
      ]
    };
    const output = extractToolResult(result);
    expect(output).toBe('line one\nline two');
  });

  it('returns content array as JSON for image-only result', () => {
    const result = {
      content: [
        { type: 'image', mimeType: 'image/png', data: 'base64data' }
      ]
    };
    const output = extractToolResult(result);
    expect(output).not.toBeNull();
    const parsed = JSON.parse(output!);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].type).toBe('image');
  });

  it('returns content array as JSON for audio-only result', () => {
    const result = {
      content: [
        { type: 'audio', mimeType: 'audio/wav', data: 'base64data' }
      ]
    };
    const output = extractToolResult(result);
    expect(output).not.toBeNull();
    const parsed = JSON.parse(output!);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].type).toBe('audio');
  });

  it('returns content array as JSON for resource_link-only result', () => {
    const result = {
      content: [
        { type: 'resource_link', uri: 'http://example.com/file' }
      ]
    };
    const output = extractToolResult(result);
    expect(output).not.toBeNull();
    const parsed = JSON.parse(output!);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].type).toBe('resource_link');
  });

  it('returns content array as JSON for embedded resource-only result', () => {
    const result = {
      content: [
        { type: 'resource', mimeType: 'application/json', data: '{"key": "value"}' }
      ]
    };
    const output = extractToolResult(result);
    expect(output).not.toBeNull();
    const parsed = JSON.parse(output!);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].type).toBe('resource');
  });

  it('joins two text blocks keeping them separate', () => {
    const result = {
      content: [
        { type: 'text', text: 'line one' },
        { type: 'text', text: 'line two' }
      ]
    };
    const output = extractToolResult(result);
    // Should NOT be 'line oneline two'
    expect(output).not.toBe('line oneline two');
    // Should have newline separator
    expect(output).toContain('\n');
  });

  it('handles JSON blocks remaining parseable after joining', () => {
    const result = {
      content: [
        { type: 'text', text: '{"id":1}' },
        { type: 'text', text: '{"id":2}' }
      ]
    };
    const output = extractToolResult(result);
    // Should join with newline, keeping JSON parseable
    expect(output).toBe('{\"id\":1}\n{\"id\":2}');
    // Each block should still be valid JSON
    const parts = output!.split('\n');
    expect(JSON.parse(parts[0])).toEqual({ id: 1 });
    expect(JSON.parse(parts[1])).toEqual({ id: 2 });
  });

  it('returns null for empty content', () => {
    const result = { content: [] };
    const output = extractToolResult(result);
    expect(output).toBeNull();
  });
});