import jsPDF from 'jspdf';
import QRCode from 'qrcode';

export interface CertificateData {
  studentName: string;
  courseName: string;
  grade: string;
  department: string;
  issueDate: string;
  certificateId: string;
  verificationUrl: string;
  issuerName?: string;
  issuerTitle?: string;
  templateType?: 'completion' | 'honor' | 'achievement';
}

export interface CertificateTemplate {
  id: string;
  name: string;
  description: string;
  backgroundColor: string;
  borderColor: string;
  accentColor: string;
  watermark?: string;
}

export const certificateTemplates: CertificateTemplate[] = [
  {
    id: 'completion',
    name: 'Course Completion Certificate',
    description: 'Standard certificate for course completion',
    backgroundColor: '#ffffff',
    borderColor: '#1e40af',
    accentColor: '#16a34a',
    watermark: 'CERTIFICATE OF COMPLETION'
  },
  {
    id: 'honor',
    name: 'Honor Roll Certificate',
    description: 'Certificate for academic excellence',
    backgroundColor: '#fefce8',
    borderColor: '#d97706',
    accentColor: '#dc2626',
    watermark: 'HONOR ROLL'
  },
  {
    id: 'achievement',
    name: 'Department Achievement Award',
    description: 'Special recognition for outstanding performance',
    backgroundColor: '#f0f9ff',
    borderColor: '#7c3aed',
    accentColor: '#059669',
    watermark: 'ACHIEVEMENT AWARD'
  }
];

export class CertificateGenerator {
  private doc: jsPDF;
  private template: CertificateTemplate;

  constructor(templateType: 'completion' | 'honor' | 'achievement' = 'completion') {
    this.template = certificateTemplates.find(t => t.id === templateType) || certificateTemplates[0];
    this.doc = new jsPDF('landscape', 'mm', 'a4');
  }

  private addWatermark() {
    if (!this.template.watermark) return;

    this.doc.setFontSize(60);
    this.doc.setTextColor(240, 240, 240);
    this.doc.setFont('helvetica', 'bold');
    
    const text = this.template.watermark;
    const textWidth = this.doc.getTextWidth(text);
    const x = (this.doc.internal.pageSize.width - textWidth) / 2;
    const y = this.doc.internal.pageSize.height / 2;
    
    this.doc.text(text, x, y);
  }

  private addBorder() {
    const pageWidth = this.doc.internal.pageSize.width;
    const pageHeight = this.doc.internal.pageSize.height;
    
    // Outer border
    this.doc.setDrawColor(this.template.borderColor);
    this.doc.setLineWidth(2);
    this.doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
    
    // Inner border
    this.doc.setLineWidth(1);
    this.doc.rect(15, 15, pageWidth - 30, pageHeight - 30);
  }

  private addHeader() {
    const pageWidth = this.doc.internal.pageSize.width;
    
    // Vignan Institute Logo (simplified)
    this.doc.setFillColor(139, 69, 19); // Brown for logo background
    this.doc.circle(50, 30, 8, 'F');
    
    this.doc.setFillColor(59, 130, 246); // Blue for star
    this.doc.circle(50, 30, 4, 'F');
    
    // Institute Name
    this.doc.setFontSize(24);
    this.doc.setTextColor(220, 38, 38); // Red
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('VIGNAN\'S', 70, 25);
    
    this.doc.setFontSize(12);
    this.doc.setTextColor(75, 85, 99); // Gray
    this.doc.setFont('helvetica', 'normal');
    this.doc.text('INSTITUTE OF INFORMATION TECHNOLOGY', 70, 32);
  }

  private addCertificateTitle(data: CertificateData) {
    const pageWidth = this.doc.internal.pageSize.width;
    const pageHeight = this.doc.internal.pageSize.height;
    
    // Certificate Title
    this.doc.setFontSize(36);
    this.doc.setTextColor(this.template.borderColor);
    this.doc.setFont('helvetica', 'bold');
    
    const title = this.getCertificateTitle(data);
    const titleWidth = this.doc.getTextWidth(title);
    const titleX = (pageWidth - titleWidth) / 2;
    
    this.doc.text(title, titleX, 80);
    
    // Decorative line
    this.doc.setDrawColor(this.template.accentColor);
    this.doc.setLineWidth(2);
    this.doc.line(titleX - 20, 85, titleX + titleWidth + 20, 85);
  }

  private getCertificateTitle(data: CertificateData): string {
    switch (data.templateType || 'completion') {
      case 'honor':
        return 'HONOR ROLL CERTIFICATE';
      case 'achievement':
        return 'ACHIEVEMENT AWARD';
      default:
        return 'CERTIFICATE OF COMPLETION';
    }
  }

  private addStudentDetails(data: CertificateData) {
    const pageWidth = this.doc.internal.pageSize.width;
    const pageHeight = this.doc.internal.pageSize.height;
    
    // This is to certify that
    this.doc.setFontSize(16);
    this.doc.setTextColor(75, 85, 99);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text('This is to certify that', pageWidth / 2, 120, { align: 'center' });
    
    // Student Name
    this.doc.setFontSize(28);
    this.doc.setTextColor(this.template.borderColor);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text(data.studentName, pageWidth / 2, 140, { align: 'center' });
    
    // Course Details
    this.doc.setFontSize(16);
    this.doc.setTextColor(75, 85, 99);
    this.doc.setFont('helvetica', 'normal');
    
    const courseText = `has successfully completed the course "${data.courseName}"`;
    this.doc.text(courseText, pageWidth / 2, 160, { align: 'center' });
    
    // Grade
    if (data.grade) {
      const gradeText = `with a grade of ${data.grade}`;
      this.doc.text(gradeText, pageWidth / 2, 175, { align: 'center' });
    }
    
    // Department
    if (data.department) {
      const deptText = `in the Department of ${data.department}`;
      this.doc.text(deptText, pageWidth / 2, 190, { align: 'center' });
    }
    
    // Date
    this.doc.text(`on ${data.issueDate}`, pageWidth / 2, 205, { align: 'center' });
  }

  private async addQRCode(data: CertificateData) {
    const pageWidth = this.doc.internal.pageSize.width;
    const pageHeight = this.doc.internal.pageSize.height;
    
    try {
      const qrData = `${data.verificationUrl}?certificateId=${data.certificateId}`;
      const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
        width: 80,
        margin: 2,
        color: {
          dark: this.template.borderColor,
          light: '#ffffff'
        }
      });
      
      // Add QR Code
      this.doc.addImage(qrCodeDataUrl, 'PNG', pageWidth - 60, pageHeight - 60, 50, 50);
      
      // QR Code label
      this.doc.setFontSize(8);
      this.doc.setTextColor(75, 85, 99);
      this.doc.setFont('helvetica', 'normal');
      this.doc.text('Verify at:', pageWidth - 60, pageHeight - 70);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  }

  private addSignatures(data: CertificateData) {
    const pageWidth = this.doc.internal.pageSize.width;
    const pageHeight = this.doc.internal.pageSize.height;
    
    // Department Head Signature
    this.doc.setFontSize(12);
    this.doc.setTextColor(75, 85, 99);
    this.doc.setFont('helvetica', 'normal');
    
    const deptHeadName = data.issuerName || 'Dr. John Smith';
    const deptHeadTitle = data.issuerTitle || 'Head of Department';
    
    this.doc.text(deptHeadName, 60, pageHeight - 80);
    this.doc.text(deptHeadTitle, 60, pageHeight - 70);
    this.doc.text(data.department || 'Computer Science', 60, pageHeight - 60);
    
    // Signature line
    this.doc.setDrawColor(this.template.borderColor);
    this.doc.setLineWidth(1);
    this.doc.line(60, pageHeight - 85, 120, pageHeight - 85);
    
    // Institute Seal
    this.doc.setFillColor(this.template.borderColor);
    this.doc.circle(pageWidth - 80, pageHeight - 80, 15, 'F');
    
    this.doc.setFontSize(8);
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('VIGNAN', pageWidth - 80, pageHeight - 75, { align: 'center' });
    this.doc.text('INSTITUTE', pageWidth - 80, pageHeight - 70, { align: 'center' });
  }

  private addFooter() {
    const pageWidth = this.doc.internal.pageSize.width;
    const pageHeight = this.doc.internal.pageSize.height;
    
    // Certificate ID
    this.doc.setFontSize(10);
    this.doc.setTextColor(156, 163, 175);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Certificate ID: ${this.doc.internal.getCurrentPageInfo().pageNumber}`, 20, pageHeight - 20);
    
    // Verification URL
    this.doc.text('Verify at: vignan-certificates.vercel.app', pageWidth - 100, pageHeight - 20);
  }

  public async generateCertificate(data: CertificateData): Promise<Blob> {
    // Set background
    this.doc.setFillColor(this.template.backgroundColor);
    this.doc.rect(0, 0, this.doc.internal.pageSize.width, this.doc.internal.pageSize.height, 'F');
    
    // Add elements
    this.addWatermark();
    this.addBorder();
    this.addHeader();
    this.addCertificateTitle(data);
    this.addStudentDetails(data);
    await this.addQRCode(data);
    this.addSignatures(data);
    this.addFooter();
    
    // Generate PDF blob
    const pdfBlob = this.doc.output('blob');
    return pdfBlob;
  }

  public async generatePreview(data: CertificateData): Promise<string> {
    // Generate a preview image (simplified version)
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context not available');
    
    canvas.width = 800;
    canvas.height = 600;
    
    // Background
    ctx.fillStyle = this.template.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Border
    ctx.strokeStyle = this.template.borderColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    
    // Title
    ctx.fillStyle = this.template.borderColor;
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(this.getCertificateTitle(data), canvas.width / 2, 100);
    
    // Student Name
    ctx.fillStyle = this.template.borderColor;
    ctx.font = 'bold 24px Arial';
    ctx.fillText(data.studentName, canvas.width / 2, 200);
    
    // Course
    ctx.fillStyle = '#666';
    ctx.font = '16px Arial';
    ctx.fillText(`Course: ${data.courseName}`, canvas.width / 2, 250);
    
    // Grade
    if (data.grade) {
      ctx.fillText(`Grade: ${data.grade}`, canvas.width / 2, 280);
    }
    
    // Department
    if (data.department) {
      ctx.fillText(`Department: ${data.department}`, canvas.width / 2, 310);
    }
    
    // Date
    ctx.fillText(`Date: ${data.issueDate}`, canvas.width / 2, 340);
    
    // QR Code placeholder
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(canvas.width - 100, canvas.height - 100, 80, 80);
    ctx.fillStyle = '#999';
    ctx.font = '12px Arial';
    ctx.fillText('QR Code', canvas.width - 60, canvas.height - 50);
    
    return canvas.toDataURL();
  }
}

export const generateCertificatePDF = async (data: CertificateData): Promise<Blob> => {
  const generator = new CertificateGenerator(data.templateType);
  return await generator.generateCertificate(data);
};

export const generateCertificatePreview = async (data: CertificateData): Promise<string> => {
  const generator = new CertificateGenerator(data.templateType);
  return await generator.generatePreview(data);
};

