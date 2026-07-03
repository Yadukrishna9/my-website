// Generates a printable "Blood Donor Appreciation Certificate" as a PDF,
// entirely client-side. Only ever invoked from the UI for donors whose
// record has status === "approved" AND certificateEnabled === true —
// i.e. only with the admin's knowledge, per DYFI's requirement.

let jsPDFPromise = null;
function loadJsPDF() {
  if (!jsPDFPromise) {
    jsPDFPromise = import("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/+esm");
  }
  return jsPDFPromise;
}

export async function buildCertificatePDF(donor, unitName) {
  const { jsPDF } = await loadJsPDF();
  const docPdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  const W = docPdf.internal.pageSize.getWidth();
  const H = docPdf.internal.pageSize.getHeight();
  const blood = [166, 27, 41];
  const gold = [201, 150, 44];
  const ink = [26, 21, 18];

  // outer border
  docPdf.setDrawColor(...blood);
  docPdf.setLineWidth(6);
  docPdf.rect(20, 20, W - 40, H - 40);
  docPdf.setDrawColor(...gold);
  docPdf.setLineWidth(1);
  docPdf.rect(32, 32, W - 64, H - 64);

  // seal
  docPdf.setFillColor(...blood);
  docPdf.circle(W / 2, 95, 34, "F");
  docPdf.setTextColor(255, 255, 255);
  docPdf.setFont("helvetica", "bold");
  docPdf.setFontSize(9);
  docPdf.text("DYFI", W / 2, 92, { align: "center" });
  docPdf.setFontSize(6.5);
  docPdf.text("THIRUVALLUR SOUTH", W / 2, 101, { align: "center" });

  docPdf.setTextColor(...ink);
  docPdf.setFont("helvetica", "bold");
  docPdf.setFontSize(11);
  docPdf.text("DYFI THIRUVALLUR SOUTH AREA COMMITTEE", W / 2, 150, { align: "center" });

  docPdf.setFont("helvetica", "normal");
  docPdf.setFontSize(9);
  docPdf.setTextColor(110, 100, 90);
  docPdf.text("BLOOD DONOR DIRECTORY", W / 2, 166, { align: "center" });

  docPdf.setFont("times", "bold");
  docPdf.setFontSize(30);
  docPdf.setTextColor(...blood);
  docPdf.text("Certificate of Appreciation", W / 2, 210, { align: "center" });

  docPdf.setFont("helvetica", "normal");
  docPdf.setFontSize(11.5);
  docPdf.setTextColor(...ink);
  docPdf.text("This certificate is proudly presented to", W / 2, 245, { align: "center" });

  docPdf.setFont("times", "bolditalic");
  docPdf.setFontSize(26);
  docPdf.setTextColor(...ink);
  docPdf.text(donor.name, W / 2, 285, { align: "center" });

  docPdf.setDrawColor(...gold);
  docPdf.setLineWidth(1);
  docPdf.line(W / 2 - 120, 296, W / 2 + 120, 296);

  docPdf.setFont("helvetica", "normal");
  docPdf.setFontSize(11.5);
  docPdf.setTextColor(60, 54, 48);
  const line = `in recognition of their voluntary blood donation and generous commitment to saving lives,`;
  const line2 = `registered under ${unitName}, Blood Group ${donor.bloodGroup}.`;
  docPdf.text(line, W / 2, 322, { align: "center" });
  docPdf.text(line2, W / 2, 340, { align: "center" });

  const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
  docPdf.setFontSize(10);
  docPdf.setTextColor(110, 100, 90);
  docPdf.text(`Issued on ${today}`, 90, H - 60);

  docPdf.setDrawColor(...ink);
  docPdf.setLineWidth(0.7);
  docPdf.line(W - 230, H - 75, W - 90, H - 75);
  docPdf.setFontSize(10);
  docPdf.setTextColor(...ink);
  docPdf.text("Area Secretary, DYFI Thiruvallur South", W - 160, H - 60, { align: "center" });

  docPdf.save(`DYFI-Blood-Certificate-${donor.name.replace(/\s+/g, "_")}.pdf`);
}
