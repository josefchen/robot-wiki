declare module 'html-encoding-sniffer' {
  export default function sniffHtmlEncoding(
    input: Uint8Array, options: { transportLayerEncodingLabel?: string; defaultEncoding?: string },
  ): string;
}
