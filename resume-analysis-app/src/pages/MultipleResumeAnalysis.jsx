import { useState, useRef } from "react";
// import { useAuth } from '../AuthContext';
import { useAuth } from '../useAuth.js';

function ResumeAnalysis() {
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFiles, setResumeFiles] = useState([]);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResults(null);
    setLoading(true);

    // Validate form inputs
    if (!jobTitle.trim() || !jobDescription.trim() || resumeFiles.length === 0) {
      setError("Please provide Job Title, Job Description, and at least one Resume File.");
      setLoading(false);
      return;
    }

    if (resumeFiles.length > 50) {
      setError("Cannot upload more than 50 resumes.");
      setLoading(false);
      return;
    }

    if (!user) {
      setError("You must be logged in to analyze resumes.");
      setLoading(false);
      return;
    }

    try {
      const idToken = await user.getIdToken();
      const formData = new FormData();
      formData.append("job_title", jobTitle);
      formData.append("job_description", jobDescription);
      resumeFiles.forEach((file) => {
        formData.append("resume_files", file);
      });

      const response = await fetch("http://localhost:8000/evaluate_multiresume", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        body: formData,
      });

      const text = await response.text();
      console.log("Raw backend response:", text);

      let data;
      try {
        data = JSON.parse(text);
        if (!data.resumes || !Array.isArray(data.resumes)) {
          throw new Error("Invalid response format: 'resumes' array missing.");
        }

        // Validate each resume result
        const requiredFields = [
          'overall_score',
          'criteria_scores',
          'suggestions',
          'summary',
          'filename'
        ];
        const requiredCriteria = [
          'relevance',
          'skills_match',
          'experience_alignment',
          'education_fit',
          'projects_certifications',
          'clarity_formatting'
        ];

        data.resumes.forEach((resume, index) => {
          for (const field of requiredFields) {
            if (!(field in resume)) {
              throw new Error(`Resume ${index + 1} missing required field: ${field}`);
            }
          }
          for (const criterion of requiredCriteria) {
            if (!(criterion in resume.criteria_scores)) {
              throw new Error(`Resume ${index + 1} missing criteria score: ${criterion}`);
            }
            if (typeof resume.criteria_scores[criterion] !== 'number') {
              throw new Error(`Resume ${index + 1} invalid score type for ${criterion}`);
            }
            if (!(criterion in resume.suggestions)) {
              throw new Error(`Resume ${index + 1} missing suggestion for: ${criterion}`);
            }
            if (typeof resume.suggestions[criterion] !== 'string') {
              throw new Error(`Resume ${index + 1} invalid suggestion type for ${criterion}`);
            }
          }
          if (typeof resume.summary !== 'string') {
            throw new Error(`Resume ${index + 1} invalid summary type`);
          }
          if (typeof resume.filename !== 'string') {
            throw new Error(`Resume ${index + 1} invalid filename type`);
          }
          const totalScore = Object.values(resume.criteria_scores).reduce((sum, score) => sum + score, 0);
          if (totalScore !== resume.overall_score) {
            console.warn(`Resume ${index + 1} overall score mismatch, using calculated total`);
            resume.overall_score = totalScore;
          }
        });

        console.log("Validated results:", data);
        setResults(data.resumes);
      } catch (parseError) {
        console.error("Response validation error:", parseError);
        throw new Error(`Invalid response format: ${parseError.message}`);
      }

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(data.detail || "Failed to analyze resumes.");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "An error occurred while analyzing the resumes.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (files) => {
    const fileList = Array.from(files);
    if (fileList.some(file => file.size > 10 * 1024 * 1024)) {
      setError("One or more files exceed the 10MB limit.");
      setResumeFiles([]);
    } else if (fileList.length > 50) {
      setError("Cannot upload more than 50 resumes.");
      setResumeFiles([]);
    } else {
      setError("");
      setResumeFiles(fileList);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length) {
      handleFileChange(files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const openFilePicker = () => {
    fileInputRef.current.click();
  };

  const handleDownloadReport = () => {
    if (!results) return;

    if (typeof window !== "undefined" && window.jspdf) {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      const headerColor = "#1E3A8A";
      const subHeaderColor = "#4B5EAA";
      const textColor = "#333333";
      const lineColor = "#D1D5DB";

      results.forEach((resume, index) => {
        if (index > 0) {
          doc.addPage();
        }

        // Header
        doc.setFillColor(headerColor);
        doc.rect(0, 0, 210, 20, "F");
        doc.setFontSize(18);
        doc.setFont("helvetica", "bold");
        doc.setTextColor("#FFFFFF");
        doc.text("Resume Evaluation System", 105, 12, { align: "center" });

        // Subheader
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(headerColor);
        doc.text(`Resume Analysis Report - ${resume.filename}`, 20, 30);

        // Generated date
        doc.setFontSize(10);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(textColor);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 38);

        // Separator
        doc.setDrawColor(lineColor);
        doc.setLineWidth(0.5);
        doc.line(20, 42, 190, 42);

        // Overall Score
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(subHeaderColor);
        doc.text("Overall Score", 20, 50);
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textColor);
        doc.text(`100 / ${resume.overall_score !== undefined && resume.overall_score !== null ? resume.overall_score : "N/A"}`, 60, 50);

        // Detailed Breakdown
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(subHeaderColor);
        doc.text("Detailed Breakdown", 20, 60);

        let yPosition = 70;
        const criteria = [
          { label: "Relevance", max: 30, score: resume.criteria_scores.relevance, suggestion: resume.suggestions.relevance },
          { label: "Skills Match", max: 25, score: resume.criteria_scores.skills_match, suggestion: resume.suggestions.skills_match },
          { label: "Experience Alignment", max: 20, score: resume.criteria_scores.experience_alignment, suggestion: resume.suggestions.experience_alignment },
          { label: "Education Fit", max: 10, score: resume.criteria_scores.education_fit, suggestion: resume.suggestions.education_fit },
          { label: "Projects/Certifications", max: 10, score: resume.criteria_scores.projects_certifications, suggestion: resume.suggestions.projects_certifications },
          { label: "Clarity & Formatting", max: 5, score: resume.criteria_scores.clarity_formatting, suggestion: resume.suggestions.clarity_formatting },
        ];

        doc.setFontSize(11);
        criteria.forEach((item) => {
          doc.setFont("helvetica", "bold");
          doc.setTextColor(textColor);
          doc.text(`- ${item.label}: ${item.max} / ${item.score !== undefined && item.score !== null ? item.score : "N/A"}`, 20, yPosition);
          yPosition += 6;
          doc.setFont("helvetica", "normal");
          const suggestionLines = doc.splitTextToSize(`  Suggestion: ${item.suggestion || "No suggestion available."}`, 170);
          suggestionLines.forEach((line) => {
            doc.text(line, 20, yPosition);
            yPosition += 5;
          });
          yPosition += 3;
        });

        // Separator
        doc.setDrawColor(lineColor);
        doc.line(20, yPosition, 190, yPosition);
        yPosition += 5;

        // Summary
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(subHeaderColor);
        doc.text("Summary", 20, yPosition);
        yPosition += 6;
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textColor);
        const summaryText = resume.summary && resume.summary !== "undefined" ? resume.summary : "No summary available.";
        const summaryLines = doc.splitTextToSize(summaryText, 170);
        summaryLines.forEach((line) => {
          doc.text(line, 20, yPosition);
          yPosition += 5;
        });

        // Footer
        yPosition += 5;
        doc.setDrawColor(lineColor);
        doc.line(20, yPosition, 190, yPosition);
      });

      doc.save("Multi_Resume_Evaluation_Report.pdf");
    } else {
      // Fallback to text file
      const reportContent = results.map((resume, index) => `
Resume Analysis Report - ${resume.filename}
Generated on: ${new Date().toLocaleString()}

Overall Score: 100 / ${resume.overall_score !== undefined && resume.overall_score !== null ? resume.overall_score : "N/A"}

Detailed Breakdown:
- Relevance: 30 / ${resume.criteria_scores.relevance !== undefined && resume.criteria_scores.relevance !== null ? resume.criteria_scores.relevance : "N/A"}
  Suggestion: ${resume.suggestions.relevance || "No suggestion available."}
- Skills Match: 25 / ${resume.criteria_scores.skills_match !== undefined && resume.criteria_scores.skills_match !== null ? resume.criteria_scores.skills_match : "N/A"}
  Suggestion: ${resume.suggestions.skills_match || "No suggestion available."}
- Experience Alignment: 20 / ${resume.criteria_scores.experience_alignment !== undefined && resume.criteria_scores.experience_alignment !== null ? resume.criteria_scores.experience_alignment : "N/A"}
  Suggestion: ${resume.suggestions.experience_alignment || "No suggestion available."}
- Education Fit: 10 / ${resume.criteria_scores.education_fit !== undefined && resume.criteria_scores.education_fit !== null ? resume.criteria_scores.education_fit : "N/A"}
  Suggestion: ${resume.suggestions.education_fit || "No suggestion available."}
- Projects/Certifications: 10 / ${resume.criteria_scores.projects_certifications !== undefined && resume.criteria_scores.projects_certifications !== null ? resume.criteria_scores.projects_certifications : "N/A"}
  Suggestion: ${resume.suggestions.projects_certifications || "No suggestion available."}
- Clarity & Formatting: 5 / ${resume.criteria_scores.clarity_formatting !== undefined && resume.criteria_scores.clarity_formatting !== null ? resume.criteria_scores.clarity_formatting : "N/A"}
  Suggestion: ${resume.suggestions.clarity_formatting || "No suggestion available."}

Summary:
${resume.summary && resume.summary !== "undefined" ? resume.summary : "No summary available."}
${index < results.length - 1 ? "\n".repeat(2) + "-" .repeat(80) + "\n".repeat(2) : ""}
      `.trim()).join("\n");

      const blob = new Blob([reportContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Multi_Resume_Evaluation_Report.txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="page-container" style={{ padding: "1.5rem" }}>
      <h1 className="page-title" style={{ padding: "0.5rem 1rem" }}>
        Multiple Resume Analysis
      </h1>
      <p className="page-text mb-6" style={{ padding: "0.5rem 1rem" }}>
        Upload up to 50 resumes and provide job details to get a detailed analysis of how well each resume matches the job requirements. (This might take a few minutes)
      </p>

      <form onSubmit={handleSubmit} className="form-group" style={{ padding: "1rem" }}>
        <div className="form-group" style={{ padding: "0.5rem 0" }}>
          <label htmlFor="jobTitle" className="form-label">Job Title</label>
          <input
            type="text"
            id="jobTitle"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            className="form-input"
            placeholder="e.g., AI Engineer"
            disabled={loading}
          />
        </div>

        <div className="form-group" style={{ padding: "0.5rem 0" }}>
          <label htmlFor="jobDescription" className="form-label">Job Description</label>
          <textarea
            id="jobDescription"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="form-textarea"
            placeholder="Paste the job description here..."
            disabled={loading}
          />
        </div>

        <div className="form-group" style={{ padding: "0.5rem 0" }}>
          <label htmlFor="resumeFiles" className="form-label">Upload Resumes (PDF, DOCX, DOC, JPG, PNG, max 50 files)</label>
          <div
            className={`drop-zone ${isDragging ? "drag-active" : ""}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={openFilePicker}
            style={{ padding: "1rem" }}
          >
            <input
              type="file"
              id="resumeFiles"
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png"
              multiple
              onChange={(e) => handleFileChange(e.target.files)}
              className="hidden"
              ref={fileInputRef}
              disabled={loading}
            />
            <p className="drop-zone-text">
              {resumeFiles.length > 0
                ? `${resumeFiles.length} file${resumeFiles.length > 1 ? "s" : ""} selected`
                : "Drag & drop your resumes here or click to upload (max 50)"}
            </p>
          </div>
          {resumeFiles.length > 0 && (
            <div className="file-info" style={{ padding: "0.5rem 0" }}>
              <p>Selected files:</p>
              <ul className="list-disc pl-5">
                {resumeFiles.map((file, index) => (
                  <li key={index}>{file.name}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {error && (
          <p className="error-message" style={{ padding: "0.5rem 1rem" }}>
            {error}
          </p>
        )}

        <div className="flex space-x-4" style={{ padding: "1rem 0" }}>
          <button
            type="submit"
            className={`btn btn-primary flex-1 ${loading ? "loading" : ""}`}
            disabled={loading || !user}
            style={{ padding: "0.75rem 1.5rem" }}
          >
            {loading ? "Analyzing..." : "Analyze Resumes"}
          </button>
        </div>
      </form>

      {results && (
        <div className="results-container" style={{ padding: "1.5rem" }}>
          <h1 className="page-title" style={{ padding: "0.5rem 1rem" }}>
            Analysis Results
          </h1>
          {/* <h2 className="results-title" style={{ padding: "0.5rem 0" }}>
            Analysis Results
          </h2> */}
          {results.map((resume, index) => (
            <div key={index} className="resume-result mb-6 border p-4 rounded" style={{ padding: "1rem" }}>
              <h2 className="results-title" style={{ padding: "0.5rem 0" }}>{resume.filename}</h2>
              {/* <h3 className="text-lg font-bold">{resume.filename}</h3> */}
              <p style={{ padding: "0.5rem 0" }}>
                <strong>Overall Score:</strong> {resume.overall_score} / 100
                <h4 style={{ padding: "0.5rem 0" }}>Summary</h4>
                <p style={{ padding: "0.5rem 0" }}>{resume.summary}</p>
              </p>
            </div>
          ))}
          <button
            onClick={handleDownloadReport}
            className="btn btn-primary"
            style={{ padding: "0.75rem 1.5rem", display: "inline-block", marginTop: "1rem" }}
          >
            Download Report
          </button>
        </div>
      )}
    </div>
  );
}

export default ResumeAnalysis;