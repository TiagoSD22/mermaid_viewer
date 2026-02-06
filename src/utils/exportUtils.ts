import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const exportToPNG = async (element: HTMLElement) => {
  const canvas = await html2canvas(element, {
    backgroundColor: '#fafafa',
    scale: 2,
  });
  
  const link = document.createElement('a');
  link.download = `mermaid-diagram-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export const exportToJPG = async (element: HTMLElement) => {
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
  });
  
  const link = document.createElement('a');
  link.download = `mermaid-diagram-${Date.now()}.jpg`;
  link.href = canvas.toDataURL('image/jpeg', 0.95);
  link.click();
};

export const exportToPDF = async (element: HTMLElement) => {
  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
  });
  
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [canvas.width, canvas.height],
  });
  
  pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
  pdf.save(`mermaid-diagram-${Date.now()}.pdf`);
};
