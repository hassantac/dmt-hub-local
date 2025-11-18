export const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  const uint8Array = new Uint8Array(buffer);
  const numbers = Array.from(uint8Array);
  const base64 = btoa(String.fromCharCode.apply(null, numbers));
  return base64;
};
