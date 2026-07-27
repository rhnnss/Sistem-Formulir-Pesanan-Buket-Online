import { jsPDF } from "jspdf";

type CreateDemoPdfOptions = {
  title: string;
  subtitle?: string;
};

export function createDemoPdfUrl({ title, subtitle }: CreateDemoPdfOptions) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(title, 56, 72);

  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(subtitle, 56, 96);
  }

  doc.setDrawColor(200);
  doc.line(56, 112, 539, 112);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(
    [
      "Ini adalah PDF demo untuk preview UI.",
      "Nanti saat sudah pakai backend, URL PDF akan datang dari storage.",
    ],
    56,
    140,
  );

  const blob = doc.output("blob");
  return URL.createObjectURL(blob);
}
