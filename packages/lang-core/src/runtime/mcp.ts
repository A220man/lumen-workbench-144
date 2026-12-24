// extractToolResult: processes MCP tool result content
// Handles various result shapes: text, image, audio, resource_link, resource
// Fixes: text block joining separator and null return for non-text results

export function extractToolResult(result: any): string | null {
  const textParts = result.content?.filter((c: any) => c.type === "text") || [];
  const otherContent = result.content?.filter((c: any) => c.type !== "text") || [];

  // Join text blocks with newline separator so separate blocks stay separate
  const text = textParts.join("\n");

  // If there are text parts, return the joined text
  if (textParts.length > 0) {
    return text;
  }

  // If there are non-text content blocks (image, audio, resource, etc.),
  // return the raw content array so the data reaches the component
  if (otherContent.length > 0) {
    return JSON.stringify(otherContent);
  }

  // No content at all
  return null;
}
