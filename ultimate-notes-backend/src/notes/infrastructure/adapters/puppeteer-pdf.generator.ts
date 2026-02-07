import { Injectable } from '@nestjs/common';
import { PdfGeneratorPort } from '../../domain/ports/pdf-generator.port';
import puppeteer from 'puppeteer';

@Injectable()
export class PuppeteerPdfGenerator implements PdfGeneratorPort {
  async generate(htmlContent: string): Promise<Buffer> {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // Le damos estilo básico para que no se vea feo
    const styledContent = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; }
            h1 { color: #000; border-bottom: 2px solid #eee; padding-bottom: 10px; }
            .tag { background: #e0f2fe; color: #0369a1; padding: 4px 8px; border-radius: 4px; font-size: 12px; margin-right: 5px; }
            .meta { color: #666; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          ${htmlContent}
        </body>
      </html>
    `;

    await page.setContent(styledContent);
    const pdfBuffer = await page.pdf({ format: 'A4' });
    
    await browser.close();
    // Convertimos Uint8Array a Buffer estándar de Node
    return Buffer.from(pdfBuffer);
  }
}