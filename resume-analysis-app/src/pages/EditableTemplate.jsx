// function EditableTemplate() {

//   const handleSave = () => {
//     alert("Template saved!");
//     // Add save logic here (e.g., API call or local storage)
//   };

//   return (
//     <div className="page-container">
//       <h1 className="page-title">Editable Template</h1>
//       <button onClick={handleSave} className="btn">
//         Save Template
//       </button>
//     </div>
//   );
// }

// export default EditableTemplate;

import React from "react";

const images = [
  { id: 1, src: "image1.png", link: "confirm1.html" },
  { id: 2, src: "image2.png", link: "confirm2.html" },
  { id: 3, src: "image3.png", link: "confirm3.html" },
  { id: 4, src: "image4.png", link: "confirm4.html" },
  { id: 5, src: "image5.png", link: "confirm5.html" },
  { id: 6, src: "image6.png", link: "confirm6.html" }, // Optional sixth image
];

export default function ImageGrid() {
  return (
    <div className="page-container">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1.5rem",
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "1.5rem",
        }}
      >
        {images.map((img, index) => (
          <a
            key={img.id}
            href={img.link}
            target="_blank"
            rel="noopener noreferrer"
            className="feature-card"
            style={{
              textDecoration: "none",
              background: "rgba(255, 255, 255, 0.1)",
              borderRadius: "12px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backdropFilter: "blur(10px)",
              transition: "transform 0.3s ease, box-shadow 0.3s ease",
              animation: `slideUp 0.5s ease-in-out ${index * 0.1}s both`,
              minHeight: "300px", // Increased card height to accommodate taller image
            }}
          >
            <img
              src={img.src}
              alt={`Image ${img.id}`}
              style={{
                width: "100%",
                height: "250px", // Increased height to show more of the template
                objectFit: "cover",
                borderRadius: "10px 10px 0 0",
              }}
            />
            <div
              style={{
                padding: "1rem",
                textAlign: "center",
                background: "rgba(255, 255, 255, 0.05)",
              }}
            >
              <span
                style={{
                  fontSize: "1rem",
                  fontWeight: "600",
                  color: "#ffffff",
                  textShadow: "0 0 8px rgba(255, 255, 255, 0.3)",
                }}
              >
                Template {img.id}
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
