import { NextRequest, NextResponse } from "next/server";
import { extractText, extractTextItems } from "unpdf";
import {
  parseInvoiceDocument,
  reconstructFromPdfPages,
  type PdfRow,
  type PdfTextSpan,
} from "@/lib/invoicePdfParser";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let fullText = "";
    let totalPages = 1;
    let pdfRows: PdfRow[] | undefined;

    if (contentType.includes("application/json")) {
      const body = await req.json().catch(() => ({}));
      fullText = typeof body?.text === "string" ? body.text.trim() : "";

      if (!fullText) {
        return NextResponse.json(
          { success: false, error: "No invoice text provided in request body." },
          { status: 400 }
        );
      }
    } else {
      const formData = await req.formData();
      const directText = formData.get("text");

      if (typeof directText === "string" && directText.trim().length > 0) {
        fullText = directText.trim();
      } else {
        const file = formData.get("file") as File | null;

        if (!file) {
          return NextResponse.json(
            { success: false, error: "No PDF file or invoice text provided." },
            { status: 400 }
          );
        }

        if (file.size === 0) {
          return NextResponse.json(
            {
              success: false,
              error:
                "The uploaded PDF file is empty (0 bytes). Please upload a valid invoice PDF.",
            },
            { status: 400 }
          );
        }

        if (file.size > 15 * 1024 * 1024) {
          return NextResponse.json(
            {
              success: false,
              error: "File size exceeds 15MB limit. Please upload a smaller PDF.",
            },
            { status: 400 }
          );
        }

        const arrayBuffer = await file.arrayBuffer();
        if (!arrayBuffer || arrayBuffer.byteLength === 0) {
          return NextResponse.json(
            {
              success: false,
              error: "Could not read data from this PDF file (empty buffer).",
            },
            { status: 400 }
          );
        }

        // Preserve a fresh copy for fallback in case unpdf transfers the ArrayBuffer
        const copyForFallback = arrayBuffer.slice(0);
        const primaryBuffer = new Uint8Array(arrayBuffer);

        try {
          const itemResult = await extractTextItems(primaryBuffer);
          totalPages = itemResult.totalPages || 1;
          const pages = (itemResult.items || []) as PdfTextSpan[][];
          const reconstructed = reconstructFromPdfPages(pages);
          fullText = reconstructed.rawText;
          pdfRows = reconstructed.rows;
        } catch (itemsErr) {
          console.warn("extractTextItems fallback to extractText:", itemsErr);
          try {
            const pdfResult = await extractText(new Uint8Array(copyForFallback));
            totalPages = pdfResult.totalPages || 1;
            fullText = Array.isArray(pdfResult.text)
              ? pdfResult.text.join("\n")
              : String(pdfResult.text || "");
          } catch (unpdfErr) {
            console.error("unpdf extraction failure:", unpdfErr);
            return NextResponse.json(
              {
                success: false,
                error:
                  "Failed to parse PDF format. If this is a scanned photo or password-protected bill, please use the 'Paste Bill Text' tab.",
              },
              { status: 422 }
            );
          }
        }
      }
    }

    if (!fullText || fullText.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No readable text was found in this PDF. It may be a scanned photo or password protected. Please use the 'Paste Bill Text' tab or upload a digital PDF.",
        },
        { status: 422 }
      );
    }

    const parsed = parseInvoiceDocument(fullText, pdfRows);

    if (parsed.items.length === 0) {
      return NextResponse.json({
        success: false,
        error:
          "No product line items could be automatically recognized from this layout. You can review or edit the extracted text in the 'Paste Bill Text' tab.",
        rawTextPreview: fullText.slice(0, 1500),
      });
    }

    return NextResponse.json({
      success: true,
      totalPages,
      invoiceNumber: parsed.invoiceNumber,
      supplierName: parsed.supplierName,
      date: parsed.date,
      items: parsed.items,
      summary: parsed.summary,
      rawTextPreview: fullText.slice(0, 800),
    });
  } catch (error: unknown) {
    console.error("PDF Extraction API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred while processing the invoice.",
      },
      { status: 500 }
    );
  }
}
