/**
 * OCR Service
 * Handles text recognition using Google Cloud Vision API
 * Falls back to basic processing if API is not available
 */

export interface TextBlock {
  text: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  language?: string;
}

export interface OCRResult {
  success: boolean;
  fullText: string;
  blocks: TextBlock[];
  confidence: "high" | "medium" | "low";
  language?: string;
  error?: string;
  processingTime: number;
}

export interface SceneDescription {
  success: boolean;
  description: string;
  labels: string[];
  objects: Array<{
    name: string;
    confidence: number;
    boundingBox?: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>;
  confidence: "high" | "medium" | "low";
  error?: string;
  processingTime: number;
}

export interface GuidanceResult {
  status: "good" | "move_left" | "move_right" | "move_up" | "move_down" | "move_closer" | "move_back" | "hold_steady" | "no_text";
  message: string;
  confidence: number;
}

// Configuration - Replace with your actual API key
const GOOGLE_CLOUD_VISION_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_VISION_API_KEY || "";
const GOOGLE_VISION_API_URL = `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_CLOUD_VISION_API_KEY}`;

class OCRService {
  private apiKey: string;
  private isConfigured: boolean;

  constructor() {
    this.apiKey = GOOGLE_CLOUD_VISION_API_KEY;
    this.isConfigured = this.apiKey.length > 0;
  }

  /**
   * Configure the OCR service with an API key
   */
  configure(apiKey: string) {
    this.apiKey = apiKey;
    this.isConfigured = apiKey.length > 0;
  }

  /**
   * Check if the service is properly configured
   */
  isReady(): boolean {
    return this.isConfigured;
  }

  /**
   * Convert image URI to base64
   */
  private async imageToBase64(imageUri: string): Promise<string> {
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          // Remove data URL prefix
          const base64Data = base64.split(",")[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      throw new Error(`Failed to convert image to base64: ${error}`);
    }
  }

  /**
   * Recognize text from an image using Google Cloud Vision API
   */
  async recognizeText(imageUri: string): Promise<OCRResult> {
    const startTime = Date.now();

    if (!this.isConfigured) {
      // Return demo result if API not configured
      return this.getDemoOCRResult(startTime);
    }

    try {
      const base64Image = await this.imageToBase64(imageUri);

      const requestBody = {
        requests: [
          {
            image: {
              content: base64Image,
            },
            features: [
              {
                type: "TEXT_DETECTION",
                maxResults: 50,
              },
              {
                type: "DOCUMENT_TEXT_DETECTION",
                maxResults: 1,
              },
            ],
          },
        ],
      };

      const response = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${this.apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      const processingTime = Date.now() - startTime;

      // Process the response
      const textAnnotations = data.responses?.[0]?.textAnnotations || [];
      const fullTextAnnotation = data.responses?.[0]?.fullTextAnnotation;

      if (textAnnotations.length === 0) {
        return {
          success: false,
          fullText: "",
          blocks: [],
          confidence: "low",
          error: "No text detected in the image",
          processingTime,
        };
      }

      // First annotation contains the full text
      const fullText = textAnnotations[0]?.description || "";

      // Convert annotations to blocks
      const blocks: TextBlock[] = textAnnotations.slice(1).map((annotation: any) => {
        const vertices = annotation.boundingPoly?.vertices || [];
        const minX = Math.min(...vertices.map((v: any) => v.x || 0));
        const minY = Math.min(...vertices.map((v: any) => v.y || 0));
        const maxX = Math.max(...vertices.map((v: any) => v.x || 0));
        const maxY = Math.max(...vertices.map((v: any) => v.y || 0));

        return {
          text: annotation.description,
          confidence: annotation.confidence || 0.9,
          boundingBox: {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY,
          },
          language: annotation.locale,
        };
      });

      // Determine overall confidence
      const avgConfidence = blocks.reduce((sum, b) => sum + b.confidence, 0) / blocks.length;
      const confidence: "high" | "medium" | "low" =
        avgConfidence > 0.85 ? "high" : avgConfidence > 0.7 ? "medium" : "low";

      return {
        success: true,
        fullText,
        blocks,
        confidence,
        language: fullTextAnnotation?.pages?.[0]?.property?.detectedLanguages?.[0]?.languageCode,
        processingTime,
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      return {
        success: false,
        fullText: "",
        blocks: [],
        confidence: "low",
        error: error instanceof Error ? error.message : "Unknown error occurred",
        processingTime,
      };
    }
  }

  /**
   * Describe a scene using Google Cloud Vision API
   */
  async describeScene(imageUri: string): Promise<SceneDescription> {
    const startTime = Date.now();

    if (!this.isConfigured) {
      // Return demo result if API not configured
      return this.getDemoSceneResult(startTime);
    }

    try {
      const base64Image = await this.imageToBase64(imageUri);

      const requestBody = {
        requests: [
          {
            image: {
              content: base64Image,
            },
            features: [
              {
                type: "LABEL_DETECTION",
                maxResults: 15,
              },
              {
                type: "OBJECT_LOCALIZATION",
                maxResults: 10,
              },
              {
                type: "IMAGE_PROPERTIES",
                maxResults: 1,
              },
            ],
          },
        ],
      };

      const response = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${this.apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      const processingTime = Date.now() - startTime;

      const labelAnnotations = data.responses?.[0]?.labelAnnotations || [];
      const objectAnnotations = data.responses?.[0]?.localizedObjectAnnotations || [];

      const labels = labelAnnotations.map((l: any) => l.description);
      const objects = objectAnnotations.map((obj: any) => ({
        name: obj.name,
        confidence: obj.score,
        boundingBox: obj.boundingPoly
          ? {
              x: obj.boundingPoly.normalizedVertices[0]?.x || 0,
              y: obj.boundingPoly.normalizedVertices[0]?.y || 0,
              width:
                (obj.boundingPoly.normalizedVertices[1]?.x || 0) -
                (obj.boundingPoly.normalizedVertices[0]?.x || 0),
              height:
                (obj.boundingPoly.normalizedVertices[2]?.y || 0) -
                (obj.boundingPoly.normalizedVertices[0]?.y || 0),
            }
          : undefined,
      }));

      // Generate natural description
      const description = this.generateSceneDescription(labels, objects);

      const avgConfidence =
        objects.reduce((sum: number, o: any) => sum + o.confidence, 0) / Math.max(objects.length, 1);
      const confidence: "high" | "medium" | "low" =
        avgConfidence > 0.8 ? "high" : avgConfidence > 0.6 ? "medium" : "low";

      return {
        success: true,
        description,
        labels,
        objects,
        confidence,
        processingTime,
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      return {
        success: false,
        description: "",
        labels: [],
        objects: [],
        confidence: "low",
        error: error instanceof Error ? error.message : "Unknown error occurred",
        processingTime,
      };
    }
  }

  /**
   * Generate a natural language description from labels and objects
   */
  private generateSceneDescription(labels: string[], objects: Array<{ name: string; confidence: number }>): string {
    if (objects.length === 0 && labels.length === 0) {
      return "Unable to identify elements in this scene.";
    }

    const mainObjects = objects
      .filter((o) => o.confidence > 0.6)
      .map((o) => o.name.toLowerCase())
      .slice(0, 5);

    const contextLabels = labels
      .filter((l) => !mainObjects.includes(l.toLowerCase()))
      .slice(0, 5);

    let description = "";

    if (mainObjects.length > 0) {
      if (mainObjects.length === 1) {
        description = `I can see a ${mainObjects[0]}`;
      } else if (mainObjects.length === 2) {
        description = `I can see a ${mainObjects[0]} and a ${mainObjects[1]}`;
      } else {
        const lastObject = mainObjects.pop();
        description = `I can see ${mainObjects.join(", ")}, and a ${lastObject}`;
      }
    }

    if (contextLabels.length > 0) {
      const context = contextLabels.slice(0, 3).join(", ");
      if (description) {
        description += `. The scene appears to be related to ${context}`;
      } else {
        description = `This appears to be a scene involving ${context}`;
      }
    }

    return description + ".";
  }

  /**
   * Analyze text blocks and provide guidance for camera alignment
   */
  analyzeAlignment(blocks: TextBlock[], frameWidth: number, frameHeight: number): GuidanceResult {
    if (blocks.length === 0) {
      return {
        status: "no_text",
        message: "No text detected. Try pointing at a document or sign.",
        confidence: 0,
      };
    }

    // Find the largest text block (most likely the main content)
    const largestBlock = blocks.reduce((largest, block) => {
      const area = block.boundingBox.width * block.boundingBox.height;
      const largestArea = largest.boundingBox.width * largest.boundingBox.height;
      return area > largestArea ? block : largest;
    });

    const blockArea = largestBlock.boundingBox.width * largestBlock.boundingBox.height;
    const frameArea = frameWidth * frameHeight;
    const areaRatio = blockArea / frameArea;

    // Calculate center of text block
    const blockCenterX = largestBlock.boundingBox.x + largestBlock.boundingBox.width / 2;
    const blockCenterY = largestBlock.boundingBox.y + largestBlock.boundingBox.height / 2;
    const frameCenterX = frameWidth / 2;
    const frameCenterY = frameHeight / 2;

    // Calculate offset as percentage of frame
    const offsetX = (blockCenterX - frameCenterX) / frameWidth;
    const offsetY = (blockCenterY - frameCenterY) / frameHeight;

    // Determine guidance based on analysis
    if (areaRatio < 0.05) {
      return {
        status: "move_closer",
        message: "Move closer to the text for better recognition.",
        confidence: largestBlock.confidence,
      };
    }

    if (areaRatio > 0.8) {
      return {
        status: "move_back",
        message: "Move back slightly. The text is too close.",
        confidence: largestBlock.confidence,
      };
    }

    const threshold = 0.15; // 15% offset threshold

    if (offsetX < -threshold) {
      return {
        status: "move_right",
        message: "Move the camera right to center the text.",
        confidence: largestBlock.confidence,
      };
    }

    if (offsetX > threshold) {
      return {
        status: "move_left",
        message: "Move the camera left to center the text.",
        confidence: largestBlock.confidence,
      };
    }

    if (offsetY < -threshold) {
      return {
        status: "move_down",
        message: "Move the camera down to center the text.",
        confidence: largestBlock.confidence,
      };
    }

    if (offsetY > threshold) {
      return {
        status: "move_up",
        message: "Move the camera up to center the text.",
        confidence: largestBlock.confidence,
      };
    }

    if (largestBlock.confidence < 0.7) {
      return {
        status: "hold_steady",
        message: "Hold steady for better focus.",
        confidence: largestBlock.confidence,
      };
    }

    return {
      status: "good",
      message: "Text is well positioned. Ready to capture.",
      confidence: largestBlock.confidence,
    };
  }

  /**
   * Demo OCR result for when API is not configured
   */
  private getDemoOCRResult(startTime: number): OCRResult {
    const processingTime = Date.now() - startTime + 500; // Simulate processing time
    return {
      success: true,
      fullText: `ELECTRIC CO.
Account Statement

Account Number: 1234-5678-90
Service Address: 123 Main Street
Statement Date: January 2, 2026

Previous Balance: $0.00
Current Charges: $145.50
Total Amount Due: $145.50
Due Date: January 15, 2026

Usage Summary:
- Electricity: 850 kWh
- Rate: $0.15/kWh
- Base Charge: $18.00

Payment Options:
1. Online: www.electricco.com/pay
2. Phone: 1-800-123-4567
3. Mail: Check to PO Box 1234

Thank you for your business!`,
      blocks: [
        {
          text: "ELECTRIC CO.",
          confidence: 0.95,
          boundingBox: { x: 100, y: 50, width: 200, height: 40 },
        },
        {
          text: "Account Statement",
          confidence: 0.92,
          boundingBox: { x: 100, y: 100, width: 250, height: 35 },
        },
      ],
      confidence: "high",
      language: "en",
      processingTime,
    };
  }

  /**
   * Demo scene result for when API is not configured
   */
  private getDemoSceneResult(startTime: number): SceneDescription {
    const processingTime = Date.now() - startTime + 800;
    return {
      success: true,
      description:
        "I can see what appears to be an indoor scene. The image shows a well-lit environment with visible objects and surfaces. For accurate scene description, please configure the Google Cloud Vision API.",
      labels: ["Indoor", "Room", "Furniture", "Light"],
      objects: [
        { name: "Object", confidence: 0.85 },
      ],
      confidence: "medium",
      processingTime,
    };
  }

  /**
   * Generate a summary from full OCR text
   */
  generateSummary(fullText: string): string {
    // Simple summarization - extract key information
    const lines = fullText.split("\n").filter((line) => line.trim().length > 0);
    
    if (lines.length <= 5) {
      return fullText;
    }

    // Extract potential important information
    const importantPatterns = [
      /\$[\d,.]+/g, // Money amounts
      /\d{1,2}\/\d{1,2}\/\d{2,4}/g, // Dates
      /due|total|amount|balance|account/gi, // Key financial terms
      /urgent|important|notice|warning/gi, // Alert words
    ];

    const importantLines = lines.filter((line) =>
      importantPatterns.some((pattern) => pattern.test(line))
    );

    if (importantLines.length > 0) {
      // Get first line (usually title) + important lines
      const summary = [lines[0], ...importantLines.slice(0, 4)].join("\n\n");
      return summary;
    }

    // Fallback: return first few lines
    return lines.slice(0, 5).join("\n\n") + "\n\n...";
  }
}

// Export singleton instance
export const ocrService = new OCRService();
export default ocrService;
