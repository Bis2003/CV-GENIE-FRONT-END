import { useState, useRef } from "react";
// import { auth } from "../firebaseConfig";
// import { useAuth } from "../AuthContext";
// import { useAuth } from '../AuthContext';
import { useAuth } from '../useAuth.js';


function ResumeAnalysis() {
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const { user } = useAuth(); // Get the authenticated user from context

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResults(null);
    setLoading(true);

    // Validate form inputs
    if (!jobTitle.trim() || !jobDescription.trim() || !resumeFile) {
      setError("Please make sure to provide Job Title, Job Description, and a Resume File.");
      setLoading(false);
      return;
    }

    // Check if user is authenticated
    if (!user) {
      setError("You must be logged in to analyze a resume.");
      setLoading(false);
      return;
    }

    try {
      // Get Firebase ID token
      const idToken = await user.getIdToken();

      const formData = new FormData();
      formData.append("job_title", jobTitle);
      formData.append("job_description", jobDescription);
      formData.append("resume_file", resumeFile);

      const response = await fetch("http://localhost:8000/evaluate_resume", {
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
        
        // Validate response structure
        if (!data || typeof data !== 'object') {
          throw new Error("Invalid response format from server.");
        }

        // Validate required fields
        const requiredFields = [
          'overall_score',
          'criteria_scores',
          'suggestions',
          'summary'
        ];

        for (const field of requiredFields) {
          if (!(field in data)) {
            throw new Error(`Missing required field: ${field}`);
          }
        }

        // Validate criteria scores
        const requiredCriteria = [
          'relevance',
          'skills_match',
          'experience_alignment',
          'education_fit',
          'projects_certifications',
          'clarity_formatting'
        ];

        for (const criterion of requiredCriteria) {
          if (!(criterion in data.criteria_scores)) {
            throw new Error(`Missing criteria score: ${criterion}`);
          }
          if (typeof data.criteria_scores[criterion] !== 'number') {
            throw new Error(`Invalid score type for ${criterion}`);
          }
        }

        // Validate suggestions
        for (const criterion of requiredCriteria) {
          if (!(criterion in data.suggestions)) {
            throw new Error(`Missing suggestion for: ${criterion}`);
          }
          if (typeof data.suggestions[criterion] !== 'string') {
            throw new Error(`Invalid suggestion type for ${criterion}`);
          }
        }

        // Validate summary
        if (typeof data.summary !== 'string') {
          throw new Error("Invalid summary type");
        }

        // Validate overall score
        const totalScore = Object.values(data.criteria_scores).reduce((sum, score) => sum + score, 0);
        if (totalScore !== data.overall_score) {
          console.warn("Overall score mismatch, using calculated total");
          data.overall_score = totalScore;
        }

        console.log("Validated results:", data);
        setResults(data);
      } catch (parseError) {
        console.error("Response validation error:", parseError);
        throw new Error(`Invalid response format: ${parseError.message}`);
      }

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Authentication failed. Please log in again.");
        }
        throw new Error(data.detail || "Failed to analyze resume.");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "An error occurred while analyzing the resume.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (file) => {
    if (file && file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit.");
      setResumeFile(null);
    } else {
      setError("");
      setResumeFile(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileChange(file);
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

    // Try to generate PDF with jsPDF
    if (typeof window !== "undefined" && window.jspdf) {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      // Colors
      const headerColor = "#1E3A8A"; // Dark blue
      const subHeaderColor = "#4B5EAA"; // Lighter blue
      const textColor = "#333333"; // Dark gray
      // const sectionBgColor = "#F5F5F5"; // Light gray background
      const lineColor = "#D1D5DB"; // Gray line

      // Header: Resume Evaluation System
      doc.setFillColor(headerColor);
      doc.rect(0, 0, 210, 20, "F"); // Full-width header background (A4 width: 210mm)
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.setTextColor("#FFFFFF"); // White text
      doc.text("Resume Evaluation System", 105, 12, { align: "center" });

      // Subheader: Resume Analysis Report
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(headerColor);
      doc.text("Resume Analysis Report", 20, 30);

      // Generated date
      doc.setFontSize(10);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(textColor);
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 38);

      // Horizontal line separator
      doc.setDrawColor(lineColor);
      doc.setLineWidth(0.5);
      doc.line(20, 42, 190, 42); // Line from x=20 to x=190 at y=42

      // Overall Score Section
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(subHeaderColor);
      doc.text("Overall Score", 20, 50);
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(textColor);
      doc.text(`100 / ${results.overall_score !== undefined && results.overall_score !== null ? results.overall_score : "N/A"}`, 60, 50);

      // Detailed Breakdown Section
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(subHeaderColor);
      doc.text("Detailed Breakdown", 20, 60);

      let yPosition = 70;
      const criteria = [
        { label: "Relevance", max: 30, score: results?.criteria_scores?.relevance, suggestion: results?.suggestions?.relevance },
        { label: "Skills Match", max: 25, score: results?.criteria_scores?.skills_match, suggestion: results?.suggestions?.skills_match },
        { label: "Experience Alignment", max: 20, score: results?.criteria_scores?.experience_alignment, suggestion: results?.suggestions?.experience_alignment },
        { label: "Education Fit", max: 10, score: results?.criteria_scores?.education_fit, suggestion: results?.suggestions?.education_fit },
        { label: "Projects/Certifications", max: 10, score: results?.criteria_scores?.projects_certifications, suggestion: results?.suggestions?.projects_certifications },
        { label: "Clarity & Formatting", max: 5, score: results?.criteria_scores?.clarity_formatting, suggestion: results?.suggestions?.clarity_formatting },
      ];

      doc.setFontSize(11);
      criteria.forEach((item) => {
        // Score
        doc.setFont("helvetica", "bold");
        doc.setTextColor(textColor);
        doc.text(`- ${item.label}: ${item.max} / ${item.score !== undefined && item.score !== null ? item.score : "N/A"}`, 20, yPosition);
        yPosition += 6;

        // Suggestion (wrap text to avoid overflow)
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textColor);
        const suggestionLines = doc.splitTextToSize(`  Suggestion: ${item.suggestion || "No suggestion available."}`, 170);
        suggestionLines.forEach((line) => {
          doc.text(line, 20, yPosition);
          yPosition += 5;
        });
        yPosition += 3; // Extra spacing between sections
      });

      // Horizontal line separator
      doc.setDrawColor(lineColor);
      doc.line(20, yPosition, 190, yPosition);
      yPosition += 5;

      // Summary Section
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(subHeaderColor);
      doc.text("Summary", 20, yPosition);
      yPosition += 6;

      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(textColor);
      const summaryText = results.summary && results.summary !== "undefined" ? results.summary : "No summary available.";
      const summaryLines = doc.splitTextToSize(summaryText, 170);
      summaryLines.forEach((line) => {
        doc.text(line, 20, yPosition);
        yPosition += 5;
      });

      // Footer line
      yPosition += 5;
      doc.setDrawColor(lineColor);
      doc.line(20, yPosition, 190, yPosition);

      doc.save("Resume Evaluation Report.pdf");
    } else {
      // Fallback to text file
      const reportContent = `
Resume Analysis Report
Generated on: ${new Date().toLocaleString()}

Overall Score: 100 / ${results.overall_score !== undefined && results.overall_score !== null ? results.overall_score : "N/A"}

Detailed Breakdown:
- Relevance: 30 / ${results.criteria_scores.relevance !== undefined && results.criteria_scores.relevance !== null ? results.criteria_scores.relevance : "N/A"}
  Suggestion: ${results.suggestions.relevance || "No suggestion available."}
- Skills Match: 25 / ${results.criteria_scores.skills_match !== undefined && results.criteria_scores.skills_match !== null ? results.criteria_scores.skills_match : "N/A"}
  Suggestion: ${results.suggestions.skills_match || "No suggestion available."}
- Experience Alignment: 20 / ${results.criteria_scores.experience_alignment !== undefined && results.criteria_scores.experience_alignment !== null ? results.criteria_scores.experience_alignment : "N/A"}
  Suggestion: ${results.suggestions.experience_alignment || "No suggestion available."}
- Education Fit: 10 / ${results.criteria_scores.education_fit !== undefined && results.criteria_scores.education_fit !== null ? results.criteria_scores.education_fit : "N/A"}
  Suggestion: ${results.suggestions.education_fit || "No suggestion available."}
- Projects/Certifications: 10 / ${results.criteria_scores.projects_certifications !== undefined && results.criteria_scores.projects_certifications !== null ? results.criteria_scores.projects_certifications : "N/A"}
  Suggestion: ${results.suggestions.projects_certifications || "No suggestion available."}
- Clarity & Formatting: 5 / ${results.criteria_scores.clarity_formatting !== undefined && results.criteria_scores.clarity_formatting !== null ? results.criteria_scores.clarity_formatting : "N/A"}
  Suggestion: ${results.suggestions.clarity_formatting || "No suggestion available."}

Summary:
${results.summary && results.summary !== "undefined" ? results.summary : "No summary available."}
      `.trim();

      const blob = new Blob([reportContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Resume Evaluation Report.txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="page-container" style={{ padding: "1.5rem" }}>
      <h1 className="page-title" style={{ padding: "0.5rem 1rem" }}>
        Resume Analysis
      </h1>
      <p className="page-text mb-6" style={{ padding: "0.5rem 1rem" }}>
        Upload your resume and provide job details to get a detailed analysis of how well your resume matches the job requirements.
      </p>

      {/* Form Section */}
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
          <label htmlFor="resumeFile" className="form-label">Upload Resume (PDF, DOCX, DOC, JPG, PNG)</label>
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
              id="resumeFile"
              accept=".pdf,.docx,.doc,.jpg,.jpeg,.png"
              onChange={(e) => handleFileChange(e.target.files[0])}
              className="hidden"
              ref={fileInputRef}
              disabled={loading}
            />
            <p className="drop-zone-text">
              {resumeFile ? resumeFile.name : "Drag & drop your resume here or click to upload"}
            </p>
          </div>
          {resumeFile && (
            <p className="file-info" style={{ padding: "0.5rem 0" }}>
              Selected: {resumeFile.name}
            </p>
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
            disabled={loading || !user} // Disable button if user is not authenticated
            style={{ padding: "0.75rem 1.5rem" }}
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </div>
      </form>

      {/* Results Section */}
      {results && (
        <div className="results-container" style={{ padding: "1.5rem" }}>
          <h2 className="results-title" style={{ padding: "0.5rem 0" }}>
            Analysis Results
          </h2>

          <p style={{ padding: "0.5rem 0" }}>
            <strong>Overall Score:</strong> {results.overall_score} / 100
          </p>

          <div className="scores-container" style={{ padding: "1rem 0" }}>
            <h3 style={{ padding: "0.5rem 0" }}>Detailed Breakdown</h3>

            <div style={{ padding: "0.5rem 0" }}>
              <strong>Relevance:</strong> {results.criteria_scores.relevance} / 30
              {/* <p className="suggestion-text">{results.suggestions.relevance}</p> */}
            </div>

            <div style={{ padding: "0.5rem 0" }}>
              <strong>Skills Match:</strong> {results.criteria_scores.skills_match} / 25
              {/* <p className="suggestion-text">{results.suggestions.skills_match}</p> */}
            </div>

            <div style={{ padding: "0.5rem 0" }}>
              <strong>Experience Alignment:</strong> {results.criteria_scores.experience_alignment} / 20
              {/* <p className="suggestion-text">{results.suggestions.experience_alignment}</p> */}
            </div>

            <div style={{ padding: "0.5rem 0" }}>
              <strong>Education Fit:</strong> {results.criteria_scores.education_fit} / 10
              {/* <p className="suggestion-text">{results.suggestions.education_fit}</p> */}
            </div>

            <div style={{ padding: "0.5rem 0" }}>
              <strong>Projects & Certifications:</strong> {results.criteria_scores.projects_certifications} / 10
              {/* <p className="suggestion-text">{results.suggestions.projects_certifications}</p> */}
            </div>

            <div style={{ padding: "0.5rem 0" }}>
              <strong>Clarity & Formatting:</strong> {results.criteria_scores.clarity_formatting} / 5
              {/* <p className="suggestion-text">{results.suggestions.clarity_formatting}</p> */}
            </div>
          </div>

          <div style={{ padding: "1rem 0" }}>
            <h3 style={{ padding: "0.5rem 0" }}>Summary</h3>
            <p style={{ padding: "0.5rem 0" }}>{results.summary}</p>
          </div>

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