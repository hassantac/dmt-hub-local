import { XMLParser } from 'fast-xml-parser';

function parseNode(obj) {
  const result = {};

  for (const key in obj) {
    if (key === 'ResponsibilityTypesList') continue;

    if (typeof obj[key] === 'object' && obj[key] !== null) {
      result[key] = parseNode(obj[key]);
    } else {
      let value = obj[key] ?? '';
      if (typeof value === 'string') {
        if (value.toLowerCase() === 'null') value = '';
        if (/^\d{4}-\d{2}-\d{2}( |T)/.test(value)) {
          try {
            value = new Date(value).toLocaleString();
          } catch {}
        }
      }
      result[key] = value;
    }
  }

  return result;
}

export function loadDataFromXml(xmlText: string) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    removeNSPrefix: true, // removes xmlns: prefixes
    parseTagValue: false,
    trimValues: true,
  });

  const parsed = parser.parse(xmlText);

  const payload = parsed?.payload;
  if (!payload) return [];

  // Remove ResponsibilityTypesList if exists
  delete payload.ResponsibilityTypesList;

  // // If notificationDetail exists, return HTML content
  // if (payload.notificationDetail) {
  //   const html = payload.notificationDetail
  //     .replace(/&lt;/g, '<')
  //     .replace(/&gt;/g, '>')
  //     .replace(/&amp;/g, '&')
  //     .trim();
  //   return { html };
  // }

  // Parse recursively
  const rawData = parseNode(payload);

  // Convert into the mapped array format
  return Object.entries(rawData).map(([key, value]) => ({
    key,
    data:
      typeof value === 'string'
        ? [{ key: '', value }]
        : Object.entries(value).map(([k, v]) => ({ key: k, value: v })),
  }));
}
