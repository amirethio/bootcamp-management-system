declare module "qrcode" {
  export function toDataURL(text: string): Promise<string>;
  export function toString(text: string, options?: any): Promise<string>;
}
