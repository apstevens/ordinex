import Docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';
import  { saveAs } from 'file-saver';
import type { Precedent } from '../types/precedent';

// Extended Matter type with optional expanded relations
export interface MatterWithRelations {
  cm_matterid: string;
  cm_name: string;
  cm_stage: number;
  cm_status?: number;
  cm_opendate?: string;

  // Expanded relations (when using $expand in OData query)
  cm_Client?: {
    cm_name: string;
    cm_email?: string;
    cm_phone?: string;
    cm_address?: string;
  };

  cm_FeeEarner?: {
    cm_name: string;
    cm_email?: string;
  };
}

export interface DocumentTemplateData {
  // Matter fields
  matterName: string;
  matterNumber: string;
  matterStage: string;
  matterOpenDate: string;

  // Client fields
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;

  // Fee earner fields
  feeEarnerName: string;
  feeEarnerEmail?: string;

  // General fields
  currentDate: string;
  organisationName: string;

  // Custom fields (can add more as needed)
  [key: string]: string | undefined;
}

/**
 * Fetches a Word template from the public folder or a URL
 */
async function fetchTemplate(templatePath: string): Promise<ArrayBuffer> {
  // Add cache-busting to ensure we always get the latest template
  const cacheBuster = `?t=${Date.now()}`;
  const response = await fetch(templatePath + cacheBuster, {
    cache: 'no-store', // Prevent browser caching
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(
        `Template not found at ${templatePath}. Please create a Word document (.docx) and save it to public/templates/`
      );
    }
    throw new Error(`Failed to fetch template: ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();

  // Check if the file has content
  if (arrayBuffer.byteLength === 0) {
    throw new Error('Template file is empty. Please ensure it is a valid .docx file.');
  }

  return arrayBuffer;
}

/**
 * Generates a Word document from a template and data
 * @param templatePath - Path to the .docx template file
 * @param data - Data to populate the template with
 * @param outputFileName - Name for the generated file
 */
export async function generateDocument(
  templatePath: string,
  data: DocumentTemplateData,
  outputFileName: string = 'document.docx'
): Promise<void> {
  try {
    // 1. Load the template
    const templateBuffer = await fetchTemplate(templatePath);

    // 2. Load into PizZip
    const zip = new PizZip(templateBuffer);

    // 3. Create docxtemplater instance
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: '{', end: '}' }, // Use {fieldName} syntax
    });

    // 4. Render the document with data
    doc.render(data);

    // 5. Generate the output document
    const output = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      compression: 'DEFLATE',
    });

    // 6. Trigger download
    saveAs(output, outputFileName);
  } catch (error) {
    console.error('Error generating document:', error);

    // Provide helpful error messages
    if (error instanceof Error) {
      if (error.message.includes('Template not found')) {
        throw error; // Re-throw with our custom message
      }
      if (error.message.includes('central directory')) {
        throw new Error(
          'Template file is not a valid Word document (.docx). Please ensure you save the file as a .docx format, not .doc or other formats.'
        );
      }
    }

    throw new Error('Failed to generate document. Please check your template and data.');
  }
}

/**
 * Converts Dataverse Matter data to template format
 * Note: For client data, you need to expand the cm_Client relation in your OData query:
 * $expand=cm_Client($select=cm_name,cm_email,cm_phone,cm_address)
 */
export function mapMatterToTemplateData(
  matter: MatterWithRelations,
  organisationName: string = 'VWV'
): DocumentTemplateData {
  return {
    // Matter information
    matterName: matter.cm_name || '',
    matterNumber: matter.cm_matterid || '',
    matterStage: getMatterStageLabel(matter.cm_stage),
    matterOpenDate: matter.cm_opendate
      ? new Date(matter.cm_opendate).toLocaleDateString('en-GB')
      : '',

    // Client information (requires $expand=cm_Client in query)
    clientName: matter.cm_Client?.cm_name || '',
    clientEmail: matter.cm_Client?.cm_email || '',
    clientPhone: matter.cm_Client?.cm_phone || '',
    clientAddress: matter.cm_Client?.cm_address || '',

    // Fee earner information (requires $expand=cm_FeeEarner in query)
    feeEarnerName: matter.cm_FeeEarner?.cm_name || '',
    feeEarnerEmail: matter.cm_FeeEarner?.cm_email || '',

    // General information
    currentDate: new Date().toLocaleDateString('en-GB'),
    organisationName: organisationName,
  };
}

/**
 * Helper function to convert matter stage number to label
 */
function getMatterStageLabel(stage?: number): string {
  const stages: Record<number, string> = {
    100000000: 'Initial',
    100000001: 'Active',
    100000002: 'Closing',
    100000003: 'Closed',
  };

  return stage !== undefined ? stages[stage] || 'Unknown' : '';
}

/**
 * Example: Generate a client engagement letter
 */
export async function generateEngagementLetter(
  matter: MatterWithRelations,
  organisationSettings?: { organisationName?: string }
): Promise<void> {
  const templateData = mapMatterToTemplateData(
    matter,
    organisationSettings?.organisationName
  );

  await generateDocument(
    '/templates/engagement-letter.docx',
    templateData,
    `Engagement_Letter_${matter.cm_matterid}.docx`
  );
}

/**
 * Example: Generate a client update letter
 */
export async function generateClientLetter(
  matter: MatterWithRelations,
  customContent?: Partial<DocumentTemplateData>
): Promise<void> {
  const templateData = {
    ...mapMatterToTemplateData(matter),
    ...customContent,
  };

  await generateDocument(
    '/templates/letter-of-engagement.docx',
    templateData,
    `Client_Letter_${matter.cm_matterid}_${Date.now()}.docx`
  );
}

const PRECEDENT_TEMPLATE_MAP: Record<string, string> = {
  'engagement letter': '/templates/letter-of-engagement.docx',
  'letter of engagement': '/templates/letter-of-engagement.docx',
  'client letter': '/templates/client-letter.docx',
  'client update letter': '/templates/client-letter.docx',
};

function normalizeTemplateKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/\.docx$/i, '')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveTemplatePathForPrecedent(precedent: Pick<Precedent, 'cm_name'>): string {
  const normalizedName = normalizeTemplateKey(precedent.cm_name || '');

  if (PRECEDENT_TEMPLATE_MAP[normalizedName]) {
    return PRECEDENT_TEMPLATE_MAP[normalizedName];
  }

  const fileName = normalizedName.replace(/\s+/g, '-');
  return fileName
    ? `/templates/${fileName}.docx`
    : '/templates/letter-of-engagement.docx';
}

export async function generateLetterForPrecedent(
  matter: MatterWithRelations,
  precedent: Pick<Precedent, 'cm_name'>,
  customContent?: Partial<DocumentTemplateData>,
  documentDescription?: string
): Promise<void> {
  const templateData = {
    ...mapMatterToTemplateData(matter),
    ...customContent,
  };

  const templatePath = resolveTemplatePathForPrecedent(precedent);
  const baseName = normalizeTemplateKey(
    documentDescription || precedent.cm_name || 'generated-letter'
  );
  const safeBaseName = baseName
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_')
    .trim() || 'generated-letter';

  await generateDocument(
    templatePath,
    templateData,
    `${safeBaseName}.docx`
  );
}
