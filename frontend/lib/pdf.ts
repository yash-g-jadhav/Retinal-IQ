import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function generateClinicalReport(
    analysis: any,
    patient: any
) {
    const doc = new jsPDF();

    const dr = analysis.analysis.dr;
    const progression = analysis.analysis.progression;

    // ---------------- HEADER ----------------

    doc.setFillColor(30, 64, 175);
    doc.rect(0, 0, 210, 20, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text("Retinal-IQ", 14, 13);

    doc.setFontSize(10);
    doc.text("AI Assisted Clinical Decision Support", 14, 18);

    doc.setTextColor(0, 0, 0);

    // ---------------- REPORT TITLE ----------------

    doc.setFontSize(14);
    doc.text("Clinical Analysis Report", 14, 38);

    const reportId =
        "RIQ-" +
        new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);

    doc.setFontSize(8);
    doc.setTextColor(100);

    doc.text(`Report ID: ${reportId}`, 150, 38);

    doc.setTextColor(0, 0, 0);

    doc.setDrawColor(180);
    doc.line(14, 42, 196, 42);

    // ---------------- PATIENT TABLE ----------------

    autoTable(doc, {
        startY: 48,

        head: [["Patient Information", "Value"]],

        body: [
            ["Age", patient.age],
            ["Diabetes Duration", `${patient.duration} Years`],
            ["HbA1c", patient.hba1c],
            ["Hypertension", patient.hypertension ? "Yes" : "No"],
            ["Kidney Disease", patient.kidneyDisease ? "Yes" : "No"],
            ["Heart Disease", patient.heartDisease ? "Yes" : "No"],
            ["High Cholesterol", patient.highCholesterol ? "Yes" : "No"],
        ],

        headStyles: {
            fillColor: [30, 64, 175],
        },
    });

    // ---------------- AI RESULT ----------------

    let y = (doc as any).lastAutoTable.finalY + 8;

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");

    if (dr.grade === "NODR") {
        doc.setTextColor(34, 197, 94); // Green
    } else if (dr.grade === "MILD") {
        doc.setTextColor(245, 158, 11); // Amber
    } else {
        doc.setTextColor(249, 115, 22); // Orange
    }

    doc.text(`Diagnosis : ${dr.title}`, 14, y);

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");

    y += 8;

    doc.setFontSize(8);

    y += 6;

    doc.text(
        `Confidence : ${dr.confidence.value}${dr.confidence.unit}`,
        14,
        y
    );

    y += 5;

    doc.text("Risk Level :", 14, y);

    let x = 45;

    if (progression.risk_level === "LOW")
        doc.setTextColor(34, 197, 94);

    else if (progression.risk_level === "MEDIUM")
        doc.setTextColor(245, 158, 11);

    else
        doc.setTextColor(239, 68, 68);

    doc.text(progression.risk_level, x, y);

    doc.setTextColor(0, 0, 0);

    y += 4;

    doc.text(
        `Progression Risk : ${progression.progression_risk}%`,
        14,
        y
    );

    y += 5;

    doc.text(
        `Risk Score : ${progression.risk_score.value}/${progression.risk_score.max}`,
        14,
        y
    );

    // ---------------- SUMMARY ----------------

    y += 10;

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 64, 175);

    doc.text("Clinical Summary", 14, y);

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");

    y += 6;

    doc.setFontSize(8);

    const summary = doc.splitTextToSize(
        progression.clinical_summary,
        180
    );

    doc.text(summary, 14, y);

    y += summary.length * 5 + 5;

    // ---------------- KEY FACTORS ----------------

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 64, 175);

    doc.text("Major Risk Factors", 14, y);

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");

    y += 5;

    progression.key_factors.forEach((item: any) => {
        doc.setFontSize(8);
        doc.text(
            `• ${item.factor} (+${item.points})`,
            18,
            y
        );

        y += 4;
    });

    // ---------------- RECOMMENDATION ----------------

    y += 4;

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30, 64, 175);

    doc.text("Recommendation", 14, y);

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");

    y += 5;

    doc.setFontSize(8);

    doc.text(`Priority: ${progression.recommendation.priority}`, 14, y);
    y += 5;

    doc.text(`Follow-up: ${progression.recommendation.follow_up}`, 14, y);
    y += 5;

    const wrappedAction = doc.splitTextToSize(
        progression.recommendation.action,
        180
    );

    doc.text(wrappedAction, 14, y);

    // ---------------- FOOTER ----------------

    const pageHeight = doc.internal.pageSize.getHeight();
    const footerTop = pageHeight - 18;

    // Draw separator
    doc.setDrawColor(220);
    doc.line(14, footerTop - 4, 196, footerTop - 4);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(120);

    doc.text(
        `Generated by ${analysis.generated_by}`,
        14,
        footerTop
    );

    doc.text(
        new Date(analysis.generated_at).toLocaleString(),
        125,
        footerTop
    );

    const disclaimer = doc.splitTextToSize(
        "Disclaimer: This assessment is AI-assisted and should not replace professional medical diagnosis.",
        180
    );

    doc.text(disclaimer, 14, footerTop + 5);

    doc.save("Retinal-IQ-Clinical-Report.pdf");
}