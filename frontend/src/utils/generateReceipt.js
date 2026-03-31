import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateReceipt = (order) => {
  if (!order) return;

  const doc = new jsPDF();

  // 1. BRANDING & HEADER
  doc.setFontSize(22);
  doc.setTextColor(30, 58, 138); // medGO Deep Blue
  doc.setFont("helvetica", "bold");
  doc.text("medGO Pharmacy", 14, 22);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont("helvetica", "normal");
  doc.text("GSTIN: 27AAAAA0000A1Z5", 14, 30);
  doc.text("Borivali West, Mumbai, Maharashtra - 400103", 14, 35);
  doc.text("Contact: +91 98200 XXXXX | support@medgo.in", 14, 40);

  // 2. ORDER DETAILS HEADER
  doc.setDrawColor(230);
  doc.line(14, 45, 196, 45); // Horizontal Divider

  doc.setFontSize(11);
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE DETAILS", 14, 55);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Invoice No: #ORD-${order._id.slice(-6).toUpperCase()}`, 14, 62);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 14, 68);
  
  // Right side of Header
  doc.setFont("helvetica", "bold");
  doc.text("BILL TO:", 120, 55);
  doc.setFont("helvetica", "normal");
  doc.text(`${order.user?.name || 'Customer'}`, 120, 62);
  
  // Handling long Mumbai addresses with splitTextToSize
  const splitAddress = doc.splitTextToSize(order.deliveryAddress || "Mumbai, India", 70);
  doc.text(splitAddress, 120, 68);

  // 3. MEDICINE TABLE
  const tableColumn = ["Medicine Name", "Qty", "Unit Price", "Total (INR)"];
  const tableRows = order.items.map(item => [
    item.name,
    item.qty || item.quantity || 1,
    `Rs. ${item.price}`,
    `Rs. ${(item.qty || item.quantity || 1) * item.price}`
  ]);

  autoTable(doc, {
    startY: 85,
    head: [tableColumn],
    body: tableRows,
    theme: 'striped',
    headStyles: { 
      fillColor: [37, 99, 235], 
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { halign: 'center' },
      2: { halign: 'right' },
      3: { halign: 'right' }
    }
  });

  // 4. SUMMARY SECTION
  const finalY = doc.lastAutoTable.finalY + 15;
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 58, 138);
  doc.text(`GRAND TOTAL:  INR ${order.totalAmount.toLocaleString('en-IN')}/-`, 130, finalY, { align: 'left' });

  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.setFont("helvetica", "italic");
  doc.text(`Payment Method: ${order.paymentMethod || 'Cash on Delivery'}`, 14, finalY);

  // 5. LEGAL FOOTER & SIGN-OFF
  doc.setDrawColor(240);
  doc.line(14, 270, 196, 270);
  
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.setFont("helvetica", "normal");
  doc.text("This is a computer-generated invoice and does not require a physical signature.", 105, 275, { align: 'center' });
  doc.setTextColor(37, 99, 235);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Get Well Soon! Team medGO Mumbai", 105, 282, { align: 'center' });

  // 6. GENERATE FILE
  doc.save(`medGO_Invoice_${order._id.slice(-6).toUpperCase()}.pdf`);
};