export interface ExportOptions {
  exportType: 'PNG' | 'PDF' | 'SVG';
  fileName: string;
  width: number;
  height: number;
  backgroundColor: string;
  isBlackWhite: boolean;
}
